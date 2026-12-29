/* ============================================================
   TRO-CHOI.JS — máy trạng thái + luật + điểm (không đụng DOM, không đụng 3D)
   ------------------------------------------------------------
   Trạng thái:
     PHO           đi lại tự do trên phố / trong tiệm
     DI            đang tự đi tới địa điểm nhiệm vụ ("Đang đi · Bấm để dừng")
     NPC_NOI       NPC nói lượt hiện tại (chưa hiện lựa chọn)
     CHO_CHON      hiện 3 lựa chọn
     DUNG / SAI    vừa chọn đúng / sai
     NUT_CAU_CUOI  hết 3 lượt, hiện nút đỏ "Câu hỏi cuối ›"
     CAU_CUOI      câu củng cố: xếp từ thành câu
     KET_QUA       hộp +3 Xu
     CHAO          chào NPC không có nhiệm vụ (E · Chào 阿琳)
   Giao diện (giao-dien.js) và thế giới 3D (the-gioi.js) chỉ đọc T và gọi hàm ở đây.
   ============================================================ */
window.TroChoi = (function () {
  const D = window.DU_LIEU;

  const LUAT = {
    xaoLuaChon: false,     // video: đáp án đúng ở vị trí 1, 2, 3 lần lượt (không xáo). true = xáo
    choChonLai: true,      // chọn sai thì được chọn lại
    truXuKhiSai: 0,        // trừ Xu mỗi lần sai (0 = không)
    mucTieuNgay: D.muc_tieu_ngay || 3,
    giayDungRoi: 450,
    giayNpcNoi: 900,
    coCauCuoi: true,
    luuTienDo: true
  };
  const KHOA_LUU = "pho-nguoi-hoa-3d";

  const T = {
    trangThai: "PHO",
    noi: "pho-chinh",       // địa điểm hiện tại (id trong D.DIA_DIEM) — thế giới 3D đặt
    nhiemVuChon: null,      // id nhiệm vụ đang chọn trên bảng (nút Bắt đầu)
    nhiemVu: null,          // nhiệm vụ đang hội thoại
    ganNpc: null,           // id NPC đang đứng gần (thế giới 3D đặt)
    luot: 0, luaChon: [], daChon: null, lichSu: [], soSai: 0, cauCuoi: null,
    chao: null,             // { npc, cau } khi CHAO
    xu: 3,                  // video: bắt đầu có 3 Xu
    hoanThanh: [],
    homNay: { ngay: "", so: 0 },
    ngayChoi: [],           // các ngày có hoàn thành nhiệm vụ (cho lịch)
    xuVuaNhan: 0,
    khiDoi: null
  };

  const ngayHomNay = () => new Date().toISOString().slice(0, 10);
  function xao(m) { m = m.slice(); for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; } return m; }
  function baoDoi() { if (typeof T.khiDoi === "function") T.khiDoi(T); }
  function doiTrangThai(s) { T.trangThai = s; baoDoi(); }

  function luu() {
    if (!LUAT.luuTienDo) return;
    try { localStorage.setItem(KHOA_LUU, JSON.stringify({ xu: T.xu, hoanThanh: T.hoanThanh, homNay: T.homNay, ngayChoi: T.ngayChoi })); } catch (e) { }
  }
  function tai() {
    if (!LUAT.luuTienDo) return;
    try {
      const d = JSON.parse(localStorage.getItem(KHOA_LUU) || "null");
      if (d) { T.xu = d.xu ?? 3; T.hoanThanh = d.hoanThanh || []; T.homNay = d.homNay || { ngay: "", so: 0 }; T.ngayChoi = d.ngayChoi || []; }
    } catch (e) { }
    if (T.homNay.ngay !== ngayHomNay()) T.homNay = { ngay: ngayHomNay(), so: 0 };
  }

  function nhiemVuTheoId(id) { return D.NHIEM_VU.find(n => n.id === id); }
  function nhiemVuCuaNpc(npcId) { return D.NHIEM_VU.find(n => n.npc === npcId); }
  function coHoiThoai(npcId) { const nv = nhiemVuCuaNpc(npcId); return !!nv && (!T.hoanThanh.includes(nv.id) || T.nhiemVuChon === nv.id); }

  /* ---------- khởi động ---------- */
  function khoiDong() {
    tai();
    T.nhiemVuChon = (D.NHIEM_VU.find(n => !T.hoanThanh.includes(n.id)) || D.NHIEM_VU[0]).id;
    T.trangThai = "PHO";
    baoDoi();
  }

  /* ---------- bảng nhiệm vụ ---------- */
  function chonNhiemVu(id) { if (nhiemVuTheoId(id)) { T.nhiemVuChon = id; baoDoi(); } }

  /* nút đỏ: Bắt đầu → tự đi; đang đi → dừng */
  function bamNutChinh() {
    if (T.trangThai === "DI") { dungDi(); return; }
    if (T.trangThai !== "PHO") return;
    doiTrangThai("DI");
  }
  function dungDi() { if (T.trangThai === "DI") doiTrangThai("PHO"); }
  /* thế giới 3D gọi khi nhân vật đã tới trước NPC */
  function daToiNoi() { if (T.trangThai === "DI") doiTrangThai("PHO"); }

  /* thế giới 3D báo nơi đang đứng / NPC đang gần */
  function datNoi(id) { if (T.noi !== id) { T.noi = id; baoDoi(); } }
  function datGanNpc(id) { if (T.ganNpc !== id) { T.ganNpc = id; baoDoi(); } }

  /* ---------- bấm E / chạm NPC ---------- */
  function noiChuyen(npcId) {
    npcId = npcId || T.ganNpc;
    if (!npcId || T.trangThai !== "PHO" && T.trangThai !== "DI") return;
    const nv = nhiemVuCuaNpc(npcId);
    // NPC có nhiệm vụ chưa xong (hoặc đang được chọn) → hội thoại; đã xong và không chọn lại → chỉ chào
    if (nv && coHoiThoai(npcId)) {
      T.nhiemVu = nv; T.luot = 0; T.lichSu = []; T.soSai = 0; T.daChon = null; T.cauCuoi = null;
      batDauLuot();
    } else {
      T.chao = { npc: npcId, cau: D.LOI_CHAO[Math.floor(Math.random() * D.LOI_CHAO.length)] };
      doiTrangThai("CHAO");
    }
  }
  function dongChao() { T.chao = null; doiTrangThai("PHO"); }

  function batDauLuot() {
    const l = T.nhiemVu.luot[T.luot];
    T.luaChon = LUAT.xaoLuaChon ? xao(l.lua_chon) : l.lua_chon.slice();
    T.daChon = null;
    doiTrangThai("NPC_NOI");
    setTimeout(() => { if (T.trangThai === "NPC_NOI") doiTrangThai("CHO_CHON"); }, LUAT.giayNpcNoi);
  }

  function chon(i) {
    if (T.trangThai !== "CHO_CHON") return;
    T.daChon = i;
    const lc = T.luaChon[i];
    if (lc.dung) { doiTrangThai("DUNG"); setTimeout(ketThucLuot, LUAT.giayDungRoi); }
    else {
      T.soSai++;
      if (LUAT.truXuKhiSai) { T.xu = Math.max(0, T.xu - LUAT.truXuKhiSai); luu(); }
      doiTrangThai("SAI");
      setTimeout(() => {
        if (T.trangThai !== "SAI") return;
        if (LUAT.choChonLai) { T.daChon = null; doiTrangThai("CHO_CHON"); } else ketThucLuot();
      }, 1400);
    }
  }

  function ketThucLuot() {
    T.lichSu.push(T.luaChon[T.daChon]);
    T.luot++;
    if (T.luot < T.nhiemVu.luot.length) batDauLuot();
    else if (LUAT.coCauCuoi) doiTrangThai("NUT_CAU_CUOI");
    else hoanThanhNhiemVu();
  }

  /* nút đỏ "Câu hỏi cuối ›" */
  function bamCauCuoi() {
    if (T.trangThai !== "NUT_CAU_CUOI") return;
    const cacCau = T.nhiemVu.luot.map(l => l.npc);
    const goc = cacCau[Math.floor(Math.random() * cacCau.length)];
    const tu = goc.tu.filter(t => t.p);
    const x = xao(tu.map((_, k) => k));
    if (x.every((v, k) => v === k) && tu.length > 1) x.reverse();
    T.cauCuoi = { goc, tu, xao: x, chon: [], ketQua: null };
    doiTrangThai("CAU_CUOI");
  }
  function chamTuCauCuoi(k) {
    if (T.trangThai !== "CAU_CUOI" || T.cauCuoi.ketQua === "dung") return;
    const c = T.cauCuoi, vt = c.chon.indexOf(k);
    if (vt >= 0) c.chon.splice(vt, 1); else c.chon.push(k);
    c.ketQua = null;
    if (c.chon.length === c.tu.length) {
      const dung = c.chon.every((idx, pos) => c.xao[idx] === pos);
      c.ketQua = dung ? "dung" : "sai";
      if (!dung) T.soSai++; else setTimeout(hoanThanhNhiemVu, 900);
    }
    baoDoi();
  }

  function hoanThanhNhiemVu() {
    const xu = T.nhiemVu.xu || 3;
    T.xuVuaNhan = xu; T.xu += xu;
    if (!T.hoanThanh.includes(T.nhiemVu.id)) T.hoanThanh.push(T.nhiemVu.id);
    if (T.homNay.ngay !== ngayHomNay()) T.homNay = { ngay: ngayHomNay(), so: 0 };
    T.homNay.so++;
    if (!T.ngayChoi.includes(ngayHomNay())) T.ngayChoi.push(ngayHomNay());
    /* nhiệm vụ chọn trên bảng nhảy sang cái chưa xong tiếp theo */
    const tiep = D.NHIEM_VU.find(n => !T.hoanThanh.includes(n.id));
    if (tiep) T.nhiemVuChon = tiep.id;
    luu();
    doiTrangThai("KET_QUA");
  }
  function dongKetQua() { T.nhiemVu = null; doiTrangThai("PHO"); }
  /* nút × trên thanh hội thoại */
  function thoatHoiThoai() { T.nhiemVu = null; T.chao = null; doiTrangThai("PHO"); }

  function xoaTienDo() {
    T.xu = 3; T.hoanThanh = []; T.homNay = { ngay: ngayHomNay(), so: 0 }; T.ngayChoi = [];
    try { localStorage.removeItem(KHOA_LUU); } catch (e) { }
    T.nhiemVuChon = D.NHIEM_VU[0].id;
    baoDoi();
  }

  const luotHienTai = () => T.nhiemVu ? T.nhiemVu.luot[T.luot] : null;
  const dangHoiThoai = () => ["NPC_NOI", "CHO_CHON", "DUNG", "SAI", "NUT_CAU_CUOI", "CAU_CUOI", "KET_QUA", "CHAO"].includes(T.trangThai);

  return { LUAT, T, khoiDong, chonNhiemVu, bamNutChinh, dungDi, daToiNoi, datNoi, datGanNpc,
    noiChuyen, dongChao, chon, bamCauCuoi, chamTuCauCuoi, dongKetQua, thoatHoiThoai, xoaTienDo,
    luotHienTai, dangHoiThoai, nhiemVuTheoId, nhiemVuCuaNpc, coHoiThoai };
})();
