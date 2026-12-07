# Hợp đồng Legacy CaptureView v1

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản tài liệu | 0.1, 2026-11-26 |
| Nguồn sở hữu | [SDD 04](../04-data-and-storage.md), mục 2.2/3.1/3.5/3.10/3.13 |
| Phạm vi | Profile đọc Capture schemaVersion 1 cho A1-DATA-002 |
| Trạng thái | Đề xuất normative tại W1/W2, chờ root review; chưa triển khai adapter hoặc migration |
| Nguồn hiện trạng | [capture.js](../../../extension/capture.js), [background.js](../../../extension/background.js), [db.js](../../../extension/db.js) |

Các từ “phải”, “chỉ” và “từ chối” là yêu cầu của profile này sau khi được duyệt. Profile không biến capture cũ thành Capture v2, không xác nhận môi trường hiện tại thay cho môi trường nguồn, và không cấp điều kiện so ảnh hợp lệ. Hash xác định nội dung public của view cùng byte được ràng buộc, không xác định toàn bộ record private nguyên gốc.

## 1. Đầu vào và giới hạn

`normalizeLegacyCapture(raw)` là hàm async không có quyền ghi DB. Chỉ nhận record JSON an toàn có `schemaVersion === 1` và `id` hợp lệ. ID nguồn là opaque string không rỗng, tối đa 1.024 byte UTF-8, không chứa U+0000…U+001F/U+007F; giữ nguyên chữ hoa/thường, Unicode và khoảng trắng còn lại. Không tạo UUID thay thế. Phiên bản thiếu/khác 1 bị từ chối, không tự suy là v1.

Input chỉ gồm null/boolean/string/number hữu hạn/dense array/plain object với own data properties. Reject getter/setter, symbol, toJSON/custom prototype, cycle, undefined, bigint, function, sparse array, extra array properties và key `__proto__`/`prototype`/`constructor`. Không gọi accessor hoặc code do input cung cấp. Số -0 được canonical thành 0; không đổi giá trị khác để “sửa” record. Không đọc DOM/network/browser preferences để điền field.

| Budget | Giá trị và cách tính |
|---|---|
| Record legacy đầu vào | Tối đa 40 × 1.024² byte UTF-8 của JSON an toàn; bao gồm các field private/data URL vẫn nằm trong nguồn |
| Public view/hash input | Tối đa 40 × 1.024² byte UTF-8 của canonical publicView |
| Duyệt dữ liệu | Depth tối đa 64; tối đa 1.000.000 scalar/container values; áp dụng trước stringify/hash, cả field sẽ bị loại |
| String | Chịu budget JSON 40 MiB; không áp giới hạn string 64 KiB hoặc input 1 MiB của PageAnalysis |
| Asset đã decode | Tối đa 6 × 1.024² byte mỗi asset; tổng asset byte duy nhất tối đa 32 × 1.024², không tính screenshot |
| Screenshot PNG đã decode khỏi data URL | Tối đa 40 × 1.024² byte nén; vẫn chịu budget record nguồn |
| Decode bitmap screenshot | Tối đa 16.000.000 pixel, mỗi cạnh không vượt 8.192; kiểm IHDR trước decode thật |
| Output resource bytes | Chỉ số byte đã decode, dedupe theo SHA-256; không tự ghi vào budget resource local của DB |

40 MiB là giới hạn app, không là tuyên bố quota IndexedDB. Không gọi canonical/helper PageAnalysis có budget 1 MiB để xử lý record legacy. Thuật toán canonical phải cùng nghĩa ở mục 6 nhưng có bộ đếm legacy riêng. Vượt budget trả `LEGACY_LIMIT_EXCEEDED`; không đổi nó thành ảnh thiếu hoặc corruption. 4K UHD/DCI nằm trong budget decode 16Mpx; budget 8Mpx của diff không được dùng để chặn việc đọc ảnh legacy.

## 2. API và shape trả về

