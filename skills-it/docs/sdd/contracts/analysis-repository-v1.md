# Hợp đồng Analysis repository v1 — DATA003

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 0.2, 2026-11-27 |
| Nguồn sở hữu | [SDD04](../04-data-and-storage.md) §3.11/3.13; [PageAnalysis A1](page-analysis-v1.md)0.2 |
| Phạm vi | Repository primitive immutable A1; native IndexedDBv3 analyses/captures |
| Trạng thái nguồn | Normative profile0.2 đã review; trạng thái triển khai/nghiệm thu tại [task DATA003](../../workflow/tasks/A1-DATA-003.md) |

## 1. API và ranh giới

```text
savePageAnalysis(record,{signal?}={}) -> Promise<{outcome:'created'|'replayed',record:PageAnalysis}>
getPageAnalysis(id,{signal?}={}) -> Promise<PageAnalysis|null>
listPageAnalyses({cursor?,limit?}={},{signal?}={}) -> Promise<{items:AnalysisSummary[],cursor:string|null}>
```

Module `extension/audit/analysis-repository.js`, named exports ba hàm và `AnalysisRepositoryError`. Không constructor/sideeffect khi import, không Chrome/network/DOM, không global mutable singleton. Database mở qua database() đã PASS, không đổi schema. Mọi output deep-frozen/detached. Missing get trả null; corrupt không trả null. Input ID UUID giữ exact case/key, không normalize. Options/query đóng, ordinary object/null-prototype own data descriptors, không accessor/symbol/inheritedfield; limit integer1..100 default20, cursor omitted/null/string. signal native AbortSignal nếu có, brand-check bằng captured native AbortSignal.prototype.aborted getter và trusted EventTarget methods, không đọc getter tùyý; không hash/store/export signal hoặc đọc code/message getter của lỗi arbitrary.

Primitive Save nhận **snapshot public đầy đủ ID/createdAt/contentHash** do trusted worker owner cấp. Detach synchronously trước await đầu bằng safe descriptor-aware canonicalJSON DATA001; verify strict shape/hash/privacy/limits với helpers thật. Không project/scrub, clamp/backfill hoặc đổi ID/time/collection/environment. SAVE001 sau này tạo identity/time/hash nếu cần snapshot mới; retry cùng snapshot dùng cùng ID. Save không nhận ephemeralID/browser token, không tự đọc draft/session, không đăng ký route SAVE/GET/LIST/DELETE. DATA004/VIEW/SAVE gates vẫn cần trước production user Save.

Same ID và exact canonical full record như nhau -> replay, không put/overwrite. Same ID khác valid content ở preflight -> REQUEST_CONFLICT, không repair hoặc tạoIDkhác. Preflight existing ownrecord strictshape/hash/version được verify trước replay/conflict. Nếu candidate khác validcontent thì REQUEST_CONFLICT ngay sau ownvalidation của hai root, không cần resolve closure của cảhai snapshot thua/xungđột. Nếu cùngcanonicalrecord thì **fullclosure bắtbuộc trước replay**. Input directselflineage ->BAD_MESSAGE theo DATA001; stored directselflineage ->AUDIT_REF_CYCLE qua boundedprecheck trước strictvalidator, multi-nodecycle cùngmã. Concurrent equal snapshots ->một created/một replay; concurrentdifferent ->một winner/một conflict. Resolve save chỉ sau transactioncomplete, không sau add.onsuccess. Không DELETE/retention/quotaGC trong DATA003.

## 2. Kiểm nguồn và atomic fence

Save và Get resolve closure của root + derivedFromId ancestors và CaptureRefs của mọi ancestor; không lấy observation/MotionAssessment profileA2. Xác minh mọi analysis shape/hash và không self/cycle/missing; lineage ID không tự cóhash giả. Capture source chỉ schema1 hiện tại: normalizeLegacyCapture thật, đối chiếu view.contentHash với CaptureRef. Raw schema2/future không hỗ trợ trước adapterv2; không tin raw.contentHash. Cùng captureID được reference với hai hashes khác nhau -> AUDIT_REF_HASH_MISMATCH. Giữ opaqueID legacy, không rewrite raw capture/hash/schema/byte.

Quy trình bắt buộc:

