# Hợp đồng PageAnalysis v1 — profile A1

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản tài liệu | 0.2, 2026-11-26 |
| Nguồn sở hữu | [SDD 04](../04-data-and-storage.md), mục 3.11–3.13 |
| Phạm vi | Validator/public projection/codec/hash thuần của A1-DATA-001 |
| Trạng thái | Module thuần A1-DATA-001 đã CHECK/CLEAN/PASS13rows saufix; chưa nối router/detector/UI |

Phần này chốt shape còn thiếu của PageAnalysis schemaVersion 1. Profile A1 không có timeline, external observation evidence hoặc MotionAssessment. A2 phải bổ sung validator/resolver riêng trước khi nhận các dữ liệu ấy; không tự cho phép bằng cách bỏ qua field.

## 1. Kiểu cơ sở và giới hạn

- UUID: chuỗi UUID dạng 8-4-4-4-12 hex, chấp nhận chữ hoa/thường nhưng không tự đổi khi verify; ID mới do crypto.randomUUID tạo. Hash: 64 hex chữ thường.
- CaptureId tham chiếu: chuỗi opaque không rỗng, tối đa 1.024 byte UTF-8, không ký tự control U+0000…U+001F/U+007F. Capture mới vẫn tạo UUID; CaptureRef giữ nguyên ID legacy hợp lệ, không giả UUID hoặc đổi key. Repository xác minh nguồn/version/hash sau.
- LocalId/NodeKey: chuỗi khớp `^[A-Za-z0-9_-]{1,96}$`. ID vùng/evidence/finding/recommendation duy nhất trong từng mảng; nodeKey được dùng lại khi nhiều phép đo cùng node.
- Code: `^[A-Z][A-Z0-9_]{0,95}$`. Version: chuỗi không rỗng tối đa 96 ký tự. Text: chuỗi UTF-8, không thực thi HTML/code.
- UTCDate: dạng `YYYY-MM-DDTHH:mm:ss.sssZ`, ngày giờ có thật; parse rồi toISOString phải trả đúng chuỗi. Timestamps đo và timestamps Save có ý nghĩa riêng.
- Finite: number hữu hạn; Nonnegative ≥0; Positive >0; Int là safe integer. Rect có x/y hữu hạn, width/height không âm.
- Input JSON tối đa 1 MiB theo UTF-8; depth tối đa 32, tối đa 50.000 scalar/container nodes, mỗi string tối đa 64 KiB UTF-8. Áp dụng cả lúc duyệt draft, không stringify object chưa kiểm an toàn để đo.
- Chỉ nhận null/boolean/string/number/array/plain object có own data properties. Object prototype chỉ Object.prototype hoặc null. Không gọi getter, setter hoặc toJSON; reject accessor, symbol keys, inherited enumerable props, key __proto__/prototype/constructor, custom prototype, sparse arrays, cycle, bigint, function, undefined và object API. Array chỉ có own length và index data properties hợp lệ, không extra keys/custom prototype. Input là dữ liệu JSON hoặc normalized plain data; không cam kết phát hiện mọi Proxy do code cùng realm tự tạo.
- Các object schema là closed: field trong bảng/shape đều bắt buộc, nullable chỉ khi ghi rõ. Unknown field trong public record là lỗi, không bị tự bỏ để verify thành công. Mảng phải dense; mảng refs/IDs không trùng phần tử cùng nghĩa.
- Giới hạn structural là hàng rào bảo vệ parser, không bằng chứng trang đã quét đủ hoặc claim đúng.

## 2. PageAnalysis và ngữ cảnh đo

```text
PageAnalysis = {
  schemaVersion: 1, id: UUID, contentHash: Hash, createdAt: UTCDate,
  derivedFromId: UUID|null, documentSessionId: UUID,
  url: HTTP(S)URL|null, environment: Environment,
  scope: Scope, collection: Collection, coverage: Coverage,
  regions: Region[], evidence: Evidence[], findings: Finding[],
  recommendations: Recommendation[],
  observationRefs: [], captureRefs: CaptureRef[],
  detectorVersion: Version, ruleVersion: Version
}
Scope =
  {mode:"page-inventory", regionNodeKey:null}
  | {mode:"selected-region", regionNodeKey:NodeKey}
Collection = {
  generation: PositiveInt,
  trigger: "initial"|"mutation"|"resize"|"history"|"pageshow"|"resume"|"manual",
  startedAt: UTCDate, endedAt: UTCDate,
  elapsedMs: Nonnegative, activeWorkMs: Nonnegative, maxBatchMs: Nonnegative
}
Environment = {
  browserFamily: "chrome"|"chromium"|"edge"|null,
  browserMajor: PositiveInt|null,
  osFamily: "windows"|"macos"|"linux"|"chromeos"|null,
  rendererSessionId: UUID|null, zoomFactor: Positive|null,
  colorScheme: "light"|"dark"|null,
  reducedMotion: "reduce"|"no-preference"|null, locale: string|null
}
CaptureRef = {captureId:CaptureId,contentHash:Hash}
```