```text
normalizeLegacyCapture(raw) -> Promise<LegacyCaptureView>

LegacyCaptureView = {
  kind: "legacy-capture",
  viewVersion: 1,
  legacy: true,
  readOnly: true,
  id: CaptureId,
  sourceSchemaVersion: 1,
  record: LegacyPublicRecord,
  environment: null,
  readiness: null,
  zoomFactor: null,
  comparable: false,
  limitations: Code[],
  contentHash: Hash,
  resources: LegacyResourceBytes[]
}

LegacyResourceBytes = {
  id: Hash,
  mime: "image/png" | null,
  bytes: PositiveSafeInteger,
  blob: Blob
}
```

`resources` là phần private của kết quả đọc, bị loại khỏi public projection và mọi JSON/message public. Đây là byte đã decode tạm, không phải Resource đã commit vào DB. Blob là byte bất biến. `mime:"image/png"` chỉ có khi cùng digest đã được xác minh bằng đường screenshot PNG của mục 4; asset MIME khai báo đơn thuần không đủ để điền verified MIME. MIME chưa xác minh là null; không tự biến byte thành kiểu thực thi được.

JSON của view phải deep-freeze sau khi tạo. Mảng resources có thứ tự digest tăng dần theo UTF-16 và freeze container; Blob vẫn là đối tượng nhị phân private. Không trả raw source, data URL, full viewport image hoặc source tab binding trong view này. Caller cần replay/export v1 dùng nhánh legacy hiện có với raw record được đọc riêng, không đưa raw record vào publicView.

`getCaptureView(id)` đọc nguồn rồi gọi adapter cho v1; `getCapture(id)` giữ API raw hiện có để không tự sửa worker/Studio/exporter trong task DB migration. Không mutate hoặc ghi thêm ID/hash/resourceId/schema/environment vào raw record. Record hỏng trả lỗi riêng, không làm các record khác không đọc được.

## 3. Public record và allowlist

Object schema bên dưới là closed. Field có trong shape đều được tạo; optional/missing source thành null, không thành 0/false/chuỗi rỗng/mảng rỗng. Empty array/object có thật trong nguồn được giữ là empty. Sai type hoặc geometry không hữu hạn là `LEGACY_INVALID_RECORD`; không coerce string thành number. Field bị loại không được đưa vào hash hoặc leak qua đường báo lỗi.

```text
LegacyPublicRecord = {
  schemaVersion: 1, id: CaptureId,
  createdAt, title, url, viewport, selection, replay,
  nodes, ancestors, assets, fontFaces, stylesheets,
  css, tokens, metrics, warnings, embedded, screenshot
}

viewport = {width, height, dpr, scrollX, scrollY, visualViewport}
visualViewport = {width, height, offsetLeft, offsetTop, scale}
selection = {mode, tag, rect, nodeCount}
replay = {width, height, mode, background}

rect = {x, y, width, height, top, left, right, bottom}
node = {
  id, parentId, tag, rect, style, text, attributes, pseudo,
  scroll, image, canvasCaptured, shadowRootDetected
}
scroll = {left, top, width, height}
image = {url, naturalWidth, naturalHeight}
ancestor = {
  tag, rect, display, position, transform, opacity, overflow,
  backgroundColor, backgroundImage, gridTemplateColumns, gap
}
tokens = {colors: [{value,count}], fonts: [{family,count}], fontSizes: [{value,count}]}
metrics = {nodeCount, assetCount, fontFaceCount, embeddedBytes}
```

