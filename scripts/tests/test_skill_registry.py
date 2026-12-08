"""Negative controls and routing invariants for unified skills."""
import copy
import importlib.util
import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location(
    "skill_registry", ROOT / "scripts/validate-skill-registry.py"
)
registry_module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(registry_module)


class SkillRegistryTests(unittest.TestCase):
    def setUp(self):
        self.registry = json.loads((ROOT / "skills-index/SKILL-REGISTRY.json").read_text())
        self.marketplace = json.loads((ROOT / ".claude-plugin/marketplace.json").read_text())
        self.by_id = {item["id"]: item for item in self.registry["skills"]}

    def errors(self):
        return registry_module.validate(ROOT, self.registry, self.marketplace)

    def assert_error(self, fragment):
        self.assertTrue(any(fragment in error for error in self.errors()), self.errors())

    def test_actual_catalog(self):
        self.assertEqual(self.errors(), [])

    def test_duplicate_id(self):
        self.registry["skills"].append(copy.deepcopy(self.by_id["business-analyst"]))
        self.assert_error("duplicate skill ID")

    def test_unregistered_skill(self):
        self.registry["skills"].remove(self.by_id["flutter-developer"])
        self.assert_error("unregistered skill")

    def test_missing_file(self):
        self.by_id["flutter-developer"]["path"] = "skills/missing/SKILL.md"
        self.assert_error("missing skill path")

    def test_stale_metadata(self):
        self.by_id["flutter-developer"]["trigger"] = "stale"
        self.assert_error("stale trigger metadata")

    def test_second_orchestrator(self):
        self.registry["orchestrator"] = "dev-orchestrator"
        self.assert_error("exactly one canonical Orchestrator")

    def test_conflicting_specialist_gate(self):
        self.by_id["flutter-developer"]["gate"] = "7"
        self.assert_error("specialist gate differs from owner")

    def test_unknown_owner(self):
        self.by_id["flutter-developer"]["owner"] = "dev-orchestrator"
        self.assert_error("invalid gate or owner")

    def test_tool_wrong_gate(self):
        self.by_id["speckit-implement"]["gate"] = "0"
        self.assert_error("tool has invalid authority")

    def test_boolean_schema_rejected(self):
        self.registry["schema_version"] = True
        self.assert_error("unknown registry schema")

    def test_core_owner_cycle_rejected(self):
        self.by_id["developer"]["requires"] = ["flutter-developer"]
        self.assert_error("core dependencies must be routed")

    def test_specialist_authority_drift(self):
        self.by_id["flutter-developer"]["owner"] = "qa-tester"
        self.by_id["flutter-developer"]["gate"] = "7"
        self.assert_error("skill authority header differs")

    def test_tool_cannot_become_specialist(self):
        self.by_id["speckit-constitution"]["kind"] = "specialist"
        self.assert_error("Spec Kit command must remain a tool")

    def test_unknown_dependency(self):
        self.by_id["flutter-developer"]["requires"] = ["missing"]
        self.assert_error("unknown dependency")

    def test_scientific_dependency_cannot_be_removed(self):
        self.by_id["scientific-model-validator"]["requires"] = []
        self.assert_error("missing mandatory dependency")

    def test_spec_kit_dependency_cannot_be_removed(self):
        self.by_id["speckit-converge"]["requires"] = []
        self.assert_error("missing mandatory dependency")

    def test_dependency_later_gate(self):
        self.by_id["scientific-literature-researcher"]["requires"] = ["qa-tester"]
        self.assert_error("dependency belongs to later gate")

    def test_dependency_cycle(self):
        self.by_id["backend-developer"]["requires"] = ["frontend-developer"]
        self.by_id["frontend-developer"]["requires"] = ["backend-developer"]
        self.assert_error("dependency cycle")

    def test_retired_alias_conflict(self):
        self.registry["retired"][0]["owner"] = "developer"
        self.assert_error("invalid retired owner")

    def test_retired_alias_cannot_redirect_to_unrelated_core(self):
        alias = next(x for x in self.registry["retired"] if x["former_id"] == "code-reviewer")
        alias["owner"] = "release-devops"
        self.assert_error("invalid retired owner")

    def test_duplicate_marketplace_registration(self):
        self.marketplace["plugins"][0]["skills"].append(
            self.marketplace["plugins"][0]["skills"][0]
        )
        self.assert_error("marketplace registration differs")

    def test_second_marketplace_plugin(self):
        self.marketplace["plugins"].append(copy.deepcopy(self.marketplace["plugins"][0]))
        self.assert_error("one unified plugin")

    def route(self, *names):
        return [item["id"] for item in registry_module.resolve(self.registry, names)]

    def test_legacy_roles_resolve_to_one_owner(self):
        self.assertEqual(self.route("dev-orchestrator", "code-reviewer", "code-review"),
                         ["orchestrator-intake", "code-review"])

    def test_scientific_mobile_route(self):
        route = self.route("scientific-model-validator", "flutter-developer", "mobile-qa-engineer")
        expected = ["scientific-literature-researcher", "scientific-method-reviewer",
                    "scientific-algorithm-engineer", "scientific-model-validator"]
        self.assertEqual([x for x in route if x.startswith("scientific-")], expected)
        self.assertIn("developer", route)
        self.assertIn("qa-tester", route)
        self.assertNotIn("frontend-developer", route)
        self.assertEqual(len(route), len(set(route)))

    def test_web_specialists_do_not_select_mobile(self):
        route = self.route("frontend-reconstruction-specialist", "web-performance-engineer")
        self.assertIn("developer", route)
        self.assertIn("qa-tester", route)
        self.assertFalse(any(x.startswith("mobile-") for x in route))

    def test_spec_kit_chain(self):
        route = self.route("speckit-converge")
        self.assertEqual(route, [
            "orchestrator-intake", "speckit-constitution", "speckit-specify",
            "speckit-clarify", "solution-architect", "speckit-plan", "speckit-tasks",
            "speckit-analyze", "developer", "speckit-implement", "qa-tester", "speckit-converge",
        ])

    def test_unknown_route_rejected(self):
        with self.assertRaisesRegex(ValueError, "unknown skill ID"):
            self.route("not-a-skill")


if __name__ == "__main__":
    unittest.main()