Environment giữ quy tắc chương 04; null là chưa biết, không lấy giá trị máy lúc Save để điền. Locale không rỗng khi khác null. Page URL là kết quả scrub ở mục 6, không phải source URL private để cấp quyền.

generation do worker chấp nhận/cấp theo protocol 03; content không tự dùng generation để vượt throttle. startedAt/endedAt là thời điểm đo; elapsedMs lấy đồng hồ monotonic. activeWorkMs là tổng thời gian thực thi batch, loại khoảng yield, không phải CPU profiler. maxBatchMs là batch thực tế lớn nhất. Không đòi wall-clock UTC delta bằng elapsedMs khi đồng hồ hệ thống đổi; activeWorkMs và maxBatchMs không vượt elapsedMs, maxBatchMs không vượt activeWorkMs.

Evidence.tMs là offset monotonic từ đầu collection, không lấy createdAt hoặc Save time. createdAt là thời điểm tạo snapshot bất biến. Không sửa collection khi Save; rescan có generation/collection mới. Generation không thay documentSessionId hoặc rendererSessionId.

## 3. Coverage, vùng và references

```text
Coverage = {
  mainFrameOnly:true, status:"complete"|"partial",
  visitedElements:Int[0..5000], styledElements:Int[0..200],
  skippedCandidates:NonnegativeInt,
  boundaries:Boundary[], limitedReasons:Code[],
  observedViewport:{
    width:Positive,height:Positive,dpr:Positive,scrollX:Finite,scrollY:Finite
  }
}
Boundary = {
  nodeKey:NodeKey,kind:"iframe"|"shadow-root",tag:string,reason:Code
}
Region = {
  id:LocalId,nodeKey:NodeKey,role:string,
  rect:{x:Finite,y:Finite,width:Nonnegative,height:Nonnegative},
  nodeKeys:NodeKey[],limitations:Code[]
}
EvidenceRef = {source:"self",sourceId:null,evidenceId:LocalId}
```

Tag là tag lowercase khớp `^[a-z][a-z0-9-]{0,63}$`; không innerHTML, text hoặc URL iframe. Role không rỗng, là semantic role hoặc nhãn có finding inferred; không giả tên component gốc. Region.nodeKeys chứa chính region.nodeKey. styledElements không vượt visitedElements.

Complete chỉ nghĩa inventory đã kết thúc trong scope main frame hiện tại. Có boundary chưa đọc, skippedCandidates >0, node/style/time/JSON cap, API đọc lỗi hoặc generation đổi trong scan thì partial và có limitedReasons. Không có limitation/boundary/skipped mới được status complete; complete không nói đã quan sát motion hoặc toàn website. Đạt đúng 5.000/200 mà vẫn còn dữ liệu chưa đọc là partial, không tự coi số bằng ngưỡng là complete.

Refs local phải resolve trong chính record: finding.regionId/recommendation.regionId tới regions; evidenceRefs/counterEvidenceRefs tới evidence; findingIds tới findings. Không có yêu cầu mọi nodeKey đều là Region vì inventory có node ngoài các vùng được nhóm. Scope selected-region giữ key của node được chọn trong chính document.

CaptureRef có shape/hash đúng; tồn tại và hash của capture thật được repository kiểm sau. DATA-001 chỉ trả danh sách external refs cần resolve, không nhận là chúng đã được DB xác minh. derivedFromId không tự trỏ id hiện tại; tồn tại/no cycle do repository kiểm. Public payload không có tabId/windowId hoặc browser documentId.

## 4. Evidence, finding và recommendation

