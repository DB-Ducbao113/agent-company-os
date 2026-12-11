import copy
import hashlib
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import performance_contract as p
import generate_design_tokens as gen
import design_qa as qa

class ContractTests(unittest.TestCase):
    def sample(self):
        digest = hashlib.sha256(b"fixture").hexdigest()
        metadata = dict(device="fixture", os="fixture", refresh_hz=60, mode="profile",
            scenario="fixture", duration_s=60, input_sha256=digest, renderer="fixture",
            thermal_state="nominal", network_profile="offline", brightness_percent=50,
            commit="fixture", physical_device=False)
        frames = [dict(build_us=4000, raster_us=6000, total_span_us=13000) for _ in range(300)]
        runs = [dict(id=str(i), frames=copy.deepcopy(frames), peak_ram_mb=100,
            cold_start_ms=500, energy_mwh=10, sensor_expected=100, sensor_received=100,
            workout_digest=digest, memory_leak_checked=True, memory_leak_absent=True)
            for i in range(3)]
        group = dict(metadata=metadata, runs=runs)
        return dict(evidence_kind="synthetic", baseline=group, candidate=copy.deepcopy(group))

    def test_synthetic_cannot_certify_device(self):
        result = p.compare(self.sample())
        self.assertEqual(result["verdict"], "NOT_VERIFIED")
        self.assertEqual(result["counts"]["FAIL"], 0)

    def test_over_budget_and_workout_drift_detected(self):
        doc = self.sample()
        for frame in doc["candidate"]["runs"][0]["frames"][:4]:
            frame["raster_us"] = 20000
        doc["candidate"]["runs"][1]["sensor_received"] = 99
        doc["candidate"]["runs"][1]["workout_digest"] = "1" * 64
        result = p.compare(doc)
        self.assertEqual(result["verdict"], "FAIL")
        self.assertTrue({"candidate_frame_budget", "sensor_parity", "workout_parity"} <=
                        {f["rule"] for f in result["findings"] if f["status"] == "FAIL"})

    def test_mismatched_refresh_and_ram_regression(self):
        doc = self.sample()
        doc["candidate"]["metadata"]["refresh_hz"] = 120
        for r in doc["candidate"]["runs"]:
            r["peak_ram_mb"] = 125
        result = p.compare(doc)
        self.assertTrue({"match/refresh_hz", "peak_ram_mb"} <=
                        {f["rule"] for f in result["findings"] if f["status"] == "FAIL"})

    def test_unknown_metrics_do_not_pass(self):
        doc = self.sample()
        del doc["candidate"]["runs"][0]["energy_mwh"]
        del doc["candidate"]["runs"][0]["memory_leak_checked"]
        result = p.compare(doc)
        self.assertTrue({"energy_mwh", "memory_leak_checked"} <=
                        {f["rule"] for f in result["findings"] if f["status"] == "NOT_VERIFIED"})

    def test_frame_budget_not_fixed_at_60hz(self):
        frames = [dict(build_us=9000, raster_us=8000, total_span_us=18000) for _ in range(300)]
        self.assertEqual(p.frame_summary(frames, 60)["over_budget_rate"], 0)
        self.assertEqual(p.frame_summary(frames, 120)["over_budget_rate"], 1)
        self.assertAlmostEqual(p.frame_summary(frames, 90)["budget_ms"], 1000/90)

    def test_insufficient_or_invalid_samples_rejected(self):
        with self.assertRaises(ValueError):
            p.frame_summary([], 60)
        doc = self.sample()
        doc["candidate"]["runs"][0]["frames"][0]["build_us"] = float("nan")
        with self.assertRaises(ValueError):
            p.compare(doc)

    def test_token_generation_and_contrast(self):
        data = qa.read(ROOT / "design-system/tokens.json")
        self.assertEqual(gen.render(data), gen.DEST.read_text())
        for platform, spec in data["platforms"].items():
            self.assertEqual(set(spec["modes"]), {"Light", "Dark"})
            self.assertGreaterEqual(spec["geometry"]["touch"], 44 if platform == "ios" else 48)
            for palette in spec["modes"].values():
                for a,b in (("text","background"),("text","surface"),("secondary","background"),
                            ("secondary","surface"),("primary","surface"),("onPrimary","primary"),
                            ("onDisabled","disabled")):
                    self.assertGreaterEqual(qa.contrast(palette[a], palette[b]), 4.5, (platform,a,b))

if __name__ == "__main__":
    unittest.main()
