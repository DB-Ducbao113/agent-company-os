# A1-DATA-003-BUG-01 — Bộ map lỗi thoát TypeError với revoked Proxy

| Trường | Giá trị |
|---|---|
| Owner / status | DATA003 source / CLOSED, 2026-11-27 W8 |
| Phát hiện | 2026-11-27 W5, sau firstnative59/59PASS |
| SDD / source | Repositorycontract0.2 §3/5/6; source1b1e7119a4f4488f5bde102d76390b66384d5bee4df128e216e9264404b71db4 |
| Return / resume | W6→W3 đúngsource/QAowner, rồiW4→W5→W7 |
| Mức ảnh hưởng | Bắtbuộc trước DATA003W8; DATA004 giữdependency |
| Resume condition | Tái hiện/regression đúngoracle PASS, rootreview/clean/fingerprintcùngnguồncuối |

W5 independentreview trên source1b1e7119… dùng exact-source Nodeclosure, chỉ thay database dependency thành rejection revocableProxy đãrevoke. getPageAnalysis(validUUID) thực tế TypeError/code:null thay vì AnalysisRepositoryError INTERNAL_ERROR. Đây là read-only deterministic dependencyprobe, không nativeIDBclaim.

Nguyênnhân dataCode dùng error instanceof Type và descriptor ngoài try; revokedProxy getPrototypeOf ném lỗi ngay trong publiccatch mapper. Sửa W3 chỉsourcefile: wrap entire brand/descriptorprobe try/catch returnnull, nativeName getter vốn đãcatch. Không đọc arbitrary code/message/name getter hoặc rawcause. NativeQA thêm injectedrevokedProxy tạiadd/DAO boundary, expected typedfixed INTERNAL_ERROR/getterCalls0, giữ actual59PASSsourcecũ/history. Root độc lập probe lại nguồncuối và W4/W5/W7 trướcCLOSED.

[Report](../../../qa/artifacts/audit-repository-report.json) ghi first59PASS theo đúngcheckscope. BUG OPEN giữgate; không sửa expected/golden hoặc xóa evidence.

W3 minimalfixDONE: dataCode toànbrand/descriptor bọctry/catch, unknownreturnnull. Finalsource b66616bc46829d3869dfab1ff80d033baf6b6833a23878bcfae07058216dc342 node--checkPASS. Chờ independentprobe +nativeQA/W5/W7, chưaCLOSED.

W7/W8: final61/61 PASS (57domain+4infra),9hashes trước/sau/hiện hành khớp, sourceStable/cleanup=true. BUG01 có independentexact-sourceNodeprobe fixedINTERNAL/lateclose1 vànativeR57regression; BUG02 cónativeR34publicrejectwhileheld vàR56lateopenclose/action0/observer1. W5scopedclean khôngđổioracle, contractheader chỉlinktrạngthái task vàQA repin đúnghash trướcfinalrecheck; first59PASS/61PASS giữhistory. Source `b66616bc46829d3869dfab1ff80d033baf6b6833a23878bcfae07058216dc342`, QA `69ccef5c1107e6393c394d0b14dbc49c8f8c15410d5ce9f490873fa97795bff1`, report `3e75da2d7787fe41b37151e5268b37f395ee3f61195797f362ea5a8a35c4a78c`. Đóng trongscopeprimitive; productionSave/retention/detector/UI chưa được nghiệmthu.
