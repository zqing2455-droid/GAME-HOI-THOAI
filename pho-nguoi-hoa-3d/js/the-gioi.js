/* ============================================================
   THE-GIOI.JS — thế giới 3D bằng Three.js (phố, tiệm, nhân vật, camera, nhãn)
   ------------------------------------------------------------
   - Phố: mặt đường kẻ ô, hai dãy cửa hiệu có biển chữ Hán, đèn lồng, cây, ghế,
     cổng 唐人街, tháp, nhà cao tầng phía xa, người đi đường.
   - Tiệm (bánh bao, mì): phòng riêng, quầy, xửng/nồi, bảng giá, bàn ghế.
   - Nhân vật: đầu to, thân trụ, chân tay đung đưa khi đi, bóng tròn dưới chân.
   - Điều khiển: WASD / phím mũi tên, bấm chuột (chạm) xuống đất để đi,
     nút "Bắt đầu" tự dẫn đường tới NPC, E (hoặc chạm nhãn) để nói chuyện.
   - Nhãn HTML (E · Nói chuyện với…, Tiệm bánh bao, Ra phố) chiếu từ toạ độ 3D.
   Chỉ đọc TroChoi.T và gọi TroChoi.datNoi / datGanNpc / daToiNoi / noiChuyen.
   ============================================================ */