| Field | Quy tắc nguồn và lọc |
|---|---|
| schemaVersion/id | Bắt buộc; record.id giữ cùng chính xác với view.id |
| createdAt | Chuỗi nguồn hoặc null; không thay bằng Date.now; nếu có phải là UTC ISO lịch hợp lệ dạng YYYY-MM-DDTHH:mm:ssZ hoặc có 1–3 chữ số phần giây trước Z; giữ nguyên chuỗi nguồn, không tự thêm .000 |
| title/text/warnings | Text tham chiếu không đáng tin; chuỗi hoặc mảng chuỗi theo field; áp dụng scrub mục 5; không thực thi HTML |
| viewport/rect/scroll/image dimensions | Giữ field finite đã có; dimension/count không âm; field thiếu là null; không tự tạo rect hoặc suy số crop |
| id/node.id/node.parentId/binding IDs | Giữ exact opaque identifier, không URL scrub hoặc Unicode normalization; id/node.id phải hợp lệ như CaptureId, parentId là identifier hoặc null; binding id theo mục 4.2. Đây là ngoại lệ hẹp cho field identifier, không áp dụng website text/prose/metadata khác |
| mode/tag | Giữ giá trị chuỗi có thật hoặc null; không biến thành selector/React component; không sửa quan hệ node |
| attributes | Chỉ alt, title, role, aria-label; giá trị string đã scrub; không giữ value/name/action/on*/data-* hoặc input state |
| node.text | Với tag input/textarea/select, luôn null trong public view và thêm LEGACY_FORM_TEXT_OMITTED nếu nguồn có text khác rỗng; screenshot pixel không được tự che |
| style/pseudo | Style map chỉ property tên khớp `^-?[a-z][a-z0-9-]*$`, không custom property; giá trị string được scrub; pseudo chỉ ::before/::after/::marker, mỗi entry cùng style map |
| fontFaces | Mảng descriptor map, chỉ font-family/src/font-style/font-weight/font-stretch/font-display/font-feature-settings/font-variation-settings/font-named-instance/unicode-range/font-variant/ascent-override/descent-override/line-gap-override/size-adjust; value string đã scrub |
| stylesheets | Mảng URL HTTP(S) đã lọc; phần tử không thể giữ an toàn thành null kèm limitation, không tải stylesheet |
| css/replay.background/ancestor style strings | Scrub URL và payload lồng trước hash; có thể là Redacted khi không tách an toàn được |
| embedded/canvasCaptured/shadowRootDetected | Boolean nguồn hoặc null; không tạo true/false từ sự có mặt của field khác |
| metrics/tokens counts | Số nguồn không âm hoặc null; không thay bằng số đếm adapter và không coi là số đã kiểm lại |

Các string bị scrub có thể trở thành `Redacted = {kind:"redacted",reason:Code}` ở đúng vị trí thay cho string; nullable URL field dùng null khi bị loại. Đây là kết quả adapter, không phải khai báo schemaVersion mới cho nguồn. Node/ancestor/pseudo/array order giữ nguyên; không sort theo tên/rect. Limitations là mã stable, dedupe và sort UTF-16; không chứa raw value hoặc path có secret.

Mọi field khác bị loại theo allowlist. Đặc biệt loại `html`, `rawHtml`, `rawHTML`, `replaySource`, `preview`, `mhtmlText`, `sourceTabId`, `sourceWindowId`, `tabId`, `windowId`, `userAgent`, job/token/receipt/UI metadata. Không hash full screenshot hoặc preview để khiến hash public phụ thuộc byte không được chia sẻ.

## 4. Screenshot, asset và binding byte

### 4.1. Screenshot crop

```text
screenshot = null | {
  resourceId: Hash | null,
  bitmapWidth, bitmapHeight, scaleX, scaleY,
  clipCss: null | {x,y,width,height},
  partial: boolean | null,
  cropBitmapWidth: PositiveSafeInteger | null,
  cropBitmapHeight: PositiveSafeInteger | null,
  mime: "image/png" | null
}
```

Nếu raw.screenshot thiếu/null: screenshot=null, thêm `LEGACY_SCREENSHOT_MISSING`. Nếu metadata có nhưng cropDataUrl thiếu/null/chuỗi rỗng: giữ metadata có thật, resourceId/crop dimensions/mime=null, thêm cùng limitation. Đây có thể là section hoàn toàn ngoài viewport; không bịa PNG. Không suy partial khi source không có boolean.

