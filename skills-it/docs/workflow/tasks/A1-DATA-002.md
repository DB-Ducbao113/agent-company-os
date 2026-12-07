# A1-DATA-002 — DB v3 và legacy read-only

| Trường | Giá trị |
|---|---|
| Owner / status | Codex / PASS W8 — DBschema/migration/legacyview |
| Phụ thuộc | A1-REV-001, A1-DATA-001 |
| Nguồn | SDD04 v0.6 §2.2/3.10/3.13 và [Legacy CaptureView v1](../../sdd/contracts/legacy-capture-view-v1.md), 04-TC-03/10/15 |
| Resume | W3 chỉ sau dependency PASS; contract mâu thuẫn về W1 |

## Scope

W2 cho phép thêm docs/sdd/contracts/legacy-capture-view-v1.md làm profile chuẩn trước W3; root review và nối SDD04 trước code.

extension/db.js (database open/upgrade và read compatibility), extension/audit/legacy-capture.js (nếu cần tách adapter), qa/test_db_migration.py, qa/artifacts/db-migration-report.json và fixture synthetic do test tạo trong profile riêng. Không đổi popup/capture/worker/exporter hoặc normalize lại records trong upgrade.

Giữ database rebuild-lens-v1. Version3 tạo đủ store/key/index theo SDD04: captures/resources/comparisons/reviews/jobs/receipts/uiDrafts/attachments/groups và analyses/observations/motionAssessments; groups compound id+revision, receipts key requestId, các store khác id. Schema mismatch có lỗi, không drop/recreate dữ liệu. onupgradeneeded chỉ tạo schema còn thiếu, không fetch/hash/rewrite. versionchange đóng connection; blocked/VersionError có lỗi phục hồi, không reset DB hoặc mở thành công giả.

Đọc record v1 phải giữ nguyên bytes nguồn, không ép UUID/schema2. normalizeLegacyCapture read-only view theo §2.2: environment/readiness/zoom unknown, comparable false; contentHash của public metadata v1 + digest actual decoded screenshot crop/asset bytes; không ghi hash/resources ngược vào DBv1. Không hash full screenshot/preview/rawHTML như evidence công khai. Missing screenshot có limitation, data URL khai có nhưng không decode được là integrity error. Không fetch data URL hoặc network. CaptureView chưa biến thành Capture schema2; legacy exporter giữ nhánh riêng.

Nếu shape exact của adapter còn cần chốt, ghi đề xuất tại root trước code thay vì tự sửa contract. Source ID legacy có thể không UUID. Các put/prune guards reference-aware do DATA-004 sở hữu trước A1 Save; task này không claim chúng đã có.

## Check plan

Dùng Python Playwright helper extension_session và IndexedDB thật, không mock IDB: fresh DB3; seed DB1 với valid/missing/corrupt v1 records; upgrade giữ raw records không đổi; DB2→3; exact store/key/index; readonly legacy view metadata/hash/resources không viết ngược; blocked connection không reset; versionchange close; version không hỗ trợ có lỗi; record hỏng không cản record khác.

Expected schema hard-code từ SDD, không import schema implementation để tự tạo oracle. Byte SHA256 oracle independent; fixtures có PNG/data bytes thật; hashes không suy runtime environment mới. Node regression prototype chỉ khi db module changes có ảnh hưởng cần kiểm, ghi rõ doubles. Giữ artifact fail và chạy lại sau clean/sửa đúng source cuối.

Dependency DATA-001 đã PASS nguồn cuối; appendix legacy được root review/link normative. W2 đủ điều kiện, W3 được mở; chưa có implementation/check results của DATA-002.

## W4 failure — chưa PASS

33/34 realIndexedDB checks đạt; ca legacy view hash qua worker restart fail, chưa đủ diagnostic phân biệt harness/runtime. BUG-DATA-002-01: expected hash giữ nguyên cùng publicmetadata/bytes, actual harness chưa xác nhận sau restart. Giữ reportfail, quay W6→W3 điều tra; không sửa expected. Các task phụ thuộc migration vẫn chờ PASS nguồn cuối.

## W5 cross-review — BUG-DATA-002-02/03

Workerrestartoracle đã xácđịnh/sửa bằng mấtglobalmarker, không giảđịnhCDPtargetId đổi. Saufix đã37/37PASS nhưng chưa W8: privacy clean phát hiện mixed URI (-02, adapterfix trước37PASS) và rootindependentrepro encodedURItrong HTTPpathname (-03) còncanary. Guard táchHTTPtoken trước unsafeRemainder đã bỏquaencodedpath; §5 legacyprofile yêu cầu redact hiddenURItoànstring. W1review yêu cầu centralize guard tại httpURL cho directpage/asset/stylesheet/CSS/prose; không đổi profile/golden. W3fix→clean→W7 lại nguồn cuối; evidence [privacyprobe](../../../qa/artifacts/legacy-privacy-probe.json). DependencyDATA001 mixedURLfix cũng cần đóng trướcW8.

## W8 receipt — final39/39 PASS

Chromium158.0.8127.18/Python3.14.7/Playwright1.65.1: `python -B qa/test_db_migration.py`,39/39PASS,cleanupVerified=true vàsourceStable=true. Root đọcfinalcentralHTTPguard, actual5sourcefingerprints khớp, independentprivacyprobes đạt; DBmigration/hash/PNGbyteoracles trongreport độc lập Python. Node `qa/test_integration.mjs`11/11PASS trênfinaldb/adapter, ghi rõbrowserdoubles. W5 không cònthayđổi dư/pycache; W7 reportcurrentbytes khớp. BUG-DATA-002-01/02/03 CLOSED, giữcáclầnfail/PASS cũ tronghistory. DATA001restoredPASS trướcđóngdependency.

[getCapture](../../../extension/db.js) rawAPI giữcũ; getCaptureView làlegacyreadonlyprofile, schema2 explicitunsupported. Nềnstores DB3 đãcó, chưa auditrepository/refguards/GC; DATA004bắtbuộc trướcA1Save. Không claim nativepermission, newcapture, UIhoặcuseracceptance. Evidence [report](../../../qa/artifacts/db-migration-report.json).