window.TheGioi = (function () {
  const D = window.DU_LIEU, TC = window.TroChoi, T = TC.T;
  const $ = s => document.querySelector(s);

  let renderer, camera, canh, canhPho, canhTiem = {}, tiemHienTai = null;
  let nguoiChoi, cacNpc = {}, nguoiDiDuong = [], dongHo, raycaster = new THREE.Raycaster(), chuot = new THREE.Vector2();
  let hopNhan, nhanE, nhanNoi, nhanRaPho, nhanVao;
  let diem = []; // lộ trình tự đi
  let phim = {};
  let dangDiTuDong = false, dichDi = null; // dichDi: điểm đang đi tới bằng chuột
  const TOC_DO = 4.2, TOC_DO_TU_DONG = 5.2;
  const GIOI_HAN = { xMin: -8.3, xMax: 8.3, zMin: -36, zMax: 26 };
  const CHIEU_CAO = 2.75;
  const nhanGan = {}; // nhãn "E · Chào …" cho người đi đường
  let dangChuyenCanh = false;

  /* ---------- vật liệu, hình cơ bản ---------- */
  const VL = {};
  function vl(mau, them) { const k = mau + "|" + JSON.stringify(them || {}); if (!VL[k]) VL[k] = new THREE.MeshStandardMaterial(Object.assign({ color: mau, roughness: .85, metalness: 0 }, them || {})); return VL[k]; }
  function hop(w, h, d, mau, x, y, z, them) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), vl(mau, them)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }
  function tru(r1, r2, h, mau, x, y, z, seg) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg || 18), vl(mau)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }
  function cau(r, mau, x, y, z, seg) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg || 20, seg || 16), vl(mau)); m.position.set(x, y, z); m.castShadow = true; return m; }

  /* canvas → texture chữ (biển hiệu) */
  function texChu(chu, opt) {
    opt = Object.assign({ w: 512, h: 128, nen: "#8E1C16", mau: "#F6D9A0", co: 76, font: "'Songti SC','Noto Serif SC','SimSun',serif", vien: null }, opt || {});
    const c = document.createElement("canvas"); c.width = opt.w; c.height = opt.h;
    const g = c.getContext("2d");
    g.fillStyle = opt.nen; g.fillRect(0, 0, opt.w, opt.h);
    if (opt.vien) { g.strokeStyle = opt.vien; g.lineWidth = 8; g.strokeRect(6, 6, opt.w - 12, opt.h - 12); }
    g.fillStyle = opt.mau; g.font = `bold ${opt.co}px ${opt.font}`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(chu, opt.w / 2, opt.h / 2 + 4);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  function bien(chu, w, h, x, y, z, quayY, opt) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: texChu(chu, opt), roughness: .7 }));
    m.position.set(x, y, z); m.rotation.y = quayY || 0; return m;
  }
  function texO(mauNen, mauKe, kich, buoc) {
    const c = document.createElement("canvas"); c.width = c.height = kich; const g = c.getContext("2d");
    g.fillStyle = mauNen; g.fillRect(0, 0, kich, kich); g.strokeStyle = mauKe; g.lineWidth = 3;
    for (let i = 0; i <= kich; i += buoc) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, kich); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(kich, i); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  function texCaro(m1, m2) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
    g.fillStyle = m1; g.fillRect(0, 0, 128, 128); g.fillStyle = m2; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; return t;
  }
  function texGach(nen, ke) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d");
    g.fillStyle = nen; g.fillRect(0, 0, 256, 128); g.strokeStyle = ke; g.lineWidth = 4;
    for (let y = 0; y <= 128; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    for (let r = 0; r < 4; r++) for (let x = (r % 2) * 32; x <= 256; x += 64) { g.beginPath(); g.moveTo(x, r * 32); g.lineTo(x, r * 32 + 32); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  function texSoc(m1, m2) {
    const c = document.createElement("canvas"); c.width = 128; c.height = 32; const g = c.getContext("2d");
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? m2 : m1; g.fillRect(i * 16, 0, 16, 32); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }

  /* ---------- nhân vật ---------- */
  function taoNhanVat(cfg) {
    cfg = Object.assign({ ao: 0x2f8f9d, toc: 0x2a1a14, quan: 0x2f3b5c, da: 0xf5cba7 }, cfg || {});
    const g = new THREE.Group();
    const chanT = tru(.15, .13, .6, cfg.quan, -.19, .3, 0), chanP = tru(.15, .13, .6, cfg.quan, .19, .3, 0);
    [chanT, chanP].forEach(c => { c.geometry.translate(0, -.3, 0); c.position.y = .62; });
    const giayT = hop(.3, .14, .4, 0xf2f2f2, -.19, .07, .05), giayP = hop(.3, .14, .4, 0xf2f2f2, .19, .07, .05);
    const than = tru(.46, .52, 1.05, cfg.ao, 0, 1.12, 0, 24);
    const tayT = tru(.11, .1, .75, cfg.ao, -.58, 1.12, 0), tayP = tru(.11, .1, .75, cfg.ao, .58, 1.12, 0);
    [tayT, tayP].forEach(t => { t.geometry.translate(0, -.3, 0); t.position.y = 1.5; });
    const banTayT = cau(.11, cfg.da, -.58, .72, 0, 10), banTayP = cau(.11, cfg.da, .58, .72, 0, 10);
    const dau = cau(.62, cfg.da, 0, 2.1, 0, 28);
    const toc = new THREE.Mesh(new THREE.SphereGeometry(.66, 28, 18, 0, Math.PI * 2, 0, Math.PI * .5), vl(cfg.toc));
    toc.position.set(0, 2.14, -.02); toc.castShadow = true;
    const maiToc = hop(1.1, .22, .5, cfg.toc, 0, 2.4, .35);
    const matT = cau(.06, 0x1a1a1a, -.2, 2.12, .57, 8), matP = cau(.06, 0x1a1a1a, .2, 2.12, .57, 8);
    const maT = cau(.08, 0xf2a3a3, -.34, 1.98, .5, 8), maP = cau(.08, 0xf2a3a3, .34, 1.98, .5, 8);
    const bong = new THREE.Mesh(new THREE.CircleGeometry(.6, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .22 }));
    bong.rotation.x = -Math.PI / 2; bong.position.y = .012;
    g.add(chanT, chanP, giayT, giayP, than, tayT, tayP, banTayT, banTayP, dau, toc, maiToc, matT, matP, maT, maP, bong);
    if (cfg.toc_bui) g.add(cau(.26, cfg.toc, 0, 2.72, -.25, 14));
    if (cfg.toc_dai) g.add(hop(.9, .9, .35, cfg.toc, 0, 1.75, -.45));
    if (cfg.mu) { g.add(tru(.5, .5, .5, cfg.mu, 0, 2.85, 0)); g.add(tru(.56, .56, .08, cfg.mu, 0, 2.62, 0)); }
    if (cfg.kinh) { g.add(hop(.28, .16, .04, 0x3a2a24, -.2, 2.12, .62, { metalness: .3 })); g.add(hop(.28, .16, .04, 0x3a2a24, .2, 2.12, .62, { metalness: .3 })); }
    if (cfg.tap_de) g.add(hop(.8, .9, .1, 0xfff2d8, 0, 1.0, .5));
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    const nv = { g, chanT, chanP, tayT, tayP, than, dau, pha: Math.random() * 6, toc_do: 0 };
    nv.buoc = (dt, dangDi) => {
      if (dangDi) { nv.pha += dt * 11; const s = Math.sin(nv.pha); chanT.rotation.x = s * .7; chanP.rotation.x = -s * .7; tayT.rotation.x = -s * .6; tayP.rotation.x = s * .6; g.position.y = Math.abs(Math.sin(nv.pha)) * .06; }
      else { chanT.rotation.x *= .8; chanP.rotation.x *= .8; tayT.rotation.x *= .8; tayP.rotation.x *= .8; g.position.y *= .8; }
    };
    return nv;
  }

  /* ---------- dựng phố ---------- */
  function taoNha(cfg, scene) {
    // cfg: {bien, ben, z, w, cao, mau, mai, kieu, cong}
    const w = cfg.w || 8, cao = (cfg.cao || 2) * 2.4 + .4, sau = 7;
    const x = cfg.ben * (9 + sau / 2), mau = cfg.mau || 0xd8cdb8;
    const than = hop(sau, cao, w, mau, x, cao / 2, cfg.z);
    scene.add(than);
    const mat = cfg.ben * 9 - cfg.ben * .01; // mặt tiền
    const quay = cfg.ben === -1 ? Math.PI / 2 : -Math.PI / 2;
    // gờ mái
    scene.add(hop(sau + .6, .35, w + .6, cfg.mai || 0x4a3a30, x, cao + .15, cfg.z));
    if (cfg.cong) { // mái cong kiểu Hoa: lớp ngói xanh/đỏ thu dần
      for (let i = 0; i < 3; i++) scene.add(hop(sau + .9 - i * .35, .22, w + .9 - i * .5, i === 2 ? 0x2f6b52 : (cfg.mai || 0x8e1c16), x, cao + .5 + i * .22, cfg.z));
      scene.add(hop(sau * .6, .9, w * .5, cfg.mai || 0x8e1c16, x, cao + 1.5, cfg.z));
    }
    // cửa
    const cuaX = cfg.ben * 9 - cfg.ben * .2;
    scene.add(hop(.4, 2.7, 1.9, 0x2b2420, cuaX, 1.35, cfg.z));
    scene.add(hop(.5, .15, 2.3, 0x6b4a2a, cuaX, 2.8, cfg.z));
    // cửa sổ sáng
    const soCua = Math.max(1, Math.floor(w / 3));
    for (let t = 0; t < (cfg.cao || 2); t++) for (let i = 0; i < soCua; i++) {
      const cz = cfg.z - w / 2 + (i + .5) * (w / soCua);
      if (t === 0 && Math.abs(cz - cfg.z) < 1.6) continue;
      scene.add(hop(.12, 1.5, 1.6, 0xcfe7f3, mat - cfg.ben * .05, 1.6 + t * 2.4, cz, { emissive: 0x7aa7bf, emissiveIntensity: .15, roughness: .3 }));
    }
    if (cfg.kieu === "sach") { // tủ sách màu
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) scene.add(hop(.1, .5, .3, [0xe25d4a, 0x3b8bd0, 0x58b368, 0xf0b73b, 0x9b59b6][(i + j) % 5], mat - cfg.ben * .18, .6 + j * .65, cfg.z - 3 + i * .5 + (i > 2 ? 1.2 : 0)));
    }
    // biển hiệu trên mặt tiền + biển treo vuông góc (đọc được từ giữa phố)
    const mauBien = cfg.kieu === "sach" ? "#1f1f1f" : "#8E1C16";
    scene.add(bien(cfg.bien, Math.min(w - 1, 6), 1.3, mat - cfg.ben * .06, 3.3, cfg.z, quay, { nen: mauBien, mau: "#F6D9A0", vien: "#F6D9A0" }));
    if (cfg.bien !== "楼") {
      const doc = cfg.bien.length <= 2 ? cfg.bien.split("").join("\n") : cfg.bien;
      const tx = texChu(cfg.bien, { w: 160 * Math.max(2, cfg.bien.length), h: 160, nen: mauBien, mau: "#F6D9A0", vien: "#F6D9A0", co: 110 });
      const vlT = new THREE.MeshStandardMaterial({ map: tx, roughness: .7, side: THREE.DoubleSide });
      const rong = .55 * Math.max(2, cfg.bien.length);
      const treo = new THREE.Mesh(new THREE.PlaneGeometry(rong, .55), vlT);
      treo.position.set(cfg.ben * (9 - rong / 2 - .15), 3.95, cfg.z + w / 2 - .6); scene.add(treo);
      scene.add(hop(.08, .9, .08, 0x3a3a3a, cfg.ben * (9 - rong - .25), 4.25, cfg.z + w / 2 - .6));
    }
    // mái hiên sọc
    if (cfg.hien) {
      const hien = new THREE.Mesh(new THREE.BoxGeometry(2.2, .12, w - 1), new THREE.MeshStandardMaterial({ map: texSoc(cfg.hien[0], cfg.hien[1]) }));
      hien.position.set(cfg.ben * 8, 2.6, cfg.z); hien.rotation.z = cfg.ben * .25; hien.castShadow = true; scene.add(hien);
    }
    return than;
  }

  function taoDenLong(scene, x, y, z, co) {
    co = co || 1;
    const g = new THREE.Group();
    g.add(cau(.32 * co, 0xd6261a, 0, 0, 0, 14));
    const n = g.children[0]; n.scale.y = .82; n.material = vl(0xd6261a, { emissive: 0xff4a30, emissiveIntensity: .45 });
    g.add(tru(.12 * co, .12 * co, .08, 0xf2c94c, 0, .3 * co, 0, 10)); g.add(tru(.1 * co, .1 * co, .08, 0xf2c94c, 0, -.3 * co, 0, 10));
    g.add(tru(.02, .02, .25 * co, 0xf2c94c, 0, -.44 * co, 0, 6));
    g.position.set(x, y, z); scene.add(g); return g;
  }

  function taoCay(scene, x, z, mauLa) {
    scene.add(hop(1.6, .6, 1.6, 0x55606a, x, .3, z));
    scene.add(hop(1.3, .25, 1.3, 0x7aa05a, x, .66, z));
    scene.add(tru(.12, .18, 2.2, 0x6b4a2a, x, 1.6, z, 8));
    const la = cau(1.1, mauLa || 0xe0a63a, x, 3.2, z, 10); la.scale.set(1, .85, 1); scene.add(la);
    scene.add(cau(.7, mauLa || 0xe0a63a, x + .5, 2.7, z + .4, 8));
  }
  function taoGhe(scene, x, z, quay) {
    const g = new THREE.Group();
    g.add(hop(2, .12, .6, 0xb98a5a, 0, .5, 0)); g.add(hop(2, .5, .1, 0xb98a5a, 0, .85, -.28));
    g.add(hop(.1, .5, .5, 0x3a3a3a, -.9, .25, 0)); g.add(hop(.1, .5, .5, 0x3a3a3a, .9, .25, 0));
    g.position.set(x, 0, z); g.rotation.y = quay || 0; scene.add(g); return g;
  }
  function taoCotDen(scene, x, z) {
    scene.add(tru(.08, .1, 5.2, 0x3a3a3a, x, 2.6, z, 8));
    scene.add(hop(.9, .12, .12, 0x3a3a3a, x, 5.1, z));
    taoDenLong(scene, x, 4.75, z, .8);
  }
  function taoDayDenLong(scene, z) {
    const vat = new THREE.LineBasicMaterial({ color: 0x3a3a3a });
    const duong = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-8.5, 6.8, z), new THREE.Vector3(0, 6.5, z), new THREE.Vector3(8.5, 6.8, z)]);
    scene.add(new THREE.Line(duong, vat));
    for (let i = -3; i <= 3; i++) taoDenLong(scene, i * 2.4, 6.3 - Math.abs(i) * .04, z, .9);   // cao hơn camera (y 5.2) để không che màn hình
  }
  function taoCong(scene, z) {
    [-7.2, 7.2].forEach(x => { scene.add(tru(.42, .5, 6.2, 0xb8463a, x, 3.1, z, 12)); scene.add(hop(1.4, .5, 1.4, 0x6b6b6b, x, .25, z)); });
    scene.add(hop(16.4, .8, 1.2, 0xb8463a, 0, 6.3, z));
    scene.add(hop(17.6, .5, 2.2, 0x2f6b52, 0, 6.95, z));
    scene.add(hop(15, .4, 1.8, 0x2f6b52, 0, 7.6, z));
    scene.add(hop(9, 1.1, 1.0, 0xb8463a, 0, 8.3, z));
    scene.add(hop(10.5, .5, 2.0, 0x2f6b52, 0, 9.05, z));
    scene.add(bien("唐人街", 5.6, 1.2, 0, 7.3, z + .65, 0, { nen: "#2F6B52", mau: "#F6D9A0", vien: "#F6D9A0", co: 86 }));
    scene.add(bien("唐人街", 5.6, 1.2, 0, 7.3, z - .65, Math.PI, { nen: "#2F6B52", mau: "#F6D9A0", vien: "#F6D9A0", co: 86 }));
    scene.add(hop(2.6, 1.0, .6, 0xb8463a, -4.5, 5.0, z)); scene.add(hop(2.6, 1.0, .6, 0xb8463a, 4.5, 5.0, z));
    taoDenLong(scene, -3.2, 5.4, z + .7, 1.1); taoDenLong(scene, 3.2, 5.4, z + .7, 1.1);
  }
  function taoThap(scene, x, z) {
    scene.add(hop(4.2, .6, 4.2, 0x6b6b6b, x, .3, z));
    for (let t = 0; t < 4; t++) {
      const y = .6 + t * 2.3, k = 1 - t * .14;
      scene.add(hop(3 * k, 1.8, 3 * k, 0xd98f3a, x, y + .9, z, { emissive: 0xd98f3a, emissiveIntensity: .25 }));
      scene.add(hop(4.2 * k, .35, 4.2 * k, 0x2f6b52, x, y + 1.95, z));
      scene.add(hop(3.4 * k, .25, 3.4 * k, 0xb8463a, x, y + 2.2, z));
    }
    scene.add(tru(.05, .3, 1.6, 0xf2c94c, x, 10.8, z, 6));
  }
  function taoRobot(scene, x, z) {
    const g = new THREE.Group();
    g.add(tru(.55, .6, 1.3, 0xd6261a, 0, .65, 0, 20));
    g.add(bien("欢迎光临", 1.1, .5, 0, .75, .56, 0, { nen: "#d6261a", mau: "#F6D9A0", co: 100, w: 512, h: 220 }));
    const dau = cau(.55, 0xfafafa, 0, 1.75, 0, 20); g.add(dau);
    g.add(hop(.6, .25, .1, 0x1a1a1a, 0, 1.8, .5)); g.add(cau(.07, 0x6ad1ff, -.15, 1.82, .56, 8)); g.add(cau(.07, 0x6ad1ff, .15, 1.82, .56, 8));
    g.position.set(x, 0, z); g.rotation.y = Math.PI * .25; scene.add(g);
  }
  function taoKiot(scene, dd) {
    const x = dd.ben * 7.9, z = dd.z;
    const g = new THREE.Group();
    g.add(hop(.3, 3.1, 3.4, 0x2f9e7a, dd.ben * 1.2, 1.55, 0));          // vách sau
    g.add(hop(2.6, 3.1, .2, 0x2f9e7a, 0, 1.55, -1.6)); g.add(hop(2.6, 3.1, .2, 0x2f9e7a, 0, 1.55, 1.6)); // hai vách bên
    g.add(hop(2.9, .3, 3.7, 0x1f6b52, 0, 3.2, 0));                       // mái
    for (let i = 0; i < 4; i++) g.add(hop(.12, .5, .3, [0xf2c94c, 0xe88a3a, 0xc7e8b0, 0xf6a7b5][i], dd.ben * 1.0, 2.0, -1.0 + i * .65)); // kệ ly
    const hien = new THREE.Mesh(new THREE.BoxGeometry(1.6, .1, 3.6), new THREE.MeshStandardMaterial({ map: texSoc("#2f9e7a", "#ffffff") }));
    hien.position.set(-dd.ben * 1.9, 2.5, 0); hien.rotation.z = dd.ben * .3; g.add(hien);
    g.add(hop(.3, 1.0, 2.6, 0xf6efe4, -dd.ben * 1.2, .9, 0));
    g.add(hop(.6, .08, 2.8, 0xd9b26a, -dd.ben * 1.2, 1.44, 0));
    g.add(bien(dd.bien, 2.4, .8, -dd.ben * 1.32, 2.0, 0, dd.ben === 1 ? -Math.PI / 2 : Math.PI / 2, { nen: "#1f6b52", mau: "#ffffff", co: 70, w: 640, h: 200 }));
    for (let i = 0; i < 3; i++) g.add(tru(.12, .1, .3, [0xf2c94c, 0xe88a3a, 0xc7e8b0][i], -dd.ben * 1.2, 1.6, -.8 + i * .8, 10));
    g.position.set(x, 0, z); scene.add(g);
  }

  function dungPho() {
    const s = new THREE.Scene();
    s.fog = new THREE.Fog(0xf2b9a6, 38, 95);
    // ánh sáng
    s.add(new THREE.HemisphereLight(0xfff0e0, 0x8a6a7a, .7));
    const nang = new THREE.DirectionalLight(0xffe2c8, .95); nang.position.set(-14, 22, 10); nang.castShadow = true;
    nang.shadow.mapSize.set(2048, 2048); nang.shadow.camera.left = -40; nang.shadow.camera.right = 40; nang.shadow.camera.top = 50; nang.shadow.camera.bottom = -50; nang.shadow.camera.far = 80; nang.shadow.bias = -.0008;
    s.add(nang);
    // mặt đường kẻ ô
    const tO = texO("#a9a3a7", "#8a8389", 256, 64); tO.repeat.set(30, 50);
    const duong = new THREE.Mesh(new THREE.PlaneGeometry(60, 100), new THREE.MeshStandardMaterial({ map: tO, roughness: .95 }));
    duong.rotation.x = -Math.PI / 2; duong.position.set(0, 0, -10); duong.receiveShadow = true; s.add(duong);
    // vệt lát khác màu giữa phố
    const tO2 = texO("#b8b1ad", "#948c8a", 256, 128); tO2.repeat.set(2, 50);
    const giua = new THREE.Mesh(new THREE.PlaneGeometry(4, 100), new THREE.MeshStandardMaterial({ map: tO2, roughness: .95 }));
    giua.rotation.x = -Math.PI / 2; giua.position.set(0, .005, -10); giua.receiveShadow = true; s.add(giua);
    // dãy nhà
    const DAY = [
      { bien: "楼", ben: -1, z: 21, w: 8, cao: 3, mau: 0xe8dcc8 },
      { bien: "书店", ben: -1, z: 11, w: 10, cao: 2, mau: 0x2b2b2b, kieu: "sach", hien: ["#2f9e7a", "#ffffff"] },
      { bien: "包子铺", ben: -1, z: 1, w: 10, cao: 2, mau: 0x6f6f6f, mai: 0x3a3a3a, hien: ["#e25d4a", "#fff6e6"] },
      { bien: "文具", ben: -1, z: -7, w: 6, cao: 3, mau: 0xf0e6d2 },
      { bien: "茶馆", ben: -1, z: -13, w: 6, cao: 2, mau: 0x6b4a2a, mai: 0x2f6b52, cong: true },
      { bien: "药店", ben: -1, z: -19, w: 6, cao: 2, mau: 0xd9d2c2 },
      { bien: "饭店", ben: -1, z: -25, w: 6, cao: 2, mau: 0xb8463a, mai: 0x8e1c16, cong: true },
      { bien: "楼", ben: 1, z: 22, w: 4, cao: 3, mau: 0xcfc6b4 },
      { bien: "超市", ben: 1, z: 16, w: 8, cao: 2, mau: 0xe3d9c6 },
      { bien: "花店", ben: 1, z: 9.5, w: 5, cao: 2, mau: 0xf6dfe3 },
      { bien: "面馆", ben: 1, z: 2, w: 10, cao: 2, mau: 0xc8a06a, mai: 0x8e1c16, hien: ["#8e1c16", "#f6d9a0"] },
      { bien: "电影院", ben: 1, z: -9, w: 12, cao: 3, mau: 0xf0e6d2, mai: 0x8e1c16 },
      { bien: "银行", ben: 1, z: -18, w: 6, cao: 3, mau: 0xd8d2c8 },
      { bien: "灯笼铺", ben: 1, z: -25, w: 8, cao: 2, mau: 0xd9b26a, mai: 0x8e1c16, cong: true }
    ];
    DAY.forEach(n => taoNha(n, s));
    taoKiot(s, D.DIA_DIEM["quan-tra-sua"]);
    // nhà cao tầng phía xa
    for (let i = 0; i < 14; i++) {
      const h = 14 + (i * 7) % 16, x = (i % 2 ? 1 : -1) * (16 + (i * 5) % 14), z = -42 - (i * 9) % 30;
      s.add(hop(7, h, 7, [0xbfc6cf, 0xaab3bd, 0xd0d6dc][i % 3], x, h / 2, z));
    }
    for (let i = 0; i < 6; i++) { const h = 10 + i * 2; s.add(hop(6, h, 6, 0xc4cad2, (i % 2 ? 1 : -1) * (19 + i), h / 2, 30 - i * 4)); }
    // cổng, tháp
    taoCong(s, -33); taoThap(s, 3.5, -40);
    // đèn lồng giăng ngang
    [18, 10, 2, -6, -14, -22].forEach(z => taoDayDenLong(s, z));
    [[-8.5, 14], [8.5, 6], [-8.5, -2], [8.5, -10], [-8.5, -18], [8.5, -26]].forEach(([x, z]) => taoCotDen(s, x, z));
    // cây, ghế, robot
    taoCay(s, -7.4, 13, 0xe0a63a); taoCay(s, 7.4, -4, 0x6fae4a); taoCay(s, -7.4, -16, 0xe0a63a); taoCay(s, 7.4, -20, 0xd9833a); taoCay(s, 7.4, 20, 0x6fae4a);
    taoGhe(s, 6.9, 7, -Math.PI / 2); taoGhe(s, -6.9, -9, Math.PI / 2); taoGhe(s, 6.9, -14, -Math.PI / 2);
    taoRobot(s, -6.6, 4.8);
    // thùng rác, bồn hoa
    s.add(hop(.6, .9, .6, 0x4a5a6a, -6.5, .45, 8.5)); s.add(hop(.6, .9, .6, 0x4a5a6a, 6.5, .45, -8.5));
    [[-6.8, 18], [6.8, 11.5], [-6.8, -22]].forEach(([x, z]) => { s.add(hop(1.6, .5, 1.6, 0x55606a, x, .25, z)); for (let i = 0; i < 4; i++) s.add(cau(.18, [0xe25d7a, 0xf2c94c, 0xe25d7a, 0xf6a7b5][i], x - .4 + (i % 2) * .8, .68, z - .4 + Math.floor(i / 2) * .8, 8)); });
    // NPC nhiệm vụ ngoài phố
    const vtCong = D.DIA_DIEM["cong"].vi_tri, vtGhe = D.DIA_DIEM["ghe-da"].vi_tri, kiot = D.DIA_DIEM["quan-tra-sua"];
    datNpcVaoCanh(s, "wang-ayi", vtCong[0], vtCong[1], 0);
    datNpcVaoCanh(s, "a-lin", vtGhe[0], vtGhe[1], -Math.PI / 2);
    datNpcVaoCanh(s, "xiao-qing", kiot.ben * 8.0, kiot.z, kiot.ben === 1 ? -Math.PI / 2 : Math.PI / 2);
    // người đi đường
    nguoiDiDuong = [
      { nv: taoNhanVat(D.NPC["xiao-wang"]), id: "xiao-wang", x: -6.2, z: 10, tu: -20, den: 20, huong: -1, tocdo: 1.6 },
      { nv: taoNhanVat(D.NPC["lao-zhang"]), id: "lao-zhang", x: 5.8, z: -12, tu: -28, den: 12, huong: 1, tocdo: 1.2 },
      { nv: taoNhanVat({ ao: 0xf2c94c, toc: 0x1a1a1a }), id: null, x: -3, z: -20, tu: -30, den: 18, huong: 1, tocdo: 1.9 },
      { nv: taoNhanVat({ ao: 0xff8a5b, toc: 0x5a3a2a, toc_dai: true }), id: null, x: 2.5, z: 18, tu: -26, den: 22, huong: -1, tocdo: 1.5 }
    ];
    nguoiDiDuong.forEach(p => { p.nv.g.position.set(p.x, 0, p.z); s.add(p.nv.g); });
    return s;
  }

  function datNpcVaoCanh(scene, id, x, z, quay) {
    const nv = taoNhanVat(D.NPC[id]); nv.g.position.set(x, 0, z); nv.g.rotation.y = quay || 0;
    nv.id = id; scene.add(nv.g); cacNpc[id] = nv; return nv;
  }

  /* ---------- dựng tiệm (phòng trong) ---------- */
  function dungTiem(ddId) {
    const dd = D.DIA_DIEM[ddId];
    const s = new THREE.Scene();
    s.background = new THREE.Color(0x3a2a24);
    s.add(new THREE.HemisphereLight(0xfff4e0, 0x6a5040, 1.0));
    const den = new THREE.DirectionalLight(0xfff0d8, .9); den.position.set(4, 9, 6); den.castShadow = true;
    den.shadow.mapSize.set(1024, 1024); den.shadow.camera.left = -12; den.shadow.camera.right = 12; den.shadow.camera.top = 12; den.shadow.camera.bottom = -12; den.shadow.bias = -.0006; s.add(den);
    const W = 18, S = 13, H = 5.2;
    const banhBao = dd.noi_that === "banh-bao";
    // sàn
    const tSan = banhBao ? texCaro("#f3e3c2", "#c8502e") : texO("#d9b27a", "#b08a52", 256, 64);
    tSan.repeat.set(banhBao ? 9 : 6, banhBao ? 6.5 : 4);
    const san = new THREE.Mesh(new THREE.PlaneGeometry(W, S), new THREE.MeshStandardMaterial({ map: tSan, roughness: .9 }));
    san.rotation.x = -Math.PI / 2; san.receiveShadow = true; s.add(san);
    // tường gạch (3 mặt + tường sau có cửa hướng camera là mặt phẳng nhìn một chiều)
    const tGach = banhBao ? texGach("#c86b4f", "#9c4a33") : texGach("#efe4d0", "#d9c7a8");
    const vlTuong = new THREE.MeshStandardMaterial({ map: tGach, roughness: .95 });
    const mkTuong = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), vlTuong.clone()); m.material.map = tGach.clone(); m.material.map.repeat.set(w / 4, h / 2); m.material.map.needsUpdate = true; m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; return m; };
    s.add(mkTuong(W, H, 0, H / 2, -S / 2, 0));
    s.add(mkTuong(S, H, -W / 2, H / 2, 0, Math.PI / 2));
    s.add(mkTuong(S, H, W / 2, H / 2, 0, -Math.PI / 2));
    s.add(mkTuong(W, H, 0, H / 2, S / 2, Math.PI)); // tường có cửa, nhìn từ trong
    // ốp chân tường kem
    [[0, -S / 2 + .02, 0], [-W / 2 + .02, 0, Math.PI / 2], [W / 2 - .02, 0, -Math.PI / 2]].forEach(([x, z, ry]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(ry ? S : W, 1.3), vl(0xf6efe4)); m.position.set(x, .65, z); m.rotation.y = ry; s.add(m); });
    // trần + dầm gỗ
    const tran = new THREE.Mesh(new THREE.PlaneGeometry(W, S), vl(0xf3e8d2)); tran.rotation.x = Math.PI / 2; tran.position.y = H; s.add(tran);
    for (let i = -4; i <= 4; i++) s.add(hop(.35, .35, S, 0xb57a3e, i * 2, H - .17, 0));
    // đèn treo
    [-3.5, 0, 3.5].forEach(x => { s.add(tru(.02, .02, 1.6, 0x3a3a3a, x, H - .8, -1, 6)); s.add(tru(.15, .65, .6, 0xe99a3a, x, H - 1.9, -1, 16)); const b = new THREE.PointLight(0xffd9a0, .6, 9); b.position.set(x, H - 2.2, -1); s.add(b); });
    // cửa ra (khung sáng ở tường sau)
    { const khung = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.2), vl(0x2b2420)); khung.position.set(0, 1.6, S / 2 - .04); khung.rotation.y = Math.PI; s.add(khung);
      const sang = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.8), new THREE.MeshStandardMaterial({ color: 0xcfe7f3, emissive: 0xcfe7f3, emissiveIntensity: .5 })); sang.position.set(0, 1.55, S / 2 - .07); sang.rotation.y = Math.PI; s.add(sang); }
    // quầy
    const quay = new THREE.Mesh(new THREE.BoxGeometry(7, 1.25, 1.5), new THREE.MeshStandardMaterial({ map: (() => { const t = texO("#e9b86b", "#d8a452", 256, 32); t.repeat.set(8, 2); return t; })(), roughness: .8 }));
    quay.position.set(0, .62, -2.4); quay.castShadow = true; quay.receiveShadow = true; s.add(quay);
    s.add(hop(7.3, .1, 1.7, 0xf3e3c2, 0, 1.3, -2.4));
    // kệ sau quầy
    s.add(hop(8, 1.1, 1.2, 0x7a8390, 0, .55, -5.4));
    if (banhBao) {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 2 + (i % 2); j++) { s.add(tru(.5, .5, .28, 0xd9b26a, -3 + i * 1.2, 1.25 + j * .3, -5.4, 16)); s.add(tru(.52, .52, .05, 0xb08a52, -3 + i * 1.2, 1.4 + j * .3, -5.4, 16)); }
      [-2.2, 2.2].forEach(x => { s.add(tru(.45, .45, .25, 0xd9b26a, x, 1.47, -2.4, 16)); for (let k = 0; k < 3; k++) s.add(cau(.17, 0xfff8ec, x - .2 + k * .2, 1.72, -2.4 + (k % 2) * .2, 10)); });
      s.add(tru(.5, .5, .5, 0xd9b26a, 0, 1.6, -5.4 + 2.2, 16));
      // khói
      for (let i = 0; i < 4; i++) { const k = cau(.18 + i * .05, 0xffffff, -1 + i * .6, 2.2 + i * .25, -5.3, 8); k.material = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .35 }); s.add(k); }
    } else {
      for (let i = 0; i < 3; i++) { s.add(tru(.55, .5, .7, 0x8a8f96, -2.4 + i * 2.4, 1.45, -5.4, 16, { metalness: .5 })); s.add(tru(.6, .6, .06, 0x5a5f66, -2.4 + i * 2.4, 1.82, -5.4, 16)); }
      [-2.4, 2.4].forEach(x => { s.add(tru(.35, .3, .3, 0xfff8ec, x, 1.5, -2.4, 14)); s.add(tru(.3, .3, .1, 0xf2c94c, x, 1.68, -2.4, 14)); });
      s.add(hop(.5, .5, .5, 0xd9b26a, 0, 1.6, -2.4));
    }
    // bảng giá chữ Hán trên tường sau
    const bg = dd.bang_gia || [];
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 400; const g = cv.getContext("2d");
    g.fillStyle = "#5B2E1E"; g.fillRect(0, 0, 512, 400); g.strokeStyle = "#F6D9A0"; g.lineWidth = 6; g.strokeRect(10, 10, 492, 380);
    g.fillStyle = "#fff"; g.font = "bold 54px 'Songti SC','Noto Serif SC',serif"; g.textAlign = "center"; g.fillText(dd.bien, 256, 80);
    g.font = "40px 'Songti SC','Noto Serif SC',serif"; g.fillStyle = "#F6D9A0"; g.textAlign = "left";
    bg.forEach((d, i) => { const [ten, gia] = d.split(" "); g.fillText(ten, 60, 150 + i * 60); g.textAlign = "right"; g.fillText(gia, 452, 150 + i * 60); g.textAlign = "left"; });
    const bang = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.5), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(cv) })); bang.position.set(0, 3.6, -S / 2 + .05); s.add(bang);
    // tủ lạnh, tranh, đồng hồ, giá hàng
    s.add(hop(1.4, 2.6, 1.2, 0xe6e9ec, -7.6, 1.3, -4.2, { metalness: .2 })); s.add(hop(1.3, .9, .05, 0x6aa7d0, -7.6, 2.0, -3.58));
    s.add(hop(1.6, 1.0, .08, 0x8a6a4a, -5.5, 3.6, -S / 2 + .06)); s.add(hop(1.4, .8, .02, 0xe8ded0, -5.5, 3.6, -S / 2 + .11));
    s.add(tru(.4, .4, .1, 0xfafafa, 6.5, 3.8, -S / 2 + .08, 20)); s.add(tru(.42, .42, .06, 0x2b2420, 6.5, 3.8, -S / 2 + .04, 20));
    s.add(hop(1.6, 3.2, 1.0, 0x8a5a3a, 7.6, 1.6, -3.8)); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s.add(hop(.35, .45, .5, [0xe25d4a, 0x3b8bd0, 0x58b368, 0xf0b73b][(i + j) % 4], 7.1 + i * .4, .9 + j * .9, -3.8));
    // bàn ghế
    [[5.5, 2.5], [-5.5, 2.5]].forEach(([x, z]) => {
      s.add(hop(2.6, .12, 1.3, 0xd9b26a, x, 1.0, z)); s.add(tru(.08, .08, 1, 0x8a5a3a, x - 1.1, .5, z - .5, 8)); s.add(tru(.08, .08, 1, 0x8a5a3a, x + 1.1, .5, z + .5, 8)); s.add(tru(.08, .08, 1, 0x8a5a3a, x - 1.1, .5, z + .5, 8)); s.add(tru(.08, .08, 1, 0x8a5a3a, x + 1.1, .5, z - .5, 8));
      [[-.9, 1.2], [.9, 1.2], [-.9, -1.2], [.9, -1.2]].forEach(([dx, dz]) => { s.add(tru(.32, .32, .1, 0xd9b26a, x + dx, .62, z + dz, 12)); s.add(tru(.05, .05, .6, 0x8a5a3a, x + dx, .3, z + dz, 6)); });
      s.add(tru(.08, .08, .4, 0xd6261a, x + .4, 1.26, z, 8)); s.add(tru(.08, .08, .4, 0x2f3b5c, x + .6, 1.26, z + .2, 8));
    });
    // quầy bar bên trái + ghế cao
    s.add(hop(.5, .1, 7, 0xd9b26a, -8.3, 1.6, 1)); [-1.5, .5, 2.5].forEach(z => { s.add(tru(.3, .3, .08, 0xd9b26a, -7.4, 1.25, z, 12)); s.add(tru(.05, .05, 1.2, 0x3a3a3a, -7.4, .6, z, 6)); });
    // cửa sổ bên phải nhìn ra phố
    s.add(hop(.12, 2.4, 5, 0xcfe7f3, W / 2 - .1, 3.0, 1.5, { emissive: 0xa8d0e8, emissiveIntensity: .35 })); s.add(hop(.2, 2.6, .12, 0x5a3a2a, W / 2 - .08, 3.0, 1.5)); s.add(hop(.2, .12, 5.2, 0x5a3a2a, W / 2 - .08, 3.0, 1.5));
    // NPC chủ tiệm sau quầy
    const nv = D.NHIEM_VU.find(n => n.dia_diem === ddId);
    const npc = taoNhanVat(D.NPC[nv.npc]); npc.g.position.set(0, 0, -3.9); npc.id = nv.npc; s.add(npc.g); cacNpc[nv.npc] = npc;
    return s;
  }

  /* ---------- nhãn HTML ---------- */
  function taoNhan() {
    hopNhan = $("#nhan-3d");
    nhanE = document.createElement("button"); nhanE.className = "nhan nhan-e"; nhanE.type = "button"; hopNhan.appendChild(nhanE);
    nhanNoi = document.createElement("div"); nhanNoi.className = "nhan nhan-noi"; hopNhan.appendChild(nhanNoi);
    nhanRaPho = document.createElement("button"); nhanRaPho.className = "nhan nhan-ra-pho"; nhanRaPho.type = "button"; nhanRaPho.textContent = "Ra phố"; hopNhan.appendChild(nhanRaPho);
    nhanVao = document.createElement("button"); nhanVao.className = "nhan nhan-vao"; nhanVao.type = "button"; hopNhan.appendChild(nhanVao);
    nhanE.addEventListener("click", () => TC.noiChuyen(nhanE.dataset.npc));
    nhanRaPho.addEventListener("click", () => raPho());
    nhanVao.addEventListener("click", () => { const id = nhanVao.dataset.tiem; if (id) vaoTiem(id); });
    [nhanE, nhanNoi, nhanRaPho, nhanVao].forEach(n => n.hidden = true);
  }
  const _v = new THREE.Vector3();
  function chieu(el, x, y, z, hien) {
    if (!hien) { el.hidden = true; return; }
    _v.set(x, y, z).project(camera);
    if (_v.z > 1) { el.hidden = true; return; }
    el.hidden = false;
    el.style.left = ((_v.x + 1) / 2 * renderer.domElement.clientWidth) + "px";
    el.style.top = ((1 - _v.y) / 2 * renderer.domElement.clientHeight) + "px";
  }

  /* ---------- đi lại ---------- */
  function viTriDung(ddId) {
    // điểm người chơi đứng để nói chuyện
    const dd = D.DIA_DIEM[ddId];
    if (dd.kieu === "ngoai") { const [x, z] = dd.vi_tri; return ddId === "cong" ? { x, z: z + 2.6 } : { x: x - 2.0, z }; }
    if (dd.kieu === "ki-ot") return { x: dd.ben * 5.9, z: dd.z };
    return { x: 0, z: -1.1 }; // trong tiệm
  }
  function cuaTiem(ddId) { const dd = D.DIA_DIEM[ddId]; return { x: dd.ben * 7.9, z: dd.z }; }   // trong giới hạn x ±8.3

  function laPLoTrinh(dich) {
    // từ vị trí người chơi tới (x,z): đi ra làn giữa, chạy dọc, rồi rẽ vào
    const p = nguoiChoi.g.position, lan = Math.abs(dich.x) > 5 ? Math.sign(dich.x) * 5.2 : dich.x;
    const ds = [];
    if (Math.abs(p.x - lan) > .3) ds.push({ x: lan, z: p.z });
    ds.push({ x: lan, z: dich.z });
    if (Math.abs(lan - dich.x) > .3) ds.push({ x: dich.x, z: dich.z });
    return ds;
  }

  function batDauTuDi() {
    const nv = TC.nhiemVuTheoId(T.nhiemVuChon); if (!nv) return;
    const dd = D.DIA_DIEM[nv.dia_diem];
    if (tiemHienTai && tiemHienTai !== nv.dia_diem) { raPho(batDauTuDi); return; }   // ra phố xong mới tính lộ trình
    if (tiemHienTai === nv.dia_diem) { diem = [viTriDung(nv.dia_diem)]; }
    else if (dd.kieu === "tiem") { diem = laPLoTrinh(cuaTiem(nv.dia_diem)); diem.vaoTiem = nv.dia_diem; }
    else diem = laPLoTrinh(viTriDung(nv.dia_diem));
    diem.xong = nv.dia_diem;
    dangDiTuDong = true; dichDi = null;
  }
  function dungTuDi() { dangDiTuDong = false; diem = []; }

  function vaoTiem(ddId) {
    if (dangChuyenCanh) return;
    dangChuyenCanh = true;
    $("#man-mo").classList.add("hien");
    setTimeout(() => {
      if (!canhTiem[ddId]) canhTiem[ddId] = dungTiem(ddId);
      canhPho.remove(nguoiChoi.g); canh = canhTiem[ddId]; canh.add(nguoiChoi.g);
      nguoiChoi.g.position.set(0, 0, 5.2); nguoiChoi.g.rotation.y = Math.PI;
      tiemHienTai = ddId; TC.datNoi(ddId);
      document.body.classList.add("trong-tiem");
      if (dangDiTuDong) { diem = [viTriDung(ddId)]; diem.xong = ddId; }
      else { diem = [viTriDung(ddId)]; }
      camera.position.set(0, 4.6, 11.5);
      setTimeout(() => { $("#man-mo").classList.remove("hien"); dangChuyenCanh = false; }, 120);
    }, 260);
  }
  function raPho(sauDo) {
    if (!tiemHienTai || dangChuyenCanh) return;
    const ddId = tiemHienTai;
    dangChuyenCanh = true;
    $("#man-mo").classList.add("hien");
    setTimeout(() => {
      const cua = cuaTiem(ddId), dd = D.DIA_DIEM[ddId];
      canh.remove(nguoiChoi.g); canh = canhPho; canh.add(nguoiChoi.g);
      nguoiChoi.g.position.set(cua.x - dd.ben * 1.6, 0, cua.z); nguoiChoi.g.rotation.y = dd.ben === 1 ? -Math.PI / 2 : Math.PI / 2;
      tiemHienTai = null; TC.datNoi("pho-chinh"); document.body.classList.remove("trong-tiem");
      diem = []; dichDi = null;
      camera.position.set(nguoiChoi.g.position.x, 5.2, nguoiChoi.g.position.z + 9);
      setTimeout(() => { $("#man-mo").classList.remove("hien"); dangChuyenCanh = false; if (typeof sauDo === "function") sauDo(); }, 120);
    }, 260);
  }

  function capNhatDi(dt) {
    const p = nguoiChoi.g.position;
    let dangDi = false, vx = 0, vz = 0;
    const hoiThoai = TC.dangHoiThoai();
    if (!hoiThoai && !dangChuyenCanh) {
      // phím
      if (phim.w || phim.ArrowUp) vz -= 1; if (phim.s || phim.ArrowDown) vz += 1;
      if (phim.a || phim.ArrowLeft) vx -= 1; if (phim.d || phim.ArrowRight) vx += 1;
      if (vx || vz) { dichDi = null; if (dangDiTuDong) { dungTuDi(); TC.dungDi(); } const l = Math.hypot(vx, vz); vx /= l; vz /= l; }
      else {
        const muc = diem.length ? diem[0] : dichDi;
        if (muc) {
          const dx = muc.x - p.x, dz = muc.z - p.z, d = Math.hypot(dx, dz);
          if (d < .18) {
            if (diem.length) {
              diem.shift();
              if (!diem.length) {
                if (diem.vaoTiem) { const id = diem.vaoTiem; diem = []; vaoTiem(id); return; }
                if (diem.xong) { const dd = D.DIA_DIEM[diem.xong]; const nv = D.NHIEM_VU.find(n => n.dia_diem === diem.xong); const npc = cacNpc[nv.npc]; if (npc) nguoiChoi.g.rotation.y = Math.atan2(npc.g.position.x - p.x, npc.g.position.z - p.z); dangDiTuDong = false; TC.daToiNoi(); }
              }
            } else dichDi = null;
          } else { vx = dx / d; vz = dz / d; }
        }
      }
    }
    if (vx || vz) {
      const v = dangDiTuDong ? TOC_DO_TU_DONG : TOC_DO, x0 = p.x, z0 = p.z;
      p.x += vx * v * dt; p.z += vz * v * dt;
      if (tiemHienTai) { p.x = Math.max(-7.8, Math.min(7.8, p.x)); p.z = Math.max(-1.3, Math.min(5.8, p.z)); }
      else { p.x = Math.max(GIOI_HAN.xMin, Math.min(GIOI_HAN.xMax, p.x)); p.z = Math.max(GIOI_HAN.zMin, Math.min(GIOI_HAN.zMax, p.z)); }
      if (!phim.w && !phim.a && !phim.s && !phim.d && Math.hypot(p.x - x0, p.z - z0) < v * dt * .15) {
        // bị tường/giới hạn chặn mà đích vẫn ở ngoài: coi như đã tới điểm đó
        if (diem.length) diem[0] = { x: p.x, z: p.z }; else dichDi = null;
      }
      const goc = Math.atan2(vx, vz); let d = goc - nguoiChoi.g.rotation.y; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; nguoiChoi.g.rotation.y += d * Math.min(1, dt * 12);
      dangDi = true;
    }
    nguoiChoi.buoc(dt, dangDi);
  }

  function capNhatNpc(dt, t) {
    // NPC đứng: thở nhẹ, quay về người chơi khi gần
    const p = nguoiChoi.g.position;
    let gan = null, ganNhat = 3.6;
    Object.values(cacNpc).forEach(npc => {
      if (npc.g.parent !== canh) return;
      npc.buoc(dt, false); npc.g.position.y = Math.sin(t * 2 + npc.pha) * .015;
      const d = Math.hypot(npc.g.position.x - p.x, npc.g.position.z - p.z);
      if (d < 4.5) { const goc = Math.atan2(p.x - npc.g.position.x, p.z - npc.g.position.z); let dd = goc - npc.g.rotation.y; while (dd > Math.PI) dd -= 2 * Math.PI; while (dd < -Math.PI) dd += 2 * Math.PI; npc.g.rotation.y += dd * Math.min(1, dt * 4); }
      if (d < ganNhat) { ganNhat = d; gan = npc.id; }
    });
    // người đi đường
    if (canh === canhPho) nguoiDiDuong.forEach(nd => {
      nd.z += nd.huong * nd.tocdo * dt;
      if (nd.z < nd.tu) nd.huong = 1; if (nd.z > nd.den) nd.huong = -1;
      nd.nv.g.position.x = nd.x; nd.nv.g.position.z = nd.z; nd.nv.g.rotation.y = nd.huong > 0 ? 0 : Math.PI;
      nd.nv.buoc(dt, true);
      if (nd.id) { const d = Math.hypot(nd.x - p.x, nd.z - p.z); if (d < ganNhat) { ganNhat = d; gan = nd.id; } }
    });
    TC.datGanNpc(gan);
    return gan;
  }

  function viTriNpc(id) {
    const npc = cacNpc[id]; if (npc && npc.g.parent === canh) return npc.g.position;
    const nd = nguoiDiDuong.find(n => n.id === id); return nd ? nd.nv.g.position : null;
  }

  function capNhatNhan(gan) {
    const hoiThoai = TC.dangHoiThoai();
    const p = nguoiChoi.g.position;
    // E · Nói chuyện với …  /  E · Chào …
    if (gan && !hoiThoai && !dangChuyenCanh) {
      const pos = viTriNpc(gan), nv = TC.coHoiThoai(gan), ten = D.NPC[gan].ten;
      nhanE.innerHTML = `<kbd>E</kbd> ${nv ? "Nói chuyện với" : "Chào"} <b>${ten}</b>`; nhanE.dataset.npc = gan;
      chieu(nhanE, pos.x, pos.y + CHIEU_CAO + .55, pos.z, true);
    } else nhanE.hidden = true;
    // trong tiệm: nhãn tên tiệm dưới chân + Ra phố ở cửa
    if (tiemHienTai && !hoiThoai) {
      nhanNoi.textContent = D.DIA_DIEM[tiemHienTai].ten; chieu(nhanNoi, p.x + .3, 0, p.z + 1.1, true);
      chieu(nhanRaPho, 0, 0.1, 5.6, true);
    } else { nhanNoi.hidden = true; nhanRaPho.hidden = true; }
    // ngoài phố: gần cửa tiệm thì hiện "Vào tiệm …"
    if (!tiemHienTai && !hoiThoai) {
      let hien = false;
      for (const id of Object.keys(D.DIA_DIEM)) {
        const dd = D.DIA_DIEM[id]; if (dd.kieu !== "tiem") continue;
        const c = cuaTiem(id); const d = Math.hypot(c.x - p.x, c.z - p.z);
        if (d < 3.4) { nhanVao.innerHTML = `Vào <b>${dd.ten}</b> ›`; nhanVao.dataset.tiem = id; chieu(nhanVao, c.x - dd.ben * .4, 2.9, c.z, true); hien = true; break; }
      }
      if (!hien) nhanVao.hidden = true;
    } else nhanVao.hidden = true;
  }

  function capNhatCamera(dt) {
    const p = nguoiChoi.g.position;
    let mx, my, mz, lx, ly, lz;
    if (tiemHienTai) { mx = p.x * .35; my = 4.6; mz = 11.5; lx = p.x * .3; ly = 1.4; lz = -1.5; }
    else if (TC.dangHoiThoai()) { mx = Math.max(-6, Math.min(6, p.x + 1.2 * -Math.sign(p.x || 1))); my = 3.6; mz = p.z + 6; lx = p.x; ly = 1.8; lz = p.z - 2; }
    else { mx = Math.max(-4.2, Math.min(4.2, p.x * .8)); my = 5.2; mz = p.z + 9; lx = Math.max(-5, Math.min(5, p.x * .9)); ly = 1.4; lz = p.z - 4; }
    const k = Math.min(1, dt * 3.2);
    camera.position.x += (mx - camera.position.x) * k; camera.position.y += (my - camera.position.y) * k; camera.position.z += (mz - camera.position.z) * k;
    if (!camera.muc) camera.muc = new THREE.Vector3(lx, ly, lz);
    camera.muc.x += (lx - camera.muc.x) * k; camera.muc.y += (ly - camera.muc.y) * k; camera.muc.z += (lz - camera.muc.z) * k;
    camera.lookAt(camera.muc);
  }

  /* ---------- sự kiện ---------- */
  function datSuKien() {
    const el = renderer.domElement;
    window.addEventListener("keydown", e => { if (e.target.closest("input,textarea")) return; phim[e.key.length === 1 ? e.key.toLowerCase() : e.key] = true; });
    window.addEventListener("keyup", e => { phim[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; });
    window.addEventListener("blur", () => { phim = {}; });
    let xuong = null;
    el.addEventListener("pointerdown", e => { xuong = { x: e.clientX, y: e.clientY }; });
    el.addEventListener("pointerup", e => {
      if (!xuong || Math.hypot(e.clientX - xuong.x, e.clientY - xuong.y) > 8) return;
      xuong = null;
      if (TC.dangHoiThoai() || dangChuyenCanh) return;
      const r = el.getBoundingClientRect();
      chuot.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(chuot, camera);
      // chạm NPC?
      const dsNpc = Object.values(cacNpc).filter(n => n.g.parent === canh).map(n => n.g);
      const trung = raycaster.intersectObjects(dsNpc, true)[0];
      if (trung) { let g = trung.object; while (g.parent && g.parent !== canh) g = g.parent; const npc = Object.values(cacNpc).find(n => n.g === g); if (npc) { const d = Math.hypot(npc.g.position.x - nguoiChoi.g.position.x, npc.g.position.z - nguoiChoi.g.position.z); if (d < 3.6) { TC.noiChuyen(npc.id); return; } const p = npc.g.position; const dx = nguoiChoi.g.position.x - p.x, dz = nguoiChoi.g.position.z - p.z, l = Math.hypot(dx, dz) || 1; dichDi = { x: p.x + dx / l * 2.2, z: p.z + dz / l * 2.2 }; if (dangDiTuDong) { dungTuDi(); TC.dungDi(); } return; } }
      const dat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), diemDat = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(dat, diemDat)) { dichDi = { x: diemDat.x, z: diemDat.z }; if (dangDiTuDong) { dungTuDi(); TC.dungDi(); } }
    });
    window.addEventListener("resize", coLai);
  }
  function coLai() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  }

  /* ---------- khởi động + vòng lặp ---------- */
  function khoiDong() {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, canvas: $("#canvas-3d") });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    camera = new THREE.PerspectiveCamera(50, 1, .1, 200);
    camera.position.set(0, 5.2, 33);
    canhPho = dungPho(); canh = canhPho;
    nguoiChoi = taoNhanVat({ ao: 0x1f8f9d, toc: 0x2a1a14, quan: 0x2f3b5c });
    nguoiChoi.g.position.set(0, 0, 24); nguoiChoi.g.rotation.y = Math.PI; canh.add(nguoiChoi.g);
    taoNhan(); datSuKien(); coLai();
    dongHo = new THREE.Clock();
    function vong() {
      requestAnimationFrame(vong);
      const dt = Math.min(dongHo.getDelta(), .1), t = dongHo.elapsedTime;
      buocMotKhung(dt, t);
      renderer.render(canh, camera);
    }
    vong();
  }
  let trangThaiCu = "PHO";
  function buocMotKhung(dt, t) {
    if (T.trangThai !== trangThaiCu) {
      if (T.trangThai === "DI") batDauTuDi();
      else if (trangThaiCu === "DI") dungTuDi();
      trangThaiCu = T.trangThai;
    }
    capNhatDi(dt);
    const gan = capNhatNpc(dt, t);
    capNhatCamera(dt);
    capNhatNhan(gan);
  }

  return { khoiDong, vaoTiem, raPho, get tiemHienTai() { return tiemHienTai; }, viTriNguoiChoi: () => nguoiChoi ? nguoiChoi.g.position : null,
    goLoi: () => ({ diem: diem.slice(), xong: diem.xong, vaoTiem: diem.vaoTiem, dangDiTuDong, dichDi, phim, dangChuyenCanh }),
    /* tua mô phỏng `giay` giây theo bước 1/60 (dùng khi kiểm tự động, trang chạy nền không có khung hình) */
    tua: giay => { for (let i = 0; i < giay * 60; i++) { buocMotKhung(1 / 60, dongHo.elapsedTime + i / 60); } renderer.render(canh, camera); } };
})();