```text
Evidence = {
  id:LocalId,nodeKey:NodeKey|null,tMs:Nonnegative|null,
  api:string,property:string,value:AuditValue,unit:string|null,
  dataPointer:null,limitations:Code[]
}
Finding = {
  id:LocalId,regionId:LocalId|null,nodeKeys:NodeKey[],
  kind:string,claim:string,tier:"measured"|"inferred"|"unknown",
  evidenceRefs:EvidenceRef[],counterEvidenceRefs:EvidenceRef[],
  limitations:Code[],methodVersion:Version
}
Recommendation = {
  id:LocalId,ruleId:Version,ruleVersion:Version,
  regionId:LocalId|null,findingIds:LocalId[],
  technique:string,summary:string,parameters:AuditValueObject,
  assumptions:string[],missingInputs:string[],
  alternatives:string[],validationSteps:string[]
}
```

api/property/kind/claim/technique/summary và các prose entry không rỗng; unit null hoặc không rỗng. tMs nếu có không vượt collection.elapsedMs. A1 API fact dùng measured; observed chỉ khi A2 có chuỗi observation thật. Profile A1 trả UNSUPPORTED_AUDIT_FEATURE cho tier observed, observationRefs không rỗng, source observation hoặc dataPointer khác null; không giả resolve tracks không có trong PageAnalysis.

Measured cần ít nhất một evidenceRef hợp lệ. Inferred/unknown cần ít nhất một limitation mô tả phần thiếu; source evidence vẫn giữ riêng. Recommendation cần ít nhất một findingId và validationStep; được phép có missingInputs/assumptions/alternatives rỗng nếu rule không cần. Validator chỉ kiểm shape/refs/constraints, không xác nhận câu claim tự do là đúng: ground truth và negative claims thuộc detector/rules QA.

Project draft có thể bỏ private/unknown keys theo allowlist và trả droppedPaths chỉ chứa đường dẫn key, không values; sau đó validate closed record trước hash. Không tự biến measured thành inferred để chữa lỗi validator. verify record đã hash phải giữ nguyên payload và fail nếu có field không hợp lệ.

## 5. AuditValue và canonical hash

```text
AuditValue =
  null | boolean | string | Finite
  | AuditValue[] | AuditValueObject | Tagged
Tagged =
  {kind:"non-finite",value:"positive-infinity"|"negative-infinity"|"nan"}
  | {kind:"css-numeric",value:Finite,unit:string}
  | {kind:"unavailable",reason:Code}
  | {kind:"redacted",reason:Code}
```

AuditValueObject là plain own-data object với giá trị đệ quy AuditValue và giới hạn mục 1. Key data chỉ khớp `^[A-Za-z0-9_.-]{1,96}$` và không thuộc reserved keys mục 1; không dùng URL, CSS escape hoặc text tùy ý làm key. Public validation reject key unsafe ở parent path đã lọc; draft projection/scrub redact toàn object chứa key unsafe thành `{kind:'redacted',reason:'UNSAFE_KEY'}` để tránh đổi tên/collision âm thầm, kèm limitation owner. CanonicalJSON generic vẫn hỗ trợ key JSON an toàn khác khi dùng ngoài AuditValue nhưng diagnostics của nó cũng không echo arbitrary key. Nếu có key kind thì là Tagged, phải đúng một shape trên; không dùng kind cho object tùy ý trong value/parameters. Non-finite số API chỉ được encode thành tag trước public validation. CSS numeric đơn giản được adapter API đọc rõ value hữu hạn + unit không rỗng rồi mới truyền vào module thuần; CSSMath/complex không đọc đủ thì unavailable. Module thuần không đọc getter của CSSNumericValue hoặc object browser để đoán dữ liệu.

canonicalJSON serialize trực tiếp từng key đã sort theo UTF-16 code unit, không localeCompare và không dựng object trung gian rồi JSON.stringify. Công thức object: `"{" + sortedKeys.map(key => JSON.stringify(key)+":"+canonical(value[key])).join(",") + "}"`. Key "10" đứng trước "2". Array giữ thứ tự. Scalar dùng biểu diễn JSON chuẩn JavaScript, -0 thành 0. Không Unicode normalization, BOM hoặc whitespace. Không gọi toJSON. Reject dữ liệu không JSON hữu hạn/an toàn thay vì thay bằng null.

