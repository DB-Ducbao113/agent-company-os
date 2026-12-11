import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from summarize_runtime import summarize
class RuntimeTests(unittest.TestCase):
    def fixture(self):
        return {"evidence_kind":"runtime_diagnostic","platform":"ios","os":"fixture","build_mode":"profile","scenario":"fixture","state":{},
          "runs":[{"id":i,"duration_ms":10000,"frames":[{"build_us":5000,"raster_us":6000,"total_span_us":12000}]*300} for i in range(3)]}
    def test_diagnostic_is_not_acceptance(self):
        r=summarize(self.fixture(),60)
        self.assertEqual(r["all_frames"]["count"],900)
        self.assertEqual(r["acceptance"],"NOT_VERIFIED")
    def test_incomplete_and_duplicate_runs_rejected(self):
        f=self.fixture();f["runs"].pop()
        with self.assertRaises(ValueError):summarize(f,60)
        f=self.fixture();f["runs"][1]["id"]=0
        with self.assertRaises(ValueError):summarize(f,60)