Nếu cropDataUrl là chuỗi nonempty thì phải decode trực tiếp thành byte. Kiểm PNG signature, first IHDR 13 byte, chiều lớn hơn 0, budget trước decode; sau đó decode bitmap thật bằng createImageBitmap hoặc browser decoder tương đương và đối chiếu kích thước với IHDR. Chỉ parser header không chứng minh PNG đọc được. Luôn close bitmap sau dùng. Sai base64/percent encoding/PNG/decode/dimension header là `LEGACY_INTEGRITY_ERROR`; vượt budget là lỗi limit riêng. MIME khai crop phải image/png; không chấp nhận JPEG được ghi nhãn PNG.

resourceId là SHA-256 đúng byte PNG crop, không phải raw data URL string, ảnh render lại hoặc fullDataUrl. cropBitmapWidth/Height là kích thước bitmap crop đã decode thật. bitmapWidth/Height và scaleX/Y vẫn là metadata viewport bitmap cũ; không thay chúng bằng kích thước crop. Không gán screenshotAt/zoom/readiness mới. `fullDataUrl` luôn bị bỏ, không decode, hash hoặc trả ra; một fullDataUrl khác không làm thay contentHash public.

### 4.2. Asset public

```text
legacyAsset = {
  id: "legacy-asset-" + decimalSourceIndex,
  kind: string | null,
  sourceType: "http" | "data" | "blob" | "unknown",
  url: SanitizedHttpUrl | null,
  sourceStatus: string | null,
  status: "embedded" | "external" | "missing" | "blocked" | "unknown",
  resourceId: Hash | null,
  declaredMime: string | null,
  bytes: NonnegativeSafeInteger | null,
  reason: TextOrRedacted | null
}
```

Array assets giữ thứ tự nguồn; id là binding key do adapter tạo từ vị trí 0-based, không được trình bày như ID gốc do trang cung cấp. Không random/time-based ID. Asset bytes phải lấy từ asset.dataUrl; nếu field đó không có nhưng asset.url là data URL hợp lệ thì được decode byte ngay từ url. Hai field cùng chứa data URL khác nhau là integrity error để không âm thầm chọn một payload.

Có byte hợp lệ: status=embedded, bytes đo lại và resourceId digest byte. sourceStatus giữ chuỗi nguồn riêng. dataUrl nonempty sai type/decode hoặc sourceStatus=embedded nhưng không có nguồn byte khả dụng là integrity error. Không có byte và sourceStatus external/missing/blocked: resourceId/declaredMime/bytes=null, giữ status tương ứng. Status khác/thiếu thành unknown. Asset bên ngoài không bị gọi là embedded chỉ vì có HTTP URL.

declaredMime đọc từ media type tường minh trong data URL, chuẩn hóa lowercase; bỏ parameters khỏi field này; không có media type tường minh thì null. Đây là MIME được khai, không là MIME đã xác minh hay khả năng tái sử dụng file. Không decode/render SVG, font hoặc chạy asset để “kiểm” MIME. URL data/blob không có payload/token trong asset.url; sourceType vẫn ghi loại nguồn đã thấy. sourceType quyết định từ URL nguồn nếu có; không tự gọi blob là MP4 hoặc data là ảnh.

Digest giống nhau chỉ tạo một LegacyResourceBytes. Asset metadata vẫn có entry/binding riêng; hai MIME khai khác nhau không được overwrite byte/resource đã có hoặc tự xác nhận MIME. Budget tổng asset duy nhất tính mỗi digest một lần, nhưng mỗi asset vẫn phải qua giới hạn 6 MiB. Byte screenshot không tính vào tổng 32 MiB asset; nếu cùng digest được dùng ở hai vai trò, private resources vẫn dedupe.

### 4.3. Data URL decoder

