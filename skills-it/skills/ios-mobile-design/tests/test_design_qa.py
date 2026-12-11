import copy
import json
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/"scripts"))
import design_qa as qa

class DesignQATests(unittest.TestCase):
    def fixture(self):
        return {"evidence":"synthetic test fixture, not runtime evidence","screens":[{
            "id":"sample","viewport":[0,0,320,640],
            "elements":[
                {"id":"button","bounds":[16,40,288,48],"interactive":True,"accessible_label":"Continue","must_be_visible":True},
                {"id":"text","bounds":[16,100,288,24],"text":True,"clipped":False,"foreground":"#111111","background":"#ffffff","font_size":17,"min_font_size":13,"must_be_visible":True},
                {"id":"icon","bounds":[16,140,24,24],"icon":True,"icon_rendered":True,"must_be_visible":True,"style":"system"},
                {"id":"icon2","bounds":[56,140,24,24],"icon":True,"icon_rendered":True,"style":"system"},
            ],
            "non_overlapping":[["button","text"]],
            "gaps":[{"before":"button","after":"text","axis":"y","expected":12}],
            "consistent":[{"elements":["icon","icon2"],"field":"style"}]
        }]}

    def test_clean_fixture(self):
        self.assertTrue(all(f["status"]=="PASS" for f in qa.audit(self.fixture())))

    def test_detects_bounds_touch_overlap_spacing_label(self):
        data=self.fixture()
        data["screens"][0]["elements"][0].update(bounds=[-10,95,35,20],accessible_label="")
        fails={f["rule"] for f in qa.audit(data) if f["status"]=="FAIL"}
        self.assertEqual(fails,{"bounds","touch","label","overlap","spacing"})

    def test_detects_typography_contrast_and_clipping(self):
        data=self.fixture()
        data["screens"][0]["elements"][1].update(font_size=10,foreground="#aaaaaa",clipped=True)
        self.assertEqual({f["rule"] for f in qa.audit(data) if f["status"]=="FAIL"},
                         {"typography","contrast","text_clipping"})

    def test_detects_missing_glyph_and_inconsistent_style(self):
        data=self.fixture()
        data["screens"][0]["elements"][2]["icon_rendered"]=False
        data["screens"][0]["elements"][3]["style"]="custom"
        self.assertEqual({f["rule"] for f in qa.audit(data) if f["status"]=="FAIL"},
                         {"icon","consistency"})

    def test_missing_evidence_never_passes(self):
        data=self.fixture()
        del data["screens"][0]["elements"][2]["icon_rendered"]
        del data["screens"][0]["elements"][1]["foreground"]
        del data["screens"][0]["elements"][0]["accessible_label"]
        self.assertEqual({f["rule"] for f in qa.audit(data) if f["status"]=="NOT_VERIFIED"},
                         {"icon","contrast","label"})

    def test_contrast_known_pairs(self):
        self.assertAlmostEqual(qa.contrast("#000000","#ffffff"),21)
        self.assertAlmostEqual(qa.contrast("#ffffff","#ffffff"),1)
        with self.assertRaises(ValueError): qa.contrast("#ff000080","#ffffff")

    def test_invalid_rect_and_duplicate_rejected(self):
        for bounds in ([0,0,-1,12],[0,0,float("nan"),12]):
            data=self.fixture(); data["screens"][0]["elements"][0]["bounds"]=bounds
            with self.assertRaises(ValueError): qa.audit(data)
        data=self.fixture(); data["screens"][0]["elements"].append(copy.deepcopy(data["screens"][0]["elements"][0]))
        with self.assertRaises(ValueError): qa.audit(data)

    def test_flow_graph_negative_controls(self):
        data=qa.read(ROOT/"components/flutter/assets/user-flows.json")
        refs={r["id"] for r in qa.read(ROOT/"references/reference-index.json")["records"]}
        self.assertEqual(qa.validate_flows(data,refs),[])
        bad=copy.deepcopy(data)
        bad["flows"][0]["states"].append({"id":"unreachable","title":"Orphan","message":"No edge","terminal":False})
        bad["flows"][0]["transitions"].append(copy.deepcopy(bad["flows"][0]["transitions"][0]))
        bad["flows"][0]["reference_ids"]=["missing"]
        issues=qa.validate_flows(bad,refs)
        for term in ("unreachable","ambiguous","reference","no completion"):
            self.assertTrue(any(term in issue for issue in issues),issues)

    def test_missing_required_rule_is_reported(self):
        data=self.fixture(); data["screens"][0]["required_rules"]=["icon","forbidden_copy"]
        self.assertIn("forbidden_copy",{f["rule"] for f in qa.audit(data) if f["status"]=="NOT_VERIFIED"})

    def test_font_asset_evidence_checks_manifest_and_bytes(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            (root/"fonts").mkdir()
            (root/"FontManifest.json").write_text(json.dumps([{"family":"KitIcons","fonts":[{"asset":"fonts/kit.ttf"}]}]))
            self.assertFalse(qa.check_font(root,"KitIcons")["present"])
            (root/"fonts/kit.ttf").write_bytes(b"fake-font-asset-fixture")
            self.assertTrue(qa.check_font(root,"KitIcons")["present"])
            self.assertFalse(qa.check_font(root,"OtherIcons")["present"])

if __name__=="__main__":
    unittest.main()
