# A1-DATA-003 — immutable PageAnalysis repository và reference transaction

| Trường | Giá trị |
|---|---|
| Owner / status / currentStage | Codex / PASS / W8 |
| Nguồn | SDD04v0.8 §2.2/3.11; PageAnalysis contract0.2; protocol0.9 SAVE/GET/LIST wrappers |
| Dependencies | DATA001,DATA002 và PROTO foundation PASS; production Save còn cần DATA004/VIEW/SAVE owners |
| Resume / nextAction | W9: DATA004 W0–W1, chốt bảo vệ overwrite/prune trước production Save |
| blockedAtStage | Không blocker trong scope đã PASS; production Save vẫn chờ DATA004/VIEW/SAVE |
| Review allowlist | Card này/tracking; normative contract mới chỉ khi review đủ; không sửa runtime trong W1 |

## W0 — hiện trạng đã đọc

DBv3 đã có analyses/captures/observations/motionAssessments và indexes. DATA001 cung cấp project/hash/verify/collectPageAnalysisRefs; ExternalRefs exact `{captures:[{captureId,contentHash}],analyses:[{id}]}`, không giảhash cho lineage. A1 không nhận observationRefs/observed tier. Legacy capture giữ opaqueID/schema/hash-view, adapter đọcreadonly. PROTOfoundation đã nốibackground; SAVE/GET/LIST/DELETEcapabilities chưa đăng ký, không có production-save lách gate.

## W1 — điểm phải chốt trước code

1. Repository nhận nguồn trusted nào; ID/createdAt worker tạo ở bước Save, giữ nguyên measured collection/environment; hash sau projection, không scrub sửa record códigest rồi xác nhận đúng. Snapshot/lineage immutable và sameID/differentcontent không overwrite. Phân biệt repository primitive với SAVE001 user action/receipt/ephemeral lookup.
2. Get xác minh shape/hash và nguồnrefs; list Summary DTO/cursor/pagination đóng theo router và budget, không trả full evidence hoặc không giới hạn entries. Định nghĩa missing/corrupt/future-version/errorcodes và mapping safe, không rawID/URL/error trong logs.
3. Reference-validation cùng transaction: existence/sourceversion/hash/lineage no-self/no-cycle, captureRefs legacy opaqueID đúngviewhash. Crypto/legacy decode ngoài IDBtransaction phải có reread/fence trong transaction để phát hiện source đổi giữa preflight và commit; không giữ transaction qua async WebCrypto/network hoặc ghi record rồi mới validate.
4. DATA003 không tự nhận retention hoàn chỉnh: DATA004 phải guard legacy putCapture/pruneCaptures trước khi productionSave nhận CaptureRefs. Source cóthểbịghiđè/xóa quaAPIcũ nếu chưa guard; giữ capability Save absent đến dependencies đủ, không quảng cáo ref-lifetime chỉ bằng DATA003 transactionPASS.
5. Không observation/session/MotionAssessment CRUD giả trong A1. API tươnglai phải UNSUPPORTED/NOT_READY rõ; DATA004 delete/quota/GC sởhữuriêng, không tự cascade hay tạo lineage/hash nguồn không tồn tại.

## W2 dự kiến — chưa READY

Thu hẹp files thành module repository mới, native IDB QA và report; nếu cần db.js helper phải chốt riêngscope và recheck migration/legacy. Không thay validator/protocol/controller đãPASS chỉ vì tiện. Runtime capability wiring GET/LIST/SAVE/DELETE tới khi repository/domain owner và usecase tươngứng đủ; không coi source contract là registry đã triểnkhai.

Acceptance/checks cần đưa vào card READY: valid/invalid/hashmismatch/oversize/no-mutation, source absent/hashwrong/versionunsupported/cycle; sameID conflict và transactionabort khôngrecordmồcôi; preflight→source-mutate→commit race; legacyID/hashreadonly; pagination deterministic/no duplicate/closedSummary/safeerrors; nativeIDB/profilecleanup/sourcefingerprints. Retention/delete/quota nằm DATA004, ghi rõ để không có acceptance giả.