Decoder không dùng fetch, XHR, URL loading, image.src hoặc truy cập mạng. Tách ở dấu phẩy đầu; nhận media type/parameter ASCII có kiểm tra và payload. `;base64` phải là token cuối header. Phần trăm chỉ hợp lệ khi là % theo sau đúng hai hex digit. Với payload base64, percent-unescape đúng một lần thành byte ASCII trước khi kiểm/decode; byte không ASCII bị từ chối. Bỏ ASCII whitespace U+0009/U+000A/U+000C/U+000D/U+0020 trong payload đã unescape; hỗ trợ padded và unpadded hợp lệ. Sau khi bỏ whitespace, chỉ nhận alphabet `[A-Za-z0-9+/]` và tối đa hai dấu = ở cuối. Reject length modulo 4 bằng1; nếu có padding thì tổng length phải chia hết4 và số padding đúng phần byte cuối; reject = ở giữa, bad padding hoặc garbage khác. Unpadded length modulo 4 bằng2/3 được thêm padding nội bộ để decode byte, không sửa nguồn/public metadata. Không chuyển + thành space ở bước nào.

Ở data URL không base64, %HH là **một byte**, ví dụ `data:application/octet-stream,%FF%00%41` cho byte FF 00 41. Không dùng decodeURIComponent toàn payload để ép chúng qua UTF-8. Ký tự ASCII trực tiếp map byte tương ứng; ký tự Unicode trực tiếp được encode UTF-8 một lần, không normalize; malformed surrogate là integrity error. Dấu + là byte 2B, không đổi thành khoảng trắng. Giới hạn byte được kiểm trong lúc decode, trước cấp phát buffer lớn. Không decode lặp lại %25 thành % ở pass thứ hai.

## 5. Privacy, marker và URL scrub

Scrub chạy trước canonical/hash. Không dùng traversal chỉ ở top-level. Mọi vị trí string trong public record, style value, pseudo, fontFace, image, ancestor, CSS, token, reason/warning đều đi qua scrub; key không được giữ theo grammar/allowlist bị loại. Ngoại lệ duy nhất là field identifier id/record.id/node.id/node.parentId và binding IDs đã kiểm tra: giữ exact để không phá liên kết, kể cả identifier trông giống URL. Không mở rộng ngoại lệ này sang tag, sourceStatus, version string, title/prose hoặc metadata do website cung cấp. URL có thể không được fetch để phân loại.

1. Xây mapping từ **exact raw embedded data URL string** đã decode ở assets sang binding id. Nếu nhiều asset dùng cùng string, chọn id có sourceIndex nhỏ nhất. Không normalize rồi mới tra; không thay substring chỉ trùng một đoạn payload.
2. Pure URL bằng exact embedded string ở node.image.url hoặc vị trí resource tương đương được thay bằng `rl-asset:legacy-asset-i`. Asset.url của data source vẫn null, mapping nằm ở asset.id/resourceId.
3. Trong CSS, nhận token url(...) với quote/escape đã tách an toàn. Payload bằng exact embedded string được thay bằng `url("rl-asset:legacy-asset-i")`. Giữ nguyên phần CSS còn lại. Không thay các literal text ngẫu nhiên bằng marker chỉ vì chứa cùng chuỗi con.
4. Fragment CSS nội bộ dạng `url("#id")` được giữ khi id khớp `^[A-Za-z_][A-Za-z0-9_.:-]{0,127}$`; không là asset/network và không có query. HTTP(S) URL được parse bằng URL parser; bỏ userinfo, toàn bộ query và hash. Không giữ secret kể cả key không khớp regex. Pure source URL lỗi/protocol khác thành null. URL trong CSS có thể giữ bản HTTP(S) đã lọc nhưng không được load.
5. Data/blob URI không có exact binding bị thay bằng Redacted reason `LEGACY_UNBOUND_RESOURCE_REDACTED`; không giữ token, payload hoặc prefix chứa payload. Blob không được resolve. Với CSS url token không có binding, toàn token được thay bằng `url("rl-redacted:resource")` và thêm limitation.
6. Nếu không tách đầy đủ string/CSS/url token một cách chắc chắn, hoặc còn resource URL/scheme được che qua escape/entity/percent encoding, thay **cả string** bằng Redacted reason `LEGACY_URL_REDACTED`. Không giữ phần đuôi chưa kiểm. CSS/text có `javascript:` hoặc expression(...) cũng bị redacted.
7. Với string thông thường chứa URL/payload giữa văn bản, chỉ giữ khi mọi URL có thể tách/lọc chắc chắn; nếu không thì redacted cả string. Không giải mã lặp lại tới khi “trông an toàn”.