1. Save detach/verify input. Readonly preflight transaction `analyses,captures` đọc target + recursively discovered closure bằng requests/callbacks trong cùng snapshot. Get đọc root/closure; missingroot có thể trảnull tại snapshot này. Các bước đọc chỉ duyệt verifiedshape edges hoặc strict boundshape precheck, không làm crypto/network trong TX.
2. Lưu exact **raw canonical stamp** cho từng source đã đọc, rồi verify analysis hashes và decode/normalize legacy ngoài TX. Candidate và source snapshots không đổi sau khi caller mutate. Không so claimed contentHash/schema/date/length đơn lẻ vì underlyingdata có thể đổi dù hashfieldgiữcũ.
3. Transaction cuối readwrite `analyses,captures` cho Save, readonly cùngstores cho Get: reread **tất cả** verifiedsource nodes và root, synchronous serialize+exactcompare rawstamps/edge sets. Mọi change/delete/reinsertdifferent abort AUDIT_REF_CHANGED; nếu finalreread bị serialize/shape/limiterror do nguồn đã đổi thì ưu tiên REF_CHANGED, không sửa dữliệu; không tự retry vô hạn. Captureprivatefield đổi dù publicviewhashgiống vẫn conservativechanged, caller có thể retry mới. Reinsert byte-identical không phân biệt ABA và hợp lệ vì payload được kiểm giống.
4. Chỉ khi tất cả source matches mới `analyses.add(candidate)`. Finaltarget preflightabsent→samecanonicalcandidate được replay vì bytesexact đãverified; **mọi occupation khác** trả REQUEST_CONFLICT dù winnerhỏng/future, không return hoặc tinwinner và không asyncverifytrongTX. Nếu target từng tồn tại bị xóa hoặc sửa so với preflight thì REF_CHANGED (không resurrect). Existingtarget replay vẫn verify nguồn và finalfence. Không await WebCrypto/decode giữa finalrequests/compare/add; finalTX serialize sourcewrites với add, không có cửa splitcheck/add.
5. Get trả nội dung đãverify tại finalreadonly linearizationpoint, không hứa lifetime. DATA004 còn phải guard legacy putCapture/pruneCaptures và allrefdelete để nguồn không bị phá sau commit. Không bật productionSaveCaptureRefs trướcguard.

## 3. Giới hạn công việc

- Root→lineage path tối đa **256 analysis nodes**, tính root là1. Tổng unique source nodes (analysis roots/ancestors + captures) mỗi operation tối đa **1.024**. Cycle chặn trước limit nếu đã biết loop; vượtbound fail, không truncation/partialcommit.
- Transient preflight canonical raw bytes tối đa **64MiB** tổng input + mỗi unique stored snapshot một lần; target trùnginput được tính là storedsnapshot riêng để không giấu work. Đây là workbudget, khác tổng storedmetadata64MiB thuộc DATA004.
- Analysis giữ DATA0011MiB/50.000nodes/depth32/string64KiB. Legacy raw giữ40MiB/1.000.000values/depth64, safe finite JSON/plain/nullproto/arrays/dense own-data keys, không symbols/accessors/customproto/cycle/prototypekeys; nativebyte decode vẫn theo legacycontract. Raw canonical keyorder UTF16 `.sort()`, strings/numbers JSON serialization, -0 canonical0. Không hash cảclosure bằng DATA0011MiB helper.
- FinalTX reread một source một lần, serializelimit từngsnapshot và aggregate workbound như preflight; không giữ thêm bản raw vôhạn. Hash/legacydecode ngoàitransaction, boundcheck trước decode. Abort check trướcopen, mỗi stage và trướcwrite; signalhủy pendingTX, connection đếnmuộn đóng, losingpromises có handlers. Khi TX đã commit thì abort muộn không biến success thành rollbackgiả.
- Không auto-dọn validrecord để vượt giới hạn. Vượt bound/quota ghi fixedtypederror; dữliệu gốc giữ nguyên.

## 4. Summary và pagination

```text
AnalysisSummary = {
 kind:'analysis',schemaVersion:1,id:UUID,contentHash:Hash,createdAt:UTCDate,
 derivedFromId:UUID|null,scope:Scope,coverageStatus:'complete'|'partial',
 counts:{regions:integer,evidence:integer,findings:integer,recommendations:integer},
 detectorVersion:string,ruleVersion:string,referenceStatus:'not-checked'
}
```

ClosedDTO chỉ metadata/counts cóthật; không URL/text/evidence/score/rank/acceptance/privatefield. List verify strict ownshape/hash của mỗi returned root **và lookahead nếu có**, không decode transitive refs; referenceStatus ghi not-checked, muốn kiểm nguồn dùng Get. Fail wholepage khi gặp corrupt/versionfuture; không silentskip/truncate. Objectstorecount và createdAtindexcount phải bằng nhau trong pagepreflight để không giấu record thiếu indexkey; countmismatch INVALID. Entry ngoài page chưa được kiểm không có nhãn valid. Finalreadonly chạy lại **cùng bounded keyset query** và objectstore/indexcounts, so ordered selectedkeys/rawstamps (returned+lookahead) và cảhai counts với preflight. Newitem chen vào hoặc delete/orderchange phải REF_CHANGED; countchange ngay cả ngoài page cũng conservative REF_CHANGED. Finalserialize/limiterror cũng REF_CHANGED. Không chỉ reread rows cũ rồi bỏqua phantom insert, không trả page lẫn snapshot.

Order keyset **createdAt descending, id descending theo UTF16/codeunit**, không localeCompare/casefold; timestamps canonical ISO fixed24chars nên textorder đúng. Query tối đa limit+1 root snapshots, không getAll rồi sortfullDB. createdAtindex khôngcompound: bound timestamp **inclusive**, filter tie bằng primarykey<cursor.after.id; không upperBound timestamp exclusive làm mất cùngngày. Cursor stable khi boundaryrow đã xóa.

