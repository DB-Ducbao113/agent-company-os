# A1-DATA-003-BUG-02 — QA abort chưa chứng minh trả về khi dependency còn treo

| Trường | Giá trị |
|---|---|
| Owner / status | DATA003 QA / CLOSED, 2026-11-27 W8 |
| Phát hiện | 2026-11-27 W5, sau firstnative59/59PASS |
| SDD / source | Repositorycontract0.2 §3/5/6; source1b1e7119a4f4488f5bde102d76390b66384d5bee4df128e216e9264404b71db4 |
| Return / resume | W6→W3 đúngsource/QAowner, rồiW4→W5→W7 |
| Mức ảnh hưởng | Bắtbuộc trước DATA003W8; DATA004 giữdependency |
| Resume condition | Tái hiện/regression đúngoracle PASS, rootreview/clean/fingerprintcùngnguồncuối |

W5 sourceowner+QA review thấy R34 duringDigest mở crypto gate trước await pendingoperation nên chỉchứngminh eventualabort, chưa chứngminh rejection tronglúc dependency cònchờ. R55 đóngconnectioncuối chưatái hiện lateopen→abort→lateclose nhưcontract bắtbuộc. Đây là coverage/oracle gap, không cósourceFAIL từ59checks cũ.

Sửa W3 QA-only: giữgate, abort vàawait bounded publicJOB_INTERRUPTED ngay trước release; bổsung actualnativeopen successresponse bịdelay, abortpublicpromise trướcrelease rồi verifylatearrivingconnection đóng mộtlần/actionwrites0. NativeunderlyingIDB làthật, schedulingwrapper khai rõ. Existingexpectedkhôngnới; prior59PASS giữhistory. Sau sourceBUG01fix thêmregression cùngnguồncuối, nativeW4→clean→W7. Khôngtuyênbố actualquotaexhaustion từinjectedquota.

[Report](../../../qa/artifacts/audit-repository-report.json) ghi first59PASS theo đúngcheckscope. BUG OPEN giữgate; không sửa expected/golden hoặc xóa evidence.

W3 QAFIXDONE SHA c167d8f197a2b32018394774ea303ab8208ef4e9be68c57c98c1ee77cef5d7e1, PythonAST+JSsyntaxPASS. R34giữdigestchưaopenđếnkhipublicreject; R56heldnativeopensuccess/lateclose/action0; R57revokedProxytypefixed/nounhandled.57domain+4infra đangnativeW4; chưaCLOSED.

W7/W8: final61/61 PASS (57domain+4infra),9hashes trước/sau/hiện hành khớp, sourceStable/cleanup=true. BUG01 có independentexact-sourceNodeprobe fixedINTERNAL/lateclose1 vànativeR57regression; BUG02 cónativeR34publicrejectwhileheld vàR56lateopenclose/action0/observer1. W5scopedclean khôngđổioracle, contractheader chỉlinktrạngthái task vàQA repin đúnghash trướcfinalrecheck; first59PASS/61PASS giữhistory. Source `b66616bc46829d3869dfab1ff80d033baf6b6833a23878bcfae07058216dc342`, QA `69ccef5c1107e6393c394d0b14dbc49c8f8c15410d5ce9f490873fa97795bff1`, report `3e75da2d7787fe41b37151e5268b37f395ee3f61195797f362ea5a8a35c4a78c`. Đóng trongscopeprimitive; productionSave/retention/detector/UI chưa được nghiệmthu.
