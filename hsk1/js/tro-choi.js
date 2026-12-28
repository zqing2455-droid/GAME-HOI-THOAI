/* ============================================================
   TRO-CHOI.JS — MÁY TRẠNG THÁI, LUẬT CHƠI, ĐIỂM (không đụng DOM)
   ------------------------------------------------------------
   Giao diện (giao-dien.js) chỉ gọi các hàm ở đây rồi vẽ lại theo
   TroChoi.trangThai. Muốn đổi luật, sửa khối LUAT bên dưới.

   Các trạng thái:
     BAT_DAU    màn chọn nhiệm vụ (bảng nhiệm vụ, Xu, mục tiêu ngày)
     TRUOC_NPC  đã tới địa điểm, đứng trước NPC, chờ bấm E
     NPC_NOI    NPC đang nói lượt hiện tại (chưa hiện lựa chọn)
     CHO_CHON   hiện 3 lựa chọn, chờ học viên bấm
     DUNG       vừa chọn đúng (tô xanh "Đúng rồi!" vài trăm ms)
     SAI        vừa chọn sai (tô đỏ, hiện giải thích)   <-- suy đoán, video không có
     CAU_CUOI   câu củng cố cuối nhiệm vụ: sắp xếp từ thành câu
     KET_QUA    xong nhiệm vụ, cộng Xu
   ============================================================ */

