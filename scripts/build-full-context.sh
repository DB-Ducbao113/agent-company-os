#!/usr/bin/env bash
# Build dist/FULL-CONTEXT.md — the single-file version of this repo for chat AIs
# that cannot browse a whole repository. Run from the repo root:
#   bash scripts/build-full-context.sh
set -euo pipefail
cd "$(dirname "$0")/.."
OUT="dist/FULL-CONTEXT.md"
mkdir -p dist

add() { # add <title> <file>
  if [ -f "$2" ]; then
    { echo ""; echo "---"; echo ""; echo "# ===== $1 — $2 ====="; echo ""; cat "$2"; echo ""; } >> "$OUT"
  fi
}

{
  echo "# AGENT COMPANY OS — FULL CONTEXT (single-file edition)"
  echo ""
  echo "This file concatenates the active Agent Company OS skills and workflow so a chat AI"
  echo "can read it in a single fetch or upload. Rules: follow AGENTS.md first; every new task starts"
  echo "at the orchestrator-intake skill; read a role's section before acting in that role."
  echo ""
  echo "Generated: $(date +%F)"
} > "$OUT"

add "ENTRY POINT" "AGENTS.md"
add "CONSTITUTION" "constitution/CONSTITUTION.md"
add "PROJECT PROFILE TEMPLATE" "constitution/PROJECT-PROFILE.template.md"
add "MASTER WORKFLOW" "workflow/MASTER-WORKFLOW.md"
add "WORKER GUARDS" "workflow/WORKER-GUARDS.md"
add "DEEP WORK PROTOCOL" "workflow/DEEP-WORK-PROTOCOL.md"
add "GATE CHECKLISTS (JSON)" "workflow/gate-checklists.json"
add "ROLE CHAIN" "workflow/ROLE-CHAIN.md"
add "ROUTING MATRIX" "workflow/ROUTING-MATRIX.md"
add "UNIFIED SKILL POLICY" "workflow/UNIFIED-SKILLS.md"
add "SKILL REGISTRY (JSON)" "skills-index/SKILL-REGISTRY.json"
add "WEB AND MOBILE SPECIALISTS" "skills-it/docs/workflow/WEB-MOBILE-SPECIALISTS.md"
add "SKILLS IT PROJECT-SPECIFIC POLICY (only when this is the target project)" "skills-it/AGENTS.md"
add "SKILLS IT LOCAL WORK-UNIT CHECKLIST (not a separate gate chain)" "skills-it/docs/workflow/README.md"
for d in skills/*/ skills-it/skills/*/ skills-it/.github/skills/*/; do
  [ -f "${d}SKILL.md" ] || continue
  add "SKILL" "${d}SKILL.md"
  for r in "${d}"references/*.md; do
    [ -f "$r" ] && add "SKILL REFERENCE" "$r"
  done
done
for f in templates/*.md; do add "TEMPLATE" "$f"; done
add "EXTERNAL SKILLS INDEX" "skills-index/SKILLS-INDEX.md"
add "WORKED EXAMPLE" "examples/example-redesign-ui.md"

echo "Built $OUT ($(wc -l < "$OUT") lines, $(du -h "$OUT" | cut -f1))"
