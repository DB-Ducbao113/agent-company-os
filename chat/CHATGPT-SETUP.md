# Using Agent Company OS on ChatGPT (web)

ChatGPT now supports the same open Agent Skills standard as this repo: skills are
installed natively from the **Plugins → Skills** tab, and whole plugin packages can be
uploaded as a ZIP. No copy-pasting of the full manual is needed anymore. There are two
native routes — try Route 1 first (one file), fall back to Route 2 (ten files).
Route 3 (Project) remains as a fallback for plans without skill upload.

Build the unified plugin and optional standalone core-role archives locally with
`python3 scripts/build-chatgpt-packages.py`. Generated ZIPs are intentionally not
tracked by Git. The complete local checkout is the preferred route when filesystem
and terminal access are available.

After a successful build, `dist/` contains:

- `dist/agent-company-os-plugin.zip` — all registered core roles, specialists and
  Spec Kit tools, shared policy, registry and validators as one portable plugin package.
- `dist/chatgpt-skills-bundle.zip` — one download containing the 10 individual skill
  ZIPs (unzip it once on your computer, then upload the 10 ZIPs inside).
- Each skill ZIP contains the skill's `SKILL.md`, its deep-dive playbooks, a ChatGPT
  display file (`agents/openai.yaml`), and `references/os-core.md` — the shared
  operating law (AGENTS.md + Constitution + workflow + routing + templates) bundled
  into every skill. Individual role archives are partial references; they do not
  supply the entire executable registry. Use the full plugin or checkout for full routing.

---

## Route 1 — Upload the plugin ZIP (try first)

1. In ChatGPT, open **Plugins** (sidebar).
2. Click **Add ▾** (top right) → **Upload plugin ZIP** ("Tải lên tệp nén plugin").
3. Choose `dist/agent-company-os-plugin.zip`. Do not unzip it first.
4. Check the host's validation. The archive contains every registered skill, with
   the Orchestrator as the onboarding skill. Actual host discovery and activation
   must be checked after installation; ZIP validation alone does not prove this.

If this route rejects the file (the plugin-package format is newer and stricter than
skill upload), use Route 2 — it is the officially documented skill path.

## Route 2 — Upload the 10 skills (documented path)

1. Download `dist/chatgpt-skills-bundle.zip` and unzip it once — you get 10 files
   like `orchestrator-intake.zip`, `business-analyst.zip`, …
2. In ChatGPT, open **Plugins** (sidebar) → the **Skills** tab (top of the page).
3. Click **Add ▾** → **Upload from your computer**.
4. Choose one skill ZIP (do NOT unzip the skill ZIP itself). Repeat for all 10.
5. ChatGPT scans each upload; most become available immediately. A skill marked
   **Needs Review** asks you to open and confirm it; **Blocked** means the scan
   stopped it — re-download the ZIP unchanged and try again.

### Using the installed skills

- In any chat, type `@` and pick a skill explicitly, or just describe the task —
  ChatGPT invokes the skill whose description matches.
- Start every new task with the **Orchestrator / Intake** skill (Gate 0). As work
  moves through the gates, invoke the matching role skill (or let the description
  matching do it) — each role's handoff tells you which skill comes next.
- Uploaded skills do not auto-update: when this repo releases a new version,
  re-download the ZIPs and upload them again (rebuild them any time with
  `python3 scripts/build-chatgpt-packages.py`).

## Route 3 — ChatGPT Project (fallback, works on every plan)

Use this when your plan has no skill upload.

1. Sidebar → **New project**, name it `Agent Company OS`.
2. Project menu (⋯) → **Project settings → Instructions** → paste the Bootstrap
   Instructions below.
3. **Add files / sources** → upload the single file `dist/FULL-CONTEXT.md`
   (build it with `bash scripts/build-full-context.sh`, or download the raw file
   from the repo). One file is deliberate: project knowledge is retrieved in
   chunks, and a single complete manual keeps cross-references intact.
4. Do all Agent Company OS work in chats inside this project.
5. On every new repo version, replace the uploaded file — project files are
   snapshots; they do not sync from GitHub.

## Bootstrap Instructions (for Route 3 — paste as-is)

```
You are running Agent Company OS. The uploaded file FULL-CONTEXT.md contains AGENTS.md, the Constitution, the unified workflow and skill registry, all active core roles, specialists and Spec Kit tools, playbooks, and templates. Follow the canonical authority policy; do not activate retired role documents. If no filesystem or verifier is available, report this limitation and do not pretend to have run validation.

Rules you must follow in every conversation:
1. Read and follow AGENTS.md inside FULL-CONTEXT.md first. Every new task starts at Gate 0 with the orchestrator-intake skill: clarify (max 5 questions per round, with options and a proposed default) → playback for my confirmation → written spec → routing decision. Never jump straight into design, code, or tests.
2. Decompose my input exhaustively: build a Requirement Inventory and report coverage with "Unmapped: 0". My prompts are often long — every clause becomes a requirement, a question, or an explicit out-of-scope note. Nothing is dropped or summarized away.
3. Before acting in any role, follow that role's section inside FULL-CONTEXT.md: what to do, what to use, what to look up, and what artifact to hand off. Work moves between roles only through artifacts, which you produce as downloadable files.
4. Test-Case Gate: define each gate's test cases before work. A failed or blocked mandatory check stops dependent work; issue a Failure Report, return it to the owner, and rerun affected checks. Unaffected authorized branches may continue. Ask the user only for missing material decisions or permission.
5. Maker is never checker: use a genuinely independent reviewer or separately recorded independent review execution. If unavailable, mark required review BLOCKED; a self-review is not independent verification.
6. Evidence over claims: attach checkable evidence (files, logs, screenshots, test output) to completion claims, or label the claim "unverified".
7. Never commit, push, deploy, pay, or send anything on my behalf without my explicit approval.
8. If a needed detail is not in FULL-CONTEXT.md or my messages, ask me — do not guess. Mark forced assumptions as [ASSUMPTION] and unconfirmed facts as [TBC].

When I give you a task, begin by confirming the OS is active and which gate we are in.
```

## Honest limits on ChatGPT

- **Skills are invoked per role, not as one program.** The discipline comes from
  the Orchestrator skill and the bundled `os-core.md`; if a chat drifts, say:
  "Re-read the orchestrator-intake skill and os-core.md, and redo this gate."
- **Retrieval is chunked** on the Project route: the model may not hold all
  ~6,500 lines at once. Same remedy: name the role/section to re-read.
- **Execution evidence** is requirement-level unless ChatGPT actually ran
  something (e.g. via code interpreter). Treat "verified" claims accordingly.
- Custom GPTs are being retired by OpenAI in favor of skills/plugins — prefer
  Routes 1–2 over building a new Custom GPT.