contentHash = SHA256(UTF8(canonical(publicRecord bỏ đúng top-level contentHash))), hex lowercase. Nested contentHash của CaptureRef vẫn nằm trong hash. Không mutate input. Public projection, scrub và limits chạy trước hash; verify không scrub/chữa payload rồi giữ digest cũ. Đổi dữ liệu cần record/hash mới.

## 6. Privacy và property allowlist A1

Scrub này giới hạn thu dữ liệu có chủ đích, không khẳng định tìm được mọi bí mật trong chuỗi tự do. Không thu body text, form values, custom CSS props hoặc content để rồi trông chờ scrub sửa hết.

- Page URL: chỉ HTTP(S), bỏ username/password/query/fragment, giữ origin/path; invalid/data/blob thành null kèm limitation. Path có thể chứa dữ liệu riêng, UI/export cần cho người dùng kiểm tra; A1 không tự export.
- URL provenance media: chỉ HTTP(S); URL có userinfo hoặc query key nhạy cảm bị redact toàn scalar. Query key qua URLSearchParams decode, lowercase và bỏ dấu -/_, rồi match substring thuộc tập `token,secret,password,passwd,authorization,credential,session,signature,apikey,accesskey,xamz,xgoog`. Giữ query khác, bỏ fragment. Relative URL phải được detector resolve bằng base đã biết trước scrub.
- Semantic identifier giữ nguyên exact string tại các field ID/ref đã biết của schema (record/document/renderer IDs, node keys, local evidence/finding/region refs và CaptureRef.captureId); không scrub chúng thành URL vì không dereference. Ngoại lệ chỉ áp theo full schema path, không theo tên key `id` tùy ý trong AuditValue, và không áp prose/version/metadata. Capture refs phải do worker lấy từ nguồn người dùng chọn, repository xác minh nguồn/hash; không tin draft content script tự khai nguồn.
- Deep scrub toàn array/object. Scalar chứa HTTP(S)/data/blob URL hoặc CSS url(...) phải dùng context URL; gặp escape/encoded scheme/parse không chắc chắn thì redact toàn scalar với URL_UNSAFE. Không giữ phần secret trong error/log; lỗi chỉ chứa code/path.
- Không lấy bất kỳ website text nào làm rule directive, HTML đáng tin hoặc lệnh thực thi. Claim/summary/rule strings do extension tạo; text website được đưa vào trường có chủ sở hữu rõ.
- Style allowlist A1: display, position, boxSizing; flexDirection/flexWrap/justifyContent/alignItems/alignContent/gap/rowGap/columnGap; gridTemplateColumns/gridTemplateRows/gridAutoFlow; fontFamily/fontSize/fontWeight/fontStyle/lineHeight/letterSpacing/textAlign; objectFit/objectPosition/aspectRatio; width/height/minWidth/maxWidth/minHeight/maxHeight; marginTop/marginRight/marginBottom/marginLeft/paddingTop/paddingRight/paddingBottom/paddingLeft; transform/transformOrigin/perspective/perspectiveOrigin/transformStyle/backfaceVisibility/opacity. objectFit chỉ fill/contain/cover/none/scale-down; objectPosition/perspectiveOrigin dùng grammar vị trí/độ dài/percentage đã hỗ trợ, aspectRatio dùng auto hoặc tỷ lệ số dương. Clipping/grammar chưa hỗ trợ trả unavailable/limitation, không lưu CSS tùy ý. Rect và viewport lấy riêng. Bất kỳ giá trị nào vẫn qua scrub.
- Keyframe A1 chỉ lấy opacity, transform, transformOrigin và metadata offset/computedOffset/easing/composite được API trả. Bỏ custom props, content, URL/filter/clip-path hoặc property ngoài allowlist, ghi KEYFRAME_PROPERTY_OMITTED. Opacity phải numeric/chuỗi số hữu hạn; offset là số hữu hạn trong [0,1] hoặc null theo API; computedOffset là số hữu hạn trong [0,1] khi API có. Giữ hai field riêng, không đổi offset null thành 0 hoặc ghi đè bằng computedOffset; transform/origin/easing chỉ nhận ngữ pháp CSS tương ứng đã whitelist, không var()/url()/escape/chuỗi tùy ý; parser chưa hỗ trợ thì unavailable, không giữ raw.
- Unit giữ nguồn thật: css-px, media-px, ms, s, ratio hoặc API unit rõ; không biến intrinsic CSS pixels thành decoded media pixels.