window.TroChoi = (function () {

  /* ---------- LUẬT (CÔ CHỈNH Ở ĐÂY) ---------- */
  const LUAT = {
    xaoLuaChon: true,       // true: xáo thứ tự 3 lựa chọn mỗi lượt
    choChonLai: true,       // true: chọn sai thì được chọn lại (như suy đoán từ game gốc)
    truXuKhiSai: 0,         // số Xu trừ mỗi lần sai (0 = không trừ). Gợi ý HSK3-4: 1
    xuMoiNhiemVu: null,     // null = lấy theo trường "xu" trong dữ liệu; đặt số để ép chung
    mucTieuNgay: (window.DU_LIEU && DU_LIEU.bai.muc_tieu_ngay) || 3,   // "Hôm nay x/5": số nhiệm vụ trong game
    giayDungRoi: 450,       // thời gian tô xanh "Đúng rồi!" (ms) trước khi thu gọn
    giayNpcNoi: 900,        // NPC nói xong bao lâu thì hiện lựa chọn (ms)
    coCauCuoi: true,        // false: bỏ qua bước "Câu hỏi cuối" (sắp xếp từ)
    luuTienDo: true         // true: nhớ Xu + nhiệm vụ đã xong trong localStorage
  };

  /* tên khoá localStorage: mỗi game (DU_LIEU.bai.ma) nhớ Xu + tiến độ riêng */
  const KHOA_LUU = "game-hoi-thoai-" + ((window.DU_LIEU && DU_LIEU.bai.ma) || "chung");

  /* ---------- TRẠNG THÁI ---------- */
  const T = {
    trangThai: "BAT_DAU",
    nhiemVu: null,      // nhiệm vụ đang chơi (đối tượng trong DU_LIEU.nhiem_vu)
    luot: 0,            // chỉ số lượt hiện tại
    luaChon: [],        // 3 lựa chọn của lượt hiện tại (đã xáo nếu cần)
    daChon: null,       // chỉ số lựa chọn vừa bấm
    lichSu: [],         // các câu học viên đã nói trong nhiệm vụ này
    soSai: 0,           // số lần sai trong nhiệm vụ này
    cauCuoi: null,      // { tu: [...từ gốc], xao: [...thứ tự xáo], chon: [...] }
    xu: 0,
    hoanThanh: [],      // id nhiệm vụ đã xong
    homNay: { ngay: "", so: 0 },
    khiDoi: null        // callback: giao diện gán vào để được báo khi trạng thái đổi
  };

  /* ---------- TIỆN ÍCH ---------- */
  function ngayHomNay() { return new Date().toISOString().slice(0, 10); }

  function xao(mang) {
    const m = mang.slice();
    for (let i = m.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [m[i], m[j]] = [m[j], m[i]];
    }
    return m;
  }

  function baoDoi() { if (typeof T.khiDoi === "function") T.khiDoi(T); }

  function doiTrangThai(moi) { T.trangThai = moi; baoDoi(); }

  function luu() {
    if (!LUAT.luuTienDo) return;
    try {
      localStorage.setItem(KHOA_LUU, JSON.stringify({ xu: T.xu, hoanThanh: T.hoanThanh, homNay: T.homNay }));
    } catch (e) { /* trình duyệt chặn localStorage thì bỏ qua */ }
  }

  function tai() {
    if (!LUAT.luuTienDo) return;
    try {
      const d = JSON.parse(localStorage.getItem(KHOA_LUU) || "null");
      if (d) { T.xu = d.xu || 0; T.hoanThanh = d.hoanThanh || []; T.homNay = d.homNay || { ngay: "", so: 0 }; }
    } catch (e) { /* bỏ qua */ }
    if (T.homNay.ngay !== ngayHomNay()) T.homNay = { ngay: ngayHomNay(), so: 0 };
  }

  /* ---------- HÀM CÔNG KHAI ---------- */

  function khoiDong() {
    tai();
    T.trangThai = "BAT_DAU";
    T.nhiemVu = null;
    baoDoi();
  }

  /* Bấm "Bắt đầu" một nhiệm vụ: trong game gốc nhân vật tự chạy tới nơi;
     sườn này chuyển thẳng sang cảnh địa điểm, đứng trước NPC. */
  function batDauNhiemVu(id) {
    const nv = DU_LIEU.nhiem_vu.find(n => n.id === id);
    if (!nv) return;
    T.nhiemVu = nv;
    T.luot = 0;
    T.lichSu = [];
    T.soSai = 0;
    T.daChon = null;
    T.cauCuoi = null;
    doiTrangThai("TRUOC_NPC");
  }

  /* Bấm E / chạm NPC: vào hội thoại */
  function noiChuyen() {
    if (T.trangThai !== "TRUOC_NPC") return;
    batDauLuot();
  }

  function batDauLuot() {
    const l = T.nhiemVu.luot[T.luot];
    T.luaChon = LUAT.xaoLuaChon ? xao(l.lua_chon) : l.lua_chon.slice();
    T.daChon = null;
    doiTrangThai("NPC_NOI");
    setTimeout(() => { if (T.trangThai === "NPC_NOI") doiTrangThai("CHO_CHON"); }, LUAT.giayNpcNoi);
  }

  /* Học viên bấm lựa chọn thứ i (theo thứ tự đang hiện) */
  function chon(i) {
    if (T.trangThai !== "CHO_CHON") return;
    T.daChon = i;
    const lc = T.luaChon[i];
    if (lc.dung) {
      doiTrangThai("DUNG");
      setTimeout(ketThucLuot, LUAT.giayDungRoi);
    } else {
      T.soSai++;
      if (LUAT.truXuKhiSai) { T.xu = Math.max(0, T.xu - LUAT.truXuKhiSai); luu(); }
      doiTrangThai("SAI");
      if (LUAT.choChonLai) {
        /* giữ màu đỏ một lúc rồi cho chọn lại */
        setTimeout(() => { if (T.trangThai === "SAI") { T.daChon = null; doiTrangThai("CHO_CHON"); } }, 1400);
      } else {
        /* không cho chọn lại: coi như qua lượt nhưng ghi nhận sai */
        setTimeout(ketThucLuot, 1400);
      }
    }
  }

  function ketThucLuot() {
    const lc = T.luaChon[T.daChon];
    T.lichSu.push(lc);
    T.luot++;
    if (T.luot < T.nhiemVu.luot.length) {
      batDauLuot();
    } else if (LUAT.coCauCuoi) {
      chuanBiCauCuoi();
    } else {
      hoanThanhNhiemVu();
    }
  }

  /* "Câu hỏi cuối": lấy ngẫu nhiên một câu NPC đã nói, xáo từ, học viên xếp lại */
  function chuanBiCauCuoi() {
    const cacCau = T.nhiemVu.luot.map(l => l.npc);
    const cau = cacCau[Math.floor(Math.random() * cacCau.length)];
    const tuCoNghia = cau.tu.filter(t => t.p);          // bỏ dấu câu
    T.cauCuoi = { goc: cau, tu: tuCoNghia, xao: xao(tuCoNghia.map((_, k) => k)), chon: [], ketQua: null };
    /* nếu xáo ra đúng thứ tự gốc thì xáo lại */
    if (T.cauCuoi.xao.every((v, k) => v === k) && tuCoNghia.length > 1) T.cauCuoi.xao.reverse();
    doiTrangThai("CAU_CUOI");
  }

  /* Chạm một từ trong khay (chỉ số k trong mảng xao) để thêm vào câu, hoặc bỏ ra */
  function chamTuCauCuoi(k) {
    if (T.trangThai !== "CAU_CUOI" || T.cauCuoi.ketQua === "dung") return;
    const c = T.cauCuoi;
    const vt = c.chon.indexOf(k);
    if (vt >= 0) c.chon.splice(vt, 1); else c.chon.push(k);
    c.ketQua = null;
    if (c.chon.length === c.tu.length) {
      const dung = c.chon.every((idx, pos) => c.xao[idx] === pos);
      c.ketQua = dung ? "dung" : "sai";
      if (!dung) T.soSai++;
      if (dung) setTimeout(hoanThanhNhiemVu, 900);
    }
    baoDoi();
  }

  function hoanThanhNhiemVu() {
    const xu = LUAT.xuMoiNhiemVu != null ? LUAT.xuMoiNhiemVu : (T.nhiemVu.xu || 3);
    T.xuVuaNhan = xu;
    T.xu += xu;
    if (!T.hoanThanh.includes(T.nhiemVu.id)) T.hoanThanh.push(T.nhiemVu.id);
    if (T.homNay.ngay !== ngayHomNay()) T.homNay = { ngay: ngayHomNay(), so: 0 };
    T.homNay.so++;
    luu();
    doiTrangThai("KET_QUA");
  }

  /* Thoát giữa chừng (nút × trên thanh hội thoại) hoặc "Ra phố" */
  function raPho() {
    T.nhiemVu = null;
    doiTrangThai("BAT_DAU");
  }

  function choiLai() { if (T.nhiemVu) batDauNhiemVu(T.nhiemVu.id); }

  function xoaTienDo() {
    T.xu = 0; T.hoanThanh = []; T.homNay = { ngay: ngayHomNay(), so: 0 };
    try { localStorage.removeItem(KHOA_LUU); } catch (e) { /* bỏ qua */ }
    baoDoi();
  }

  /* Lượt hiện tại (để giao diện vẽ) */
  function luotHienTai() { return T.nhiemVu ? T.nhiemVu.luot[T.luot] : null; }

  return {
    LUAT, T,
    khoiDong, batDauNhiemVu, noiChuyen, chon, chamTuCauCuoi,
    raPho, choiLai, xoaTienDo, luotHienTai
  };
})();