W9 resume hiện tại: tiếp tục W1 và viết contract có thể review trước khi mở W3. Có lỗi về yêu cầu quay W1, scope quay W2, code/harness sau này quay W3 qua bugcard; không vượt gate.


## 2026-11-27 — W1 draft0.1

Ba independent read-onlyreviewers cùngchỉ ra gapsidentity, rawsourcefence, Summary/cursor vàbudget. Root tạo [repositorycontract0.1](../../sdd/contracts/analysis-repository-v1.md) chốt primitive identitypreserving, save/getfullclosure, listroot-only referenceStatusnotchecked, livekeyset, transientlimits vàfixederrors. Đang independentreview trướcW2; chưa runtimewrite. Board acceptance “save tạoID” được làmrõ: trustedSaveowner cấp ID/hash, repository không tựre-ID.


## W1 freeze0.2 và W2 READY — 2026-11-27

Nguồn chuẩn [analysis-repository-v1.md0.2](../../sdd/contracts/analysis-repository-v1.md) chốt API/Error/DTO/cursor/graph rawfence vàbound. Reviewer source/QA/read-only đều chỉ ra identity/refwork/paginationerrorprecedence; root xử lý phantominsert bằng finalboundedreselection+counts, caseinputselfBAD vsstoredselfCYCLE, concurrentabsenttargetunequalCONFLICT, finalchangedserializationREF_CHANGED. Không sửa DATA001/protocol/DB adapter đãPASS.

Allowlist3runtime/QAfiles mới: sourceowner **implement_data001** chỉ `extension/audit/analysis-repository.js`; QAowner **browser_readiness** chỉ `qa/test_audit_repository.py` và `qa/artifacts/audit-repository-report.json`. Root sởhữudocs/cards/bugs/log/QAreceipt. Reviewer **implement_site001** read-only nguồn/card/implementationchecks, khôngwrites. Không nguồn/file chồng; không background/router/db/page-analysis/legacy/manifest/Studio/popup wiring hoặc dependencies mới.

Các task nhỏ trong scope:

1. W3 source: captured-safeinput/options/signal/errors/canonicalrawbudget; inertexports vàclose/abort-safe nativeTX helper.
2. W3 source: closurepreflight, verify/hash/legacyrealhelpers, finalexactreread/targetCAS/add/replay; Getverifycoherentclosure.
3. W3 source: listboundedindexkeyset/canonicalcursor/closedSummary/ownhash+lookahead/finalreselectionphantomguard/outputbudget.
4. W3 QA độc lập: nativeIDB/helper suite +safe report/history/sourcehashes/cleanup; faultinstrumentation phânbiệtactualbrowser/nativeAPI với DI.
5. W4 sau owner sourceDONE+syntax: check contractcases malformed/hash/immutable/concurrent/refgraph/cycle/limits/legacy/race/abort/quota/pagination/unsafeerrors/cleanup; root đọc exactexpected vàsourcehashes. Không dùng source đangviết dở để ghi finalPASS.
6. W5 scopedclean không xóa failureevidence. W6 bugcard vềW1 schema, W2 scope, W3 code/harness. W7 checks trênfinalsource, fingerprint sauclean; W8 chỉ khi mandatory đủ, W9 DATA004 review/capability vẫnabsent.

Acceptance giữ toàn checks §6contract. Report côngkhai counts/enums/booleans/digests, khôngrawsources/token/URLprivate/cursor/IDs/errors. Giữ previousRuns, notRun rõ nếu fail sớm; quotaexceptioninjection khôngactualquotaexhaustion, khôngVisual/productacceptance. Profile/server/temp cleanup xác minh. KhôngGit nên exactallowlist+SHA256 trước/sau; code sauW4 đổi làmchecksstale vàphảirecheck.