Cursor = canonical base64url **không padding** của UTF8 JSON object `{v:1,kind:'analysis',order:'createdAt-desc-id-desc',after:{createdAt,id}}`, keys canonicalUTF16sort toàn tree. Closedshape, validUUID/date, canonicalencodedbytes exact roundtrip, tối đa1.024bytes. Malformed/oversized/wrongkind/order/version/trailingjunk ->BAD_MESSAGE; không echo cursor. cursor trả null khi không lookahead, ngược lại after=lastreturned. Output JSON tối đa256KiB; vượtbudget AUDIT_LIMIT_EXCEEDED, không imlặnggiảmitems.

Pagination là **live keyset**, không snapshot giữa nhiều calls. Insert mới hơn boundary bị loại ở page sau; backdatedinsert có thể xuất hiện ở phía chưa đọc hoặc bị bỏqua nếu nằm phía đã đọc. Deleteboundary không mất item cònlại; dataset tĩnh không duplicate/hole. Không hứa pagination giữ lịch sử repeatable nếu admin sửa thô DB. Finalpage fence chỉ đảm bảo các row trong page này tại readpoint.

## 5. Lỗi cố định và phục hồi

AnalysisRepositoryError own data `.code`, fixedmessage bằng code, không path/ID/URL/rawcause/Chromeexception. Catalog:

| Code | Khi nào |
|---|---|
| BAD_MESSAGE | Input/query/options/ID không hợp lệ hoặc unsafe publicsnapshot |
| HASH_MISMATCH | Input publicrecord shapeđúng nhưng hashkhôngkhớp |
| AUDIT_RECORD_INVALID | Storedanalysis/legacyraw hỏng, invalidshape/privacy/integrity |
| AUDIT_UNSUPPORTED_SCHEMA | Storedanalysis hoặc Capture sourceversion chưa hỗtrợ |
| AUDIT_REF_MISSING | Requiredancestor/CaptureRef source không tồn tại |
| AUDIT_REF_HASH_MISMATCH | CaptureRefhash khác viewhash, ancestor storedhash không hợp lệ |
| AUDIT_REF_CHANGED | Exactsource/target/page đã đổi giữa preflight và finalfence |
| AUDIT_REF_CYCLE | Lineage self/cycle |
| AUDIT_LIMIT_EXCEEDED | Input/source/closure/page vượt budget đã khai |
| REQUEST_CONFLICT | SameID differentvalidsnapshot/concurrentwinner khác |
| JOB_INTERRUPTED | Native AbortSignal hoặc native transactionabort trước commit; tx.error null/AbortError vẫn interrupted, không phải rollback saucommit |
| STORAGE_LIMIT | Native QuotaExceededError |
| INTERNAL_ERROR | Platform/DB lỗi không có mã được tin cậy |

Inputfuture schema ->BAD_MESSAGE; storedfuture ->UNSUPPORTED. Storedroot hashwrong ->AUDIT_RECORD_INVALID; storedancestor hashwrong ->AUDIT_REF_HASH_MISMATCH. NativeDOMException brand name dùng nativegetter, không arbitraryerror.name/code getter; DatabaseError knownDBcode nếu muốn expose phải bổsungcontract trước, hiệnmap INTERNAL_ERROR. Catalog repository chưa là catalogruntime: **không nối route** hoặc đổi protocol0.9; domain owner phải map SafeError/extendsource córeview khi wiring. Corrupt mộtrecord không reset database; Get IDkhác vẫn hoạt động. REF_CHANGED caller chủđộng retry bằng snapshot mới; không tự sửa hash/refs/record.

## 6. QA và điều kiện PASS

Native IndexedDB/profilehelper với realDATA001/legacy/WebCrypto; tests tự tạo expectedDTO/cursor không gọi prodserializer để tạo oracle. Clock/fault scheduling hoặc nativeprototypeinstrumentation ghi rõ substitutes, không gọi đó là realquotaexhaustion nếu chỉ injectexception.

Bắt buộc: strictvalid/hash/privacy/no-mutation/unsafegetter, immutable/concurrentequal/different, missing/corrupt/future/cycle/transitiverefs, exactbounds depth/node/byte/profile, legacyopaqueID/hash/rawread-only, sourcechangedwithoutchangingstoredhash vàcapturebyte race, abort/precommitrollback/postcommitpreservation, nativeTXabort/quota mapping, getmissing/corruptisolation, listtie/deletedboundary/backdated/livecursor/malformed/pagebudget/corruptrow, ownfixederrors/noleak, connectionclose/sourceStable/profile/server/tempcleanup/history.

[IndexedDB specification](https://w3c.github.io/IndexedDB/#transaction-lifetime) mô tả transactionlifecycle/scheduling; implementation không dựa vào TX sống qua async WebCrypto. W8 chỉ repositoryprimitive, không retention/UI/userSave/detector acceptance.


0.2 W1 amendments: independent review xử lý phantominsert giữa listpreflight/finalquery, concurrenttargeterrorprecedence, finalfencemutationerror và AbortSignalbrand. Inputselflineage vốn DATA001reject ->BAD_MESSAGE; storedselflineage phát hiện trướcownvalidator ->AUDIT_REF_CYCLE; multi-nodecycle cùngmã.