`rl-asset:` và `rl-redacted:` là marker dữ liệu nội bộ, không là scheme được phép network. Chỉ marker mà adapter vừa tạo hoặc có reference hợp lệ tới asset.id mới được giữ; marker giả có sẵn trong input không được tự coi là bằng chứng asset. Nhánh replay/export phải resolve bằng binding map trước khi tạo resource URL dùng được và vẫn áp CSP; public view không được dùng như HTML/CSS thực thi trực tiếp.

Luôn có `LEGACY_ENVIRONMENT_UNKNOWN`, `LEGACY_READINESS_UNKNOWN`, `LEGACY_REFERENCE_ONLY`. Có scrub thêm `LEGACY_URL_REDACTED`; có unbound resource thêm mã tương ứng. Loại private replay chỉ thêm `LEGACY_PRIVATE_REPLAY_OMITTED` nếu field preview/raw có thật. Missing optional metadata thêm `LEGACY_METADATA_INCOMPLETE`, không đổi trường thành giá trị runtime.

## 6. Canonical, hash và tính bất biến

`publicLegacyCaptureView(view)` trả đúng các field của LegacyCaptureView trừ top-level contentHash và resources. Không bỏ contentHash giả ở nested input để hợp thức hóa record; nested shape không có field ấy. Public view và hash profile phải ổn định theo viewVersion1. Thay đổi nghĩa projection/marker/scrub/canonical về sau cần profile mới và chính sách đọc hash cũ; không âm thầm sửa thuật toán dưới cùng viewVersion.

```text
payload = publicLegacyCaptureView(view)
contentHash = lowercaseHex(SHA256(UTF8(canonical(payload))))
```

Canonical đệ quy sort object key theo UTF-16 code unit, giữ thứ tự array, serialize trực tiếp từng key/value; không dựng object trung gian rồi JSON.stringify. Key "10" phải trước "2". Không localeCompare, whitespace, BOM hoặc Unicode normalization. Scalar dùng JSON chuẩn, -0 thành0. Hash bao gồm viewVersion/sourceSchemaVersion/legacy/readOnly/comparable/unknown fields/limitations, public metadata, binding ids và digest byte thật. Blob/data URL/raw preview không vào payload.

Hai data URL mã hóa khác nhau nhưng decode cùng byte và cùng public metadata phải cho cùng resourceId; contentHash có thể khác chỉ khi public metadata/binding order/declaredMime thực sự khác. Thay fullDataUrl/html/rawHtml/sourceTabId hoặc raw payload của field bị loại không đổi public hash. Thay crop/asset byte làm digest và contentHash đổi. Không hash re-encoded PNG thay byte PNG thực có.

Không ghi hash/resources/view ngược vào DB. PageAnalysis CaptureRef dùng đúng id nguồn và contentHash view; repository tính lại view và kiểm ref, không coi raw v1 là Capturev2 hoặc đem digest record private thay thế. SourceHash không chứng minh trạng thái ổn định hay môi trường giống nhau. Capture v2 dẫn xuất tương lai vẫn giữ unknown nếu không có lần capture mới.

## 7. Lỗi và phục hồi