Freeze metadata: repository0.2 SHA256 `1918b186e1b60eaccf53c8efdb7ec89cac489bdfc833abe84edb811ec787a4a1`. Final§1explicit ownrootvalidationbeforeconflict, fullclosurebeforeREPLAY; không mởclaimedreferencevalidation cho losingconflict. Three reviewerblockers resolved; QA/sourcewrite bắtđầu đúng allowlist, W4chờDONE.


FirstW4 native59/59 (55domain+4infra), sourcesStable/cleanuptrue. W5 independentreview ghi BUG01 revokedProxy mapper escape vàBUG02 boundedabort/lateopenoraclegap. Sourceowner được W3fix đúng1file, QAowner được2filefix/addregression; khôngW8 dù firstsuitegreen. QAread/report hashesverified9inputs, source1b1e...; report3f9c296a... giữhistory.


## 2026-11-27 — W5 Clean2 → W7 → W8

Đã triển khai đúng ba file allowlist: repository, native QA và report. Repository giữ nguyên snapshot public/ID/time/hash, kiểm strict hash và closure lineage/CaptureRefs, chống ghi đè/cập nhật nguồn giữa preflight và transaction cuối. Save cùng ID/nội dung được replay; khác nội dung conflict. Get kiểm toàn bộ nguồn; List trả Summary đóng, ghi refs chưa kiểm và phân trang live keyset có kiểm phantom insert.

Final W7: **61/61 PASS**, gồm57domain và4infra trên Chromium158.0.8127.18/native IndexedDB/WebCrypto/PNGdecode. Bounds1MiB/50.000values/depth32, lineage256/unique1024, rawlegacy40MiB/work64MiB có case đúng/vượt; Summary100rows có conservative schema bound238.224bytes dưới256KiB. Abort trước commit rollback, sau commit giữsuccess; digest-held abort và late-open close xác minh. Sourcefence/cycle/corrupt/future/hash/concurrency/cursor/ties/deleteboundary/livepagination/phantom/errors có oracles độc lập. Quota/unknownerror wrappers là fault injection, không actual exhaustion.

W5: root và hai reviewer đọc nguồn, phát hiện/fix BUG01 mapper revokedProxy vàBUG02 missing boundedabort/lateopen oracle; cảhai CLOSED sauW7. Không đổi golden/expected để xanh, không reset dữliệu; giữ các runs59PASS và61PASS trước cùngscope/fingerprint. Final docs clean thay statusheader dễstale bằnglinktask, QA chỉrepin inputhash, chạy lại61cases. Không đổi API/DTO/budget do clean. Root verify9inputs+sourceHashesAfter/reportprivacy/cleanup, inertimportNodePASS và2independentNodeprobes nguồncuối.

Final source `b66616bc46829d3869dfab1ff80d033baf6b6833a23878bcfae07058216dc342`; QA `69ccef5c1107e6393c394d0b14dbc49c8f8c15410d5ce9f490873fa97795bff1`; contract `d14f5a5f9f8a398d573fe9416c6addc49772f1333eab41ea3685142d614791eb`; report `3e75da2d7787fe41b37151e5268b37f395ee3f61195797f362ea5a8a35c4a78c`. Profile/server/tempcleanup=true, sourcesStable=true, no privatecanary/report và không pycache mới. Theo WF01, nhật ký/trạngthái này không thuộc productfingerprints, cập nhật sauchecks không làmđổi nguồn đãkiểm.

PASS chỉ repository primitive. Chưa đăng ký SAVE/GET/LIST/DELETEcapabilities hoặc đổi background/DB/schema/validator/legacyguard/UI. Ref integrity tại commit/readpoint đã kiểm; source lifetime sau đó cần DATA004 bảo vệ putCapture/prune/delete/quota/GC. Không suy ra productA1, nativepermissionsUI, detector4K/motion/3D, visualreview hay useracceptance. W9 tiếp DATA004 W1 theo card riêng, không tự mởruntime trướccontract/W2.