Property allowlist và parser CSS là trách nhiệm detector tương ứng (LAYOUT/MOTION), module DATA-001 chỉ nhận giá trị đã normalize và thực hiện scrub/shape; không giả chứng minh ngữ pháp CSS hoặc claim semantic từ AuditValue. Allowlist mở rộng phải được review W1, có privacy/negative fixtures và cập nhật phiên bản detector; không chỉ thêm string vào export.

## 7. API module thuần và ranh giới task

Module dự kiến `extension/audit/page-analysis.js`, không import db/Chrome/DOM/network và không được nối router trong DATA-001.

| API | Hợp đồng |
|---|---|
| encodeAuditValue(value) | Encode số non-finite/giá trị đã normalize; reject unsafe object/getter/cycle; không đọc API object |
| scrubAuditValue(value, context) | Trả value mới + limitationCodes, context page-url/resource-url/style/keyframe đã biết; không mutate |
| projectPageAnalysis(draft) | Chỉ lấy field allowlist, trả recordWithoutContentHash + droppedPaths; collection do scanner cấp, không tự điền |
| validatePageAnalysis(record) | Profile A1 closed shape/local refs/limits/privacy; {ok,errors,externalRefs}; không DB existence hoặc semantic correctness |
| canonicalJSON(value) | JSON an toàn deterministic theo mục 5; không bỏ field ngầm |
| hashPageAnalysis(record) | Promise<Hash>; validate trước, bỏ top-level contentHash nếu có, không mutate |
| verifyPageAnalysis(record) | Validate strict payload rồi so hash; không sửa payload; trả HASH_MISMATCH khi khác |
| collectPageAnalysisRefs(record) | Trả ExternalRefs gồm captures theo captureRefs và analyses từ derivedFromId; không xác nhận tồn tại |

ValidationResult exact là `{ok:boolean,errors:[{code,path}],externalRefs:ExternalRefs,referenceStatus:'not-checked',hashVerified:null|boolean}`. ExternalRefs là `{captures:[{captureId,contentHash}],analyses:[{id}]}`; analyses rỗng khi derivedFromId null, ngược lại một entry lineage ID. Không trả fake hash cho lineage ID. validate đặt hashVerified null; verify đặt true/false sau so digest, hoặc null nếu không đủ shape để hash. Lỗi ordinary validation trả ok false và code/path JSON Pointer, không throw/raw value; khi record không đủ hợp lệ để collect refs thì externalRefs rỗng. Các helper project/encode/scrub/canonical/hash có thể throw AuditDataError chỉ gồm code/path khi input không hợp lệ; verify bắt lỗi này thành ValidationResult. Projection result exact `{recordWithoutContentHash,droppedPaths}`; scrub result `{value,limitationCodes}`. Hash API nhận public draft thiếu contentHash hoặc record có contentHash; cùng payload cho cùng digest. validate/verify yêu cầu contentHash; project không tạo id/time/session/environment. Caller cung cấp đủ field nguồn. Nếu dùng hash API để tạo record mới, validation mode nội bộ chỉ miễn đúng top-level contentHash, không miễn field khác.

Diagnostic path chỉ giữ tên field schema đã biết và numeric array index; mỗi đoạn unknown/dynamic key thay bằng `$key` (JSON Pointer escaped đúng). droppedPaths cũng áp cùng quy tắc và không echo tên key tùy ý, kể cả accessor bị reject trước khi đọc. Không đưa URL/token trong key vào errors, droppedPaths, raw message hoặc logs. Errors có code/path, không raw value: INVALID_SHAPE, UNSAFE_INPUT, LIMIT_EXCEEDED, INVALID_URL, UNRESOLVED_LOCAL_REF, UNSUPPORTED_AUDIT_FEATURE, HASH_MISMATCH. Code thiếu dữ liệu nguồn là lỗi rõ, không tự tạo UUID/timestamp của máy đang mở Studio.

DATA-001 có tests meaningful cho encoder/projection/shape/refs/privacy/canonical/hash và expected độc lập, không thêm dependencies. DB schema/migration/repository và sender/semantic claims/browser nằm ở task khác; PASS pure module không đóng toàn bộ 04-WORK-06 hoặc chứng minh A1 đã chạy trong Chrome.