| Mã | Khi nào | Hành vi |
|---|---|---|
| LEGACY_UNSUPPORTED_SCHEMA | Không phải schemaVersion1 | Báo record không được profile này hỗ trợ; không đoán/migrate |
| LEGACY_INVALID_RECORD | ID/type/shape/JSON/geometry không an toàn | Báo lỗi theo record ID và path public an toàn; không leak raw value |
| LEGACY_LIMIT_EXCEEDED | Vượt JSON/decode/asset/pixel budget | Báo limit cụ thể; không resize, truncate hoặc coi resource missing để có hash |
| LEGACY_INTEGRITY_ERROR | Byte được khai có nhưng thiếu/hỏng/ambiguous; crop PNG decode sai | Không trả view/hash thành công cho record đó |
| LEGACY_HASH_MISMATCH | View được đọc lại không khớp CaptureRef đã lưu | Không sửa hash/ref; yêu cầu xem lại source và evidence |
| LEGACY_RESOURCE_MISSING | Consumer xin digest không tồn tại trong resources của view | Không fetch hoặc thay asset; báo resource thiếu |

Lỗi một record không làm reset DB hoặc ngăn truy cập record hợp lệ khác. Error message không chứa source payload, URL secret, form text hoặc full data URL. Không tự overwrite golden/hash/record để pass. Raw read-only legacy export vẫn có nhánh riêng và warning của nó; thành công raw read không được trình bày là adapter integrity pass.

## 8. Bằng chứng bắt buộc trước PASS DB002

| ID | Kiểm tra | Expected độc lập |
|---|---|---|
| LEGACY-TC-01 | v1 có opaque ID không UUID, UTC timestamp có/không phần milliseconds, geometry, screenshot và asset thật | ID/thời gian nguồn không đổi; viewVersion1, zoom/environment/readiness unknown, comparable:false |
| LEGACY-TC-02 | Raw record trước/sau DB1→3 và normalize | JSON nguồn bằng trước; không thêm hash/resource/schema hoặc sửa data URL |
| LEGACY-TC-03 | PNGcrop valid và actual dimensions khác viewport bitmap | Python hashlib digest byte đúng; crop dimensions từ decode; viewport metadata không bị thay |
| LEGACY-TC-04 | Missing/null crop, external asset; crop khai nonempty nhưng hỏng | Missing trả view có limitation; hỏng trả integrity error; record khác vẫn đọc |
| LEGACY-TC-05 | Asset binary percent payload FF0041, +, %25; base64 percent/whitespace/unpadded hợp lệ; invalid %/padding/garbage | Oracle byte độc lập; không ép UTF-8 invalid, không double decode; không loại valid data URI |
| LEGACY-TC-06 | Asset trùng byte/URL, MIME khai khác, screenshot dùng cùng digest | Dedupe byte đúng; mapping index deterministic; không claim MIME asset verified |
| LEGACY-TC-07 | Data/blob trong asset.url, node/pseudo/fontFace/ancestor/CSS, fake marker, escaped URI | Không còn payload/token; binding đúng; unknown redacted; không network |
| LEGACY-TC-08 | Thay private full screenshot/HTML/tab info, rồi thay crop/asset byte | Private change không đổi public hash; actual public byte change làm hash đổi |
| LEGACY-TC-09 | >1MiB legacy vẫn dưới40MiB; canonical numeric keys/UTF16/-0 | Không bị budget PageAnalysis chặn; Python/fixture canonical oracle đúng |
| LEGACY-TC-10 | 4K PNG thực; header giả/decoder lỗi; >16Mpx hoặc cạnh>8192 | 4K decode được; chỉ header không pass; vượt limit bị từ chối trước decode |
| LEGACY-TC-11 | Getter/toJSON/cycle/custom prototype/invalid values, ID trông giống URL và mutation sau normalize | Không gọi code input; identifier giữ exact nhưng prose vẫn scrub; lỗi an toàn; output JSON frozen |
| LEGACY-TC-12 | Profile hash lặp lại sau worker restart và cùng source | Hash không phụ thuộc time/locale/session/browser mới; refs legacy vẫn kiểm được |

Các case trên là kế hoạch, chưa là bằng chứng chạy. Migration/schema/blocked/versionchange tests nằm tại card [A1-DATA-002](../../workflow/tasks/A1-DATA-002.md); không dùng adapter test để thay kiểm IndexedDB thật. Native toolbar/permission/capture crop mới và user visual acceptance vẫn có gate riêng.
