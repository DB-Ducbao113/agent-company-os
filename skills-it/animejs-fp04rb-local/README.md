# Xưởng F1 với FP-04 RB

Trang tại cổng `4192` là một xưởng 3D riêng cho FP‑04 RB. Sáu cảnh cuộn dùng model gốc 47 chi tiết của Peter Kiss và dữ liệu tách lắp từ Engineering của Podium Effet de Sol. Chọn **Soi linh kiện** để xem cận từng bộ phận, kéo hoặc dùng phím mũi tên để xoay, rồi bấm **Về cả cụm**. Bản vẽ tô màu theo nhóm kỹ thuật và có nút chuyển sang vật liệu gốc.

```powershell
node f1/build.mjs
python -B f1/serve.py
```

Mô hình và logo được phục vụ trực tiếp từ thư mục dự án Podium trên máy này. Bản dựng chỉ nghe trên loopback. Truyền đường dẫn dự án Podium vào lệnh build và tùy chọn `--podium` của lệnh serve nếu lưu dự án ở nơi khác.

Chọn **Cụm phanh carbon · Bản dựng** hoặc **Cụm V6 hybrid · Bản dựng** trong **Soi linh kiện** để mở các mô hình nghiên cứu. Nút **Tách linh kiện** mở cụm theo các phần hình học riêng. [Góc ảnh và nguồn đã thu](f1/references/README.md).

### FP-04 RB từ file Blender gốc

Trong **Nguyên xe**, máy tính tự tải GLB chi tiết cao. Trên màn hình hẹp, chọn một góc cận để tải bản đó. Trình xem dùng vật liệu Engineering cho các tên vật liệu tương ứng và chiếu vân carbon theo bề mặt ở những chỗ file gốc dùng vật liệu thủ tục. Các cảnh cuộn và nút **Tách toàn bộ** dùng bản có 47 cụm điều khiển.

Để tái tạo GLB, chạy từ thư mục `f1` với file Blender [FP-04 RB của Peter Kiss](https://peterkissdesign.com/3D_models_pg1) đã lưu trong kho cục bộ của Podium và [gltfpack 0.25](https://github.com/zeux/meshoptimizer/releases/tag/v0.25).

```powershell
$source = 'E:/Formula 1/Podium-Effet-De-Sol/.local-assets/model-replacement'
$blender = "$source/tool-download/unpacked/blender-5.3.0-windows-x64/blender.exe"
& $blender --background --disable-autoexec "$source/source/fp04rb_new_rig.blend" `
  --python-exit-code 3 --python export-detail.py -- `
  --prepare-script "$source/qa/diagnostic/blender_prepare-with-merge.py" `
  --output .generated/fp04rb-source.raw.glb --report .generated/fp04rb-source.json
gltfpack -i .generated/fp04rb-source.raw.glb -o .generated/fp04rb-detail.packed.glb `
  -cc -kn -km -kv -vp 18 -vt 16 -vn 12 -tw -tq 10 -tj 2 -r .generated/fp04rb-pack.json
Move-Item -LiteralPath .generated/fp04rb-detail.packed.glb -Destination .generated/fp04rb-detail.glb -Force
```

`.generated/fp04rb-detail.glb` được phục vụ trên loopback. Đường dẫn `?model=standard#nguyen-xe` dùng bản Engineering để so sánh cùng góc cận.

## Bản tham chiếu Anime.js với FP-04 RB

Bản xem thử giới thiệu FP‑04 RB của Peter Kiss, dùng model từ Podium Effet de Sol và chuyển động theo cuộn của `../animejs-site-local`. Mở đầu tập trung vào xe và tên FP‑04 RB. Cảnh editor dùng đường nét kỹ thuật và chú thích các chi tiết trên xe.

## Chạy trên máy này

```powershell
node build-model.mjs
python -B preview.py --port 4193
```

Mở `http://127.0.0.1:4193/`. Khi dự án F1 nằm ở vị trí khác, truyền đường dẫn gốc của dự án vào `node build-model.mjs`. Script dùng Three.js, Meshoptimizer và Sharp đã cài trong dự án đó.

`build-model.mjs` xuất 47 chi tiết sang GLB với UV của model nguồn và texture màu gốc được đóng chung trong ảnh 4096 × 4096. Shader của cảnh mở đầu dùng texture để thể hiện màu sơn, logo và vân bề mặt. Khi chuyển vào editor, xe dùng đường nét kỹ thuật. `model-bindings.js` gắn các cụm xe vào timeline và nối đường chú thích với đúng chi tiết.
