# Task SKILL-CONTENT-ENGLISH-001 — Keep authored skills in English

| Field | Value |
|---|---|
| Owner | Copilot |
| Milestone | Skills IT skill/evaluation content |
| Status / currentStage | PASS / W9 |
| Spec Kit / SDD source | N/A — editorial correction only; no feature or runtime behavior change |
| Dependencies | None |
| Role chain / skipped roles | Orchestrator → skill content review; no runtime specialist required |
| Approval checkpoints | None |
| blockedAtStage | N/A |
| Resume stage / nextAction | N/A — task complete |
| Related bug | None |

## 1. W0–W1: Problem and review

- Requirement: all skill content authored for this collection must be written in English.
- Reviewed all six authored `SKILL.md` files and their six evaluation suites: Flutter developer, mobile QA, scientific literature researcher, scientific method reviewer, scientific algorithm engineer, and scientific model validator.
- Found Vietnamese prose in five evaluation suites; all six skill definitions and the model-validator evaluation suite were already in English.

## 2. W2: Scope and approach

- Allowlist: the twelve `SKILL.md` and `evals/evals.json` files in the six skill directories listed above, plus this task card, the task board, the execution log, and this task's SHA-256 manifest.
- Out of scope: role behavior, routing, application code, dependencies, and runtime/evaluation benchmark changes.
- Acceptance:
  - All six skill definitions and six evaluation suites are written in English.
  - All six evaluation files parse as JSON.
  - No Vietnamese diacritic characters remain in the six skill directories.
  - Scoped whitespace validation passes.

## 3. Acceptance and check plan

| Check ID | Expected | Result / evidence |
|---|---|---|
| SKILL-EN-C01 | All twelve authored skill/eval files are English | PASS — full files reviewed; localized five eval suites |
| SKILL-EN-C02 | All six evaluation files parse as JSON | PASS — `ConvertFrom-Json` |
| SKILL-EN-C03 | No Vietnamese diacritic characters remain in the six skill directories | PASS — scoped ripgrep scan returned no matches |
| SKILL-EN-C04 | Edited eval files have no whitespace errors | PASS — scoped `git diff --check` |

## 4. W3–W7: Execution

- Translated Vietnamese prompts, expected outputs, and expectations in five eval files into English without changing case intent or structure.
- Reviewed the unchanged English skill definitions and scientific-model-validator eval suite.
- No runtime behavior, application code, dependency, or routing changes were made.
- Final SHA-256 manifest covers the twelve skill/evaluation files; task card, board, log, and manifest are excluded.

## 5. Clean

- Reviewed the five-file diff and preserved JSON structure and evaluation IDs.
- No unrelated files were changed by this task.
- Scoped whitespace check passed.

## 6. W8: Result

| Item | Result |
|---|---|
| DOCUMENT_REVIEWED | PASS — all six skill definitions and six evaluation suites reviewed |
| IMPLEMENTED | PASS — five localized evaluation suites translated into English |
| CHECK_PASS | PASS — JSON parsing, language scan, and scoped diff check |
| CLEAN_PASS | PASS — scoped edits only |
| USER_ACCEPTED | NOT_APPLICABLE — content-language requirement only |
| Fingerprint | [12-file SHA-256 manifest](SKILL-CONTENT-ENGLISH-001.sha256) |
| Limitations | Behavioral evaluation benchmark NOT_RUN |
| Task status | PASS |

## 7. W9: Handoff

- All authored skill definitions and evaluation suites in scope are in English.
- Apply this English-only requirement to future skill content.
