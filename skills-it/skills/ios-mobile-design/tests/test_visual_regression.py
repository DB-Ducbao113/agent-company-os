import sys
import tempfile
import unittest
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/"scripts"))
from visual_regression import compare

class VisualRegressionTests(unittest.TestCase):
    def test_real_golden_and_changed_region(self):
        baseline = ROOT/"components/flutter/test/goldens/ios-light-320.png"
        with tempfile.TemporaryDirectory() as tmp:
            changed = Path(tmp)/"changed.png"
            overlay = Path(tmp)/"diff.png"
            self.assertEqual(compare(baseline, baseline)["status"], "PASS")
            with Image.open(baseline) as original:
                image = original.convert("RGBA")
                for y in range(10,20):
                    for x in range(10,20):
                        r,g,b,a = image.getpixel((x,y))
                        image.putpixel((x,y), (255-r,255-g,255-b,a))
                image.save(changed)
            result = compare(baseline, changed, diff_path=overlay)
            self.assertEqual(result["status"], "FAIL")
            self.assertEqual(result["changed_pixels"], 100)
            self.assertEqual(result["changed_bbox"], (10,10,20,20))
            self.assertTrue(overlay.is_file())
    def test_dimension_mismatch_and_tolerance(self):
        with tempfile.TemporaryDirectory() as tmp:
            p,q = Path(tmp)/"a.png",Path(tmp)/"b.png"
            Image.new("RGBA",(10,10),(20,20,20,255)).save(p)
            Image.new("RGBA",(10,10),(21,20,20,255)).save(q)
            self.assertEqual(compare(p,q,1)["status"],"PASS")
            self.assertEqual(compare(p,q)["status"],"FAIL")
            Image.new("RGBA",(9,10)).save(q)
            self.assertEqual(compare(p,q)["reason"],"dimension_mismatch")
    def test_invalid_tolerances(self):
        with self.assertRaises(ValueError):
            compare("unused","unused",256)
        with self.assertRaises(ValueError):
            compare("unused","unused",max_ratio=-1)
