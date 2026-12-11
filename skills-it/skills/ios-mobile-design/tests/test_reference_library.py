import json
from pathlib import Path
import sys
import tempfile
import unittest

from PIL import Image

SCRIPTS=Path(__file__).resolve().parents[1]/"scripts"
sys.path.insert(0,str(SCRIPTS))
import reference_library as lib

class LibraryTests(unittest.TestCase):
    def test_phone_shelf_isolated_and_sizes_advertised(self):
        p=lib.Storefront()
        p.feed('<section><source srcset="https://is1-ssl.mzstatic.com/icon/100x100.webp 100w"></section>'
               '<section id="product_media_phone_"><source srcset="https://is1-ssl.mzstatic.com/app/300x650.webp 300w, https://is1-ssl.mzstatic.com/app/600x1300.webp 600w, https://example.org/app/900.webp 900w">'
               '<section><source srcset="https://is1-ssl.mzstatic.com/app/500x1000.jpg 500w"></section></section>'
               '<section><source srcset="https://is1-ssl.mzstatic.com/tablet/800x900.webp 800w"></section>')
        self.assertEqual(list(p.phone_variants),["https://is1-ssl.mzstatic.com/app"])
        self.assertEqual(max(p.phone_variants["https://is1-ssl.mzstatic.com/app"])[0],600)
    def test_search_uses_actual_review_state(self):
        items=[{"id":"one","name":"App A","tags":"map detail","kind":"app-store","review":"reviewed"},
               {"id":"two","name":"App B","tags":"","kind":"app-store","review":"unreviewed"},
               {"id":"three","name":"layout","tags":"map detail","kind":"apple-hig","review":"reviewed"}]
        self.assertEqual([r["id"] for r in lib.search(items,"map detail","app-store",True)],["one"])
        self.assertEqual(lib.search(items,"App B",reviewed=True),[])
        self.assertEqual(lib.search(items,"map missing"),[])
        items.append({"id":"four","name":"App C","tags":"map marketing","kind":"app-store","review":"reviewed"})
        self.assertEqual([r["id"] for r in lib.search(items,"map", "app-store",True,True)],["one"])
    def fixture(self,root):
        p=root/"image.png"
        Image.new("RGB",(20,40),"red").save(p)
        record={"id":"app-1","kind":"app-store","name":"A & B","path":"image.png","width":20,"height":40,"sha256":lib.sha(p.read_bytes()),"page_url":"https://apps.apple.com/us/app/id1"}
        m={"records":[record],"failures":[]}
        (root/"manifest.json").write_text(json.dumps(m))
        return m,record
    def test_hash_and_stale_observation(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);m,r=self.fixture(root)
            self.assertEqual(lib.verify(root,m),1)
            (root/"observations.json").write_text(json.dumps([{"id":r["id"],"sha256":"wrong","tags":"fake map"}]))
            _,items=lib.load(root)
            self.assertEqual(items[0]["review"],"unreviewed")
            self.assertEqual(items[0]["tags"],"")
            Image.new("RGB",(20,40),"blue").save(root/"image.png")
            with self.assertRaisesRegex(ValueError,"image mismatch"):
                lib.verify(root,m)
    def test_duplicate_and_traversal_rejected(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);m,r=self.fixture(root)
            with self.assertRaisesRegex(ValueError,"duplicate"):
                lib.verify(root,{"records":[r,r]})
            with self.assertRaisesRegex(ValueError,"invalid image path"):
                lib.verify(root,{"records":[{**r,"path":"../outside.png"}]})
    def test_render_escapes_source_text_and_labels(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);m,r=self.fixture(root)
            (root/"observations.json").write_text(json.dumps([{"id":r["id"],"sha256":r["sha256"],"tags":"<script>bad</script>","review":"reviewed"}]))
            lib.render(root)
            page=(root/"index.html").read_text()
            self.assertIn("A &amp; B",page)
            self.assertIn("&lt;script&gt;bad&lt;/script&gt;",page)
            self.assertIn('data-review="reviewed"',page)
            self.assertIn('id="viewer"',page)

if __name__=="__main__":
    unittest.main()
