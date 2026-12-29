/* ============================================================
   GIAO-DIEN.JS — HUD, bảng nhiệm vụ, menu Khám phá, bài "Làm quen",
   bong bóng hội thoại, câu hỏi cuối, kết quả, các hộp phụ.
   Chỉ vẽ theo TroChoi.T; mọi thay đổi trạng thái đi qua TroChoi.*
   ============================================================ */
(function () {
  const D = window.DU_LIEU, TC = window.TroChoi, T = TC.T;
  const $ = (s, g) => (g || document).querySelector(s);

  const TUY_CHON = { pinyin: true, dichNpc: false, dichBanNoi: false, am: true };
  const UI = { bangNhiemVu: true, menu: false, bangPhu: null, baiHoc: null, hopChung: null, thuGonDs: false };

  /* ---------- vẽ câu theo từ ---------- */
  function veCau(tu, lop, chamDuoc) {
    return `<span class="cau ${lop || ""}">` + tu.map(t => {
      if (!t.p) return `<span class="dau">${t.h}</span>`;
      const data = chamDuoc ? ` data-h="${t.h}" data-p="${t.p}" data-v="${t.v || ""}" role="button" tabindex="0"` : "";
      return `<span class="tu ${chamDuoc ? "cham" : ""}"${data}><i class="py">${t.p}</i><b class="han">${t.h}</b></span>`;
    }).join("") + `</span>`;
  }
  const chuHan = tu => tu.map(t => t.h).join("");
  function veNutTron(khoa) {
    return `<div class="nut-tron">
      <button type="button" class="tron" data-lenh="doc" data-khoa="${khoa}" title="Nghe">🔊</button>
      <button type="button" class="tron ${TUY_CHON[khoa] ? "bat" : ""}" data-lenh="dich" data-khoa="${khoa}" title="Dịch">文A</button>
      <button type="button" class="tron han-nho ${TUY_CHON.pinyin ? "bat" : ""}" data-lenh="pinyin" title="Ẩn/hiện pinyin">拼</button>
    </div>`;
  }

  /* đường thanh điệu từ dấu trong pinyin */
  function cacThanh(py) {
    const ds = [];
    for (const am of py.split(/[\s']+/)) {
      if (!am) continue;
      if (/[āēīōūǖ]/.test(am)) ds.push(1); else if (/[áéíóúǘ]/.test(am)) ds.push(2);
      else if (/[ǎěǐǒǔǚ]/.test(am)) ds.push(3); else if (/[àèìòùǜ]/.test(am)) ds.push(4); else ds.push(0);
    }
    return ds.slice(0, 4);
  }
  function veThanh(py) {
    const duong = { 1: "M6 7 H38", 2: "M6 22 L38 7", 3: "M4 9 Q18 30 40 7", 4: "M6 7 L38 22", 0: "M20 20 h4" };
    return cacThanh(py).map(t => `<svg class="thanh" viewBox="0 0 44 28" aria-hidden="true"><path class="nen" d="M4 24 H40"/><path class="net" d="${duong[t]}"/></svg>`).join("");
  }

  /* ---------- HUD ---------- */
  function veHud() {
    $("#xu").textContent = T.xu;
    $("#hom-nay").textContent = `${T.homNay.so}/${TC.LUAT.mucTieuNgay}`;
    $("#ten-noi").textContent = D.DIA_DIEM[T.noi] ? D.DIA_DIEM[T.noi].ten : "Phố chính";
    $("#nut-kham-pha span").textContent = UI.menu ? "Thu gọn" : "Khám phá";
    document.body.classList.toggle("tat-pinyin", !TUY_CHON.pinyin);
    document.body.classList.toggle("dang-noi", TC.dangHoiThoai());
    $("#lich-cham").hidden = T.homNay.so >= TC.LUAT.mucTieuNgay;
  }

  /* ---------- bảng nhiệm vụ (bên phải) ---------- */
  function veBangNhiemVu() {
    const bang = $("#bang-nhiem-vu");
    bang.hidden = !UI.bangNhiemVu || !!UI.bangPhu || TC.dangHoiThoai();
    if (bang.hidden) return;
    const ds = D.NHIEM_VU, chon = TC.nhiemVuTheoId(T.nhiemVuChon) || ds[0];
    const xongLq = (JSON.parse(localStorage.getItem("pho-nguoi-hoa-lam-quen") || "[]")).length;
    bang.innerHTML = `
      <div class="bnv-dau"><span>${D.the_gioi}</span><button type="button" id="nut-thu-gon-ds">Tất cả <i>${UI.thuGonDs ? "⌄" : "⌃"}</i></button></div>
      <div class="bnv-chinh">
        <div class="bnv-ten"><b>${chon.ten}</b><span class="the">${chon.cap}</span><span class="xu-cong">+${chon.xu} Xu</span></div>
        <div class="bnv-npc">${D.NPC[chon.npc].ten}</div>
        <button type="button" class="nut-do ${T.trangThai === "DI" ? "dang-di" : ""}" id="nut-chinh">${T.trangThai === "DI" ? "Đang đi · Bấm để dừng" : "Bắt đầu"}</button>
      </div>
      <ul class="bnv-ds" ${UI.thuGonDs ? "hidden" : ""}>${ds.filter(n => n.id !== chon.id).map(n => `
        <li class="${T.hoanThanh.includes(n.id) ? "xong" : ""}"><button type="button" data-chon-nv="${n.id}"><span class="o"></span>${n.ten}<span class="xu-cong">+${n.xu} Xu</span></button></li>`).join("")}
      </ul>
      <button type="button" class="bnv-chan" data-phu="lam-quen">Làm quen với tiếng Trung · ${xongLq}/8 ›</button>`;
  }

  /* ---------- menu Khám phá ---------- */
  function veMenu() {
    const m = $("#menu-kham-pha");
    m.hidden = !UI.menu || TC.dangHoiThoai();
    if (m.hidden) return;
    m.innerHTML = [["lam-quen", "🀄", "Làm quen tiếng Trung"], ["ngu-phap", "📄", "Ngữ pháp"], ["tu-chu", "🗂", "Từ & chữ"], ["ban-do", "🗺", "Bản đồ"], ["doi-the-gioi", "🌐", "Đổi thế giới"]]
      .map(([k, i, t]) => `<button type="button" data-muc="${k}"><i>${i}</i>${t}</button>`).join("");
  }

  /* ---------- bảng phụ bên phải (Làm quen / Ngữ pháp / Từ & chữ) ---------- */
  function veBangPhu() {
    const b = $("#bang-phu");
    b.hidden = !UI.bangPhu || TC.dangHoiThoai();
    if (b.hidden) return;
    let html = "";
    if (UI.bangPhu === "lam-quen") {
      const xong = JSON.parse(localStorage.getItem("pho-nguoi-hoa-lam-quen") || "[]");
      html = `<div class="bp-dau"><span>◇ Làm quen tiếng Trung</span><i class="may"></i><button type="button" class="dong" data-dong-phu>×</button></div>
        <ol class="bp-ds">${D.LAM_QUEN.map((b, i) => `<li><button type="button" data-bai="${i}" class="${xong.includes(i) ? "xong" : ""}">${i + 1}. ${b.ten}<span>›</span></button></li>`).join("")}</ol>`;
    } else if (UI.bangPhu === "ngu-phap") {
      html = `<div class="bp-dau"><span>◇ Ngữ pháp HSK 1</span><i class="may"></i><button type="button" class="dong" data-dong-phu>×</button></div>
        <div class="bp-cuon">${D.NGU_PHAP.map(n => `<div class="np"><b>${n.ten}</b><p>${n.mo_ta}</p>${veCau(n.vd.tu, "nho", true)}<small>${n.vd.viet}</small></div>`).join("")}</div>`;
    } else if (UI.bangPhu === "tu-chu") {
      const dsTu = {};
      D.NHIEM_VU.forEach(nv => nv.luot.forEach(l => [l.npc, ...l.lua_chon].forEach(c => c.tu.forEach(t => { if (t.p && !dsTu[t.h]) dsTu[t.h] = t; }))));
      const mang = Object.values(dsTu).sort((a, b) => a.p.localeCompare(b.p, "zh"));
      html = `<div class="bp-dau"><span>◇ Từ & chữ · ${mang.length} từ trong 5 nhiệm vụ</span><button type="button" class="dong" data-dong-phu>×</button></div>
        <div class="bp-cuon tu-chu">${mang.map(t => `<button type="button" class="tu cham" data-h="${t.h}" data-p="${t.p}" data-v="${t.v}"><b class="han">${t.h}</b><i class="py">${t.p.toLowerCase()}</i><small>${t.v}</small></button>`).join("")}</div>`;
    }
    b.innerHTML = html;
  }

  /* ---------- hộp bài học Làm quen ---------- */
  function veBaiHoc() {
    const hop = $("#hop-bai-hoc");
    hop.hidden = !UI.baiHoc;
    if (hop.hidden) return;
    const { bai, trang } = UI.baiHoc, b = D.LAM_QUEN[bai], tr = b.trang[trang];
    const tong = D.LAM_QUEN.reduce((s, x) => s + x.trang.length, 0);
    const daQua = D.LAM_QUEN.slice(0, bai).reduce((s, x) => s + x.trang.length, 0) + trang + 1;
    hop.innerHTML = `<div class="hop bai-hoc">
      <div class="hop-dau"><span>Bài ${bai + 1}/8</span><b class="tien-do"><i style="width:${Math.round(daQua / tong * 100)}%"></i></b><button type="button" class="dong" data-dong-bai>×</button></div>
      <div class="hop-than">
        <h2>${tr.tieu_de}</h2>
        <p class="giai-thich">${tr.giai_thich}</p>
        <div class="the-am">${tr.the.map(t => `
          <button type="button" class="the-1" data-doc="${t.han}">
            <span class="han-lon">${t.han}</span>
            <span class="py-nghia"><b>${t.py}</b>${t.doc ? `<em>đọc gần như “${t.doc}”</em>` : ""}<small>${t.nghia}</small></span>
            <span class="thanh-hop">${veThanh(t.py)}</span>
            <span class="loa">🔊</span>
          </button>`).join("")}</div>
      </div>
      <div class="hop-chan">${trang > 0 ? `<button type="button" class="nut-nhat" data-trang="-1">Quay lại</button>` : ""}
        <button type="button" class="nut-do" data-trang="1">${trang + 1 < b.trang.length ? "Tiếp" : (bai + 1 < 8 ? "Xong bài, sang bài " + (bai + 2) : "Hoàn thành")}</button></div>
    </div>`;
  }

  /* ---------- hội thoại ---------- */
  function veHoiThoai() {
    const s = T.trangThai;
    const trong = ["NPC_NOI", "CHO_CHON", "DUNG", "SAI", "NUT_CAU_CUOI", "CHAO"].includes(s);
    $("#thanh-hoi-thoai").hidden = !trong;
    $("#bong-npc").hidden = !trong;
    $("#bang-ban-noi").hidden = !trong;
    if (!trong) return;

    if (s === "CHAO") {
      const npc = D.NPC[T.chao.npc], c = T.chao.cau;
      $("#thanh-hoi-thoai .npc-ten").textContent = npc.ten; $("#thanh-hoi-thoai .nv-ten").textContent = "Chào hỏi";
      $("#bong-npc").innerHTML = `<div class="bong-dau"><span>${npc.ten} · HSK 1</span><i class="may"></i></div>${veCau(c.tu, "cua-npc", true)}
        <p class="dich ${TUY_CHON.dichNpc ? "" : "an"}">${c.viet}</p><p class="goi">Bấm vào từng từ để xem nghĩa.</p>${veNutTron("dichNpc")}`;
      const tl = D.cau("你好 ！", "Chào bạn!");
      $("#bang-ban-noi").innerHTML = `<small class="nhan-bang">Bạn nói</small>${veCau(tl.tu, "cua-ban", true)}<p class="dich ${TUY_CHON.dichBanNoi ? "" : "an"}">${tl.viet}</p>${veNutTron("dichBanNoi")}
        <button type="button" class="nut-do nut-tiep" id="nut-dong-chao">Tạm biệt ›</button>`;
      return;
    }

    const nv = T.nhiemVu, npc = D.NPC[nv.npc];
    $("#thanh-hoi-thoai .npc-ten").textContent = npc.ten; $("#thanh-hoi-thoai .nv-ten").textContent = nv.ten;
    const l = s === "NUT_CAU_CUOI" ? nv.luot[nv.luot.length - 1] : TC.luotHienTai();
    $("#bong-npc").innerHTML = `<div class="bong-dau"><span>${npc.ten} · ${nv.cap}</span><i class="may"></i></div>
      ${veCau(l.npc.tu, "cua-npc", true)}<p class="dich ${TUY_CHON.dichNpc ? "" : "an"}">${l.npc.viet}</p>
      <p class="goi">Bấm vào từng từ để xem nghĩa.</p>${veNutTron("dichNpc")}`;

    const truoc = T.lichSu[T.lichSu.length - 1];
    let html = "";
    if (s === "NUT_CAU_CUOI") {
      html = `<small class="nhan-bang">Bạn nói</small>${veCau(truoc.tu, "cua-ban", true)}<p class="dich ${TUY_CHON.dichBanNoi ? "" : "an"}">${truoc.viet}</p>${veNutTron("dichBanNoi")}
        <button type="button" class="nut-do nut-tiep" id="nut-cau-cuoi">Câu hỏi cuối ›</button>`;
    } else {
      if (truoc) html += `<div class="truoc"><small>Câu trả lời trước</small>${veCau(truoc.tu, "cua-ban", true)}<p class="dich ${TUY_CHON.dichBanNoi ? "" : "an"}">${truoc.viet}</p>${veNutTron("dichBanNoi")}</div><hr>`;
      else html += `<small class="nhan-bang">Bạn nói</small>`;
      if (s === "NPC_NOI") html += `<p class="nhac cho">…</p>`;
      else {
        html += s === "DUNG" ? `<p class="nhac dung">Đúng rồi!</p>` : s === "SAI" ? `<p class="nhac sai">Chưa đúng${TC.LUAT.choChonLai ? ", thử lại nhé" : ""}.</p>` : `<p class="nhac">Chọn câu trả lời phù hợp.</p>`;
        html += `<ol class="lua-chon">` + T.luaChon.map((lc, i) => {
          const lop = T.daChon === i ? (lc.dung ? "dung" : "sai") : "";
          const gt = (s === "SAI" && T.daChon === i && lc.giai_thich) ? `<em class="giai-thich">${lc.giai_thich}</em>` : "";
          return `<li><button type="button" class="the-chon ${lop}" data-chon="${i}" ${s !== "CHO_CHON" ? "disabled" : ""}>${veCau(lc.tu, "cua-ban", false)}<span class="mui">›</span>${gt}</button></li>`;
        }).join("") + `</ol>`;
      }
    }
    $("#bang-ban-noi").innerHTML = html;
  }

  function veCauCuoi() {
    const hop = $("#hop-cau-cuoi"); hop.hidden = T.trangThai !== "CAU_CUOI"; if (hop.hidden) return;
    const c = T.cauCuoi, daChon = c.chon.map(k => c.tu[c.xao[k]]);
    hop.innerHTML = `<div class="hop">
      <div class="hop-dau"><span>Câu hỏi cuối</span><b class="tien-do"><i style="width:100%"></i></b></div>
      <div class="hop-than"><h2>Xếp các từ thành câu ${D.NPC[T.nhiemVu.npc].ten} vừa nói</h2><p class="giai-thich">${c.goc.viet}</p>
      <div class="dong-xep ${c.ketQua || ""}">${daChon.length ? daChon.map((t, i) => `<button type="button" class="tu da-xep" data-bo="${c.chon[i]}"><i class="py">${t.p}</i><b class="han">${t.h}</b></button>`).join("") : `<span class="trong">Chạm từ bên dưới theo đúng thứ tự…</span>`}</div>
      <div class="khay">${c.xao.map((idx, k) => { const t = c.tu[idx], dung = c.chon.includes(k); return `<button type="button" class="tu khay-tu ${dung ? "da-dung" : ""}" data-xep="${k}" ${dung ? "disabled" : ""}><i class="py">${t.p}</i><b class="han">${t.h}</b></button>`; }).join("")}</div>
      <p class="nhac ${c.ketQua === "dung" ? "dung" : c.ketQua === "sai" ? "sai" : ""}">${c.ketQua === "dung" ? "Đúng rồi!" : c.ketQua === "sai" ? "Chưa đúng, chạm từ để bỏ ra và xếp lại." : "&nbsp;"}</p></div></div>`;
  }

  function veKetQua() {
    const hop = $("#hop-ket-qua"); hop.hidden = T.trangThai !== "KET_QUA"; if (hop.hidden) return;
    const nv = T.nhiemVu;
    hop.innerHTML = `<div class="hop ket-qua">
      <div class="kq-icon">🏮</div><h2>Xong nhiệm vụ “${nv.ten}”!</h2>
      <p class="kq-xu">+${T.xuVuaNhan} Xu <small>· tổng ${T.xu} Xu</small></p>
      <p class="kq-phu">Hôm nay ${T.homNay.so}/${TC.LUAT.mucTieuNgay} nhiệm vụ · sai ${T.soSai} lần</p>
      <ol class="kq-on">${nv.luot.map(l => `<li>${veCau(l.npc.tu, "cua-npc nho", true)}<span class="kq-dich">${l.npc.viet}</span></li>`).join("")}</ol>
      <div class="hop-chan"><button type="button" class="nut-do" id="nut-dong-ket-qua">Tiếp tục</button></div></div>`;
  }

  /* ---------- hộp chung: nâng cấp, lịch, cài đặt, bản đồ, đổi thế giới, bàn phím, thoát ---------- */
  function veHopChung() {
    const hop = $("#hop-chung"); hop.hidden = !UI.hopChung; if (hop.hidden) return;
    const k = UI.hopChung; let than = "", tieu = "";
    if (k === "nang-cap") { tieu = "👑 Nâng cấp"; than = `<p>Đây là bản mô phỏng để dạy học: mọi nhiệm vụ và bài học đều mở sẵn, không có gói trả phí.</p><p class="phu">Trong game gốc, nút này mở trang mua gói học nhiều thế giới.</p>`; }
    else if (k === "lich") {
      const hn = new Date(), y = hn.getFullYear(), m = hn.getMonth(), soNgay = new Date(y, m + 1, 0).getDate(), dau = (new Date(y, m, 1).getDay() + 6) % 7;
      let o = ""; for (let i = 0; i < dau; i++) o += `<i></i>`;
      for (let d = 1; d <= soNgay; d++) { const k2 = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`; o += `<i class="${T.ngayChoi.includes(k2) ? "co" : ""} ${d === hn.getDate() ? "nay" : ""}">${d}</i>`; }
      tieu = `📅 Tháng ${m + 1}/${y}`;
      than = `<p>Mục tiêu mỗi ngày: <b>${TC.LUAT.mucTieuNgay} nhiệm vụ</b>. Hôm nay ${T.homNay.so}/${TC.LUAT.mucTieuNgay}. Đã học ${T.ngayChoi.length} ngày.</p><div class="lich"><b>T2</b><b>T3</b><b>T4</b><b>T5</b><b>T6</b><b>T7</b><b>CN</b>${o}</div>`;
    }
    else if (k === "cai-dat") {
      tieu = "⚙ Cài đặt";
      than = `<label class="dong-cd"><span>Đọc câu bằng giọng máy, tiếng đúng/sai</span><input type="checkbox" data-cd="am" ${TUY_CHON.am ? "checked" : ""}></label>
        <label class="dong-cd"><span>Hiện pinyin mặc định</span><input type="checkbox" data-cd="pinyin" ${TUY_CHON.pinyin ? "checked" : ""}></label>
        <label class="dong-cd"><span>Xáo thứ tự 3 lựa chọn</span><input type="checkbox" data-cd="xao" ${TC.LUAT.xaoLuaChon ? "checked" : ""}></label>
        <label class="dong-cd"><span>Chọn sai được chọn lại</span><input type="checkbox" data-cd="chonlai" ${TC.LUAT.choChonLai ? "checked" : ""}></label>
        <label class="dong-cd"><span>Có "Câu hỏi cuối" (xếp từ)</span><input type="checkbox" data-cd="caucuoi" ${TC.LUAT.coCauCuoi ? "checked" : ""}></label>
        <button type="button" class="nut-nhat" id="nut-xoa">Xoá Xu và tiến độ đã lưu</button>`;
    }
    else if (k === "ban-do") {
      tieu = "🗺 Bản đồ Phố người Hoa";
      const vt = window.TheGioi && TheGioi.viTriNguoiChoi ? TheGioi.viTriNguoiChoi() : null;
      const nha = [["书店", -1, 11], ["包子铺", -1, 1], ["茶馆", -1, -13], ["饭店", -1, -25], ["奶茶", 1, 15], ["面馆", 1, 2], ["电影院", 1, -9], ["灯笼铺", 1, -25]];
      const Y = z => 24 + (z + 36) * 4.6, X = ben => ben === -1 ? 42 : 198;   // phố chạy dọc, cổng ở trên
      than = `<svg class="ban-do" viewBox="0 0 240 320">
        <rect x="78" y="0" width="84" height="320" fill="#cfc8c4"/><rect x="116" y="0" width="8" height="320" fill="#bfb9bd"/>
        ${nha.map(([t, b, z]) => `<rect x="${X(b) - 30}" y="${Y(z) - 11}" width="60" height="22" rx="4" fill="${b === -1 ? "#b8463a" : "#d9b26a"}"/><text x="${X(b)}" y="${Y(z) + 4}" text-anchor="middle" font-size="10" fill="#fff">${t}</text>`).join("")}
        <rect x="74" y="${Y(-33) - 3}" width="92" height="6" fill="#2f6b52"/><text x="120" y="${Y(-33) - 7}" text-anchor="middle" font-size="10" fill="#2f6b52">唐人街</text>
        ${D.NHIEM_VU.map(n => { const dd = D.DIA_DIEM[n.dia_diem]; const z = dd.z ?? dd.vi_tri[1], ben = dd.ben ?? (dd.vi_tri[0] < 0 ? -1 : 1); const cx = ben === -1 ? 92 : 148, xong = T.hoanThanh.includes(n.id), so = D.NHIEM_VU.indexOf(n) + 1; return `<circle cx="${cx}" cy="${Y(z)}" r="7" fill="${xong ? "#4C9A6A" : "#B3261E"}" stroke="#fff" stroke-width="1.5"/><text x="${cx}" y="${Y(z) + 3.5}" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">${so}</text>`; }).join("")}
        ${vt ? `<circle cx="${120 + vt.x * 4}" cy="${Y(vt.z)}" r="5" fill="#1f8f9d" stroke="#fff" stroke-width="2"/>` : ""}
      </svg><ol class="chu-giai">${D.NHIEM_VU.map(n => `<li class="${T.hoanThanh.includes(n.id) ? "xong" : ""}"><i></i>${n.ten} · ${D.NPC[n.npc].ten}</li>`).join("")}</ol>
      <p class="phu">Cổng 唐人街 ở trên cùng. Đỏ: chưa xong · xanh lá: đã xong · chấm xanh ngọc: bạn đang đứng.</p>`;
    }
    else if (k === "doi-the-gioi") { tieu = "🌐 Đổi thế giới"; than = `<ul class="the-gioi-ds"><li class="dang"><b>Phố người Hoa</b><span>Tiếng Trung · HSK 1 · đang ở</span></li><li><b>Phố Hàn</b><span>Sắp có</span></li><li><b>Khu phố Nhật</b><span>Sắp có</span></li></ul>`; }
    else if (k === "ban-phim") { tieu = "⌨ Điều khiển"; than = `<ul class="phim-ds"><li><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> hoặc phím mũi tên: đi lại</li><li>Bấm chuột / chạm xuống đường: đi tới chỗ đó</li><li><kbd>E</kbd> hoặc chạm nhân vật: nói chuyện</li><li><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>: chọn câu trả lời</li><li><kbd>Esc</kbd>: đóng hộp / thoát hội thoại</li><li>Nút <b>Bắt đầu</b> ở bảng nhiệm vụ: nhân vật tự chạy tới nơi</li></ul>`; }
    else if (k === "thoat") { tieu = "Thoát"; than = `<p>Về đầu phố và nạp lại trang? Xu và tiến độ vẫn được giữ.</p><div class="hop-chan"><button type="button" class="nut-nhat" data-dong-chung>Chơi tiếp</button><button type="button" class="nut-do" id="nut-nap-lai">Về đầu phố</button></div>`; }
    hop.innerHTML = `<div class="hop hop-nho"><div class="hop-dau"><span class="tieu">${tieu}</span><button type="button" class="dong" data-dong-chung>×</button></div><div class="hop-than">${than}</div></div>`;
  }

  function ve() { veHud(); veBangNhiemVu(); veMenu(); veBangPhu(); veBaiHoc(); veHoiThoai(); veCauCuoi(); veKetQua(); veHopChung(); $("#goi-y-nghia").hidden = true; }

  /* ---------- gợi ý nghĩa khi chạm từ ---------- */
  function anGoiY() { $("#goi-y-nghia").hidden = true; }
  function hienGoiY(nut) {
    const g = $("#goi-y-nghia");
    g.innerHTML = `<b>${nut.dataset.h}</b> <i>${nut.dataset.p}</i><br>${nut.dataset.v || "(chưa có nghĩa)"}`;
    g.hidden = false;
    const r = nut.getBoundingClientRect();
    g.style.left = Math.max(8, Math.min(window.innerWidth - g.offsetWidth - 8, r.left + r.width / 2 - g.offsetWidth / 2)) + "px";
    g.style.top = (r.bottom + 6) + "px";
    if (TUY_CHON.am) AmThanh.docCau(nut.dataset.h);
  }

  /* ---------- sự kiện ---------- */
  document.addEventListener("click", e => {
    const tuCham = e.target.closest(".tu.cham"); if (tuCham) { hienGoiY(tuCham); return; }
    const nut = e.target.closest("button"); if (!nut) { anGoiY(); return; }
    const d = nut.dataset;

    if (nut.id === "nut-chinh") { TC.bamNutChinh(); return; }
    if (d.chonNv) { TC.chonNhiemVu(d.chonNv); return; }
    if (nut.id === "nut-thu-gon-ds") { UI.thuGonDs = !UI.thuGonDs; ve(); return; }
    if (nut.id === "nut-kham-pha") { UI.menu = !UI.menu; ve(); return; }
    if (d.muc) { UI.menu = false; if (["lam-quen", "ngu-phap", "tu-chu"].includes(d.muc)) UI.bangPhu = d.muc; else UI.hopChung = d.muc; ve(); return; }
    if (d.phu) { UI.bangPhu = d.phu; ve(); return; }
    if ("dongPhu" in d) { UI.bangPhu = null; ve(); return; }
    if (d.bai != null) { UI.baiHoc = { bai: +d.bai, trang: 0 }; ve(); return; }
    if ("dongBai" in d) { UI.baiHoc = null; ve(); return; }
    if (d.trang != null) {
      const b = UI.baiHoc, bai = D.LAM_QUEN[b.bai]; b.trang += +d.trang;
      if (b.trang >= bai.trang.length) {
        const xong = JSON.parse(localStorage.getItem("pho-nguoi-hoa-lam-quen") || "[]"); if (!xong.includes(b.bai)) { xong.push(b.bai); localStorage.setItem("pho-nguoi-hoa-lam-quen", JSON.stringify(xong)); }
        if (b.bai + 1 < D.LAM_QUEN.length) UI.baiHoc = { bai: b.bai + 1, trang: 0 }; else UI.baiHoc = null;
      }
      if (b.trang < 0) b.trang = 0;
      ve(); return;
    }
    if (d.doc) { if (TUY_CHON.am) AmThanh.docCau(d.doc); return; }
    if (d.mo) { if (d.mo === "bang") { UI.bangNhiemVu = !UI.bangNhiemVu; UI.bangPhu = null; } else UI.hopChung = d.mo; ve(); return; }
    if ("dongChung" in d) { UI.hopChung = null; ve(); return; }
    if (nut.id === "nut-nap-lai") { location.reload(); return; }
    if (nut.id === "nut-ban-phim") { UI.hopChung = "ban-phim"; ve(); return; }
    if (nut.id === "nut-thoat") { if (TheGioi.tiemHienTai) TheGioi.raPho(); else { UI.hopChung = "thoat"; ve(); } return; }
    if (nut.id === "nut-xoa") { if (confirm("Xoá Xu và tiến độ đã lưu?")) { TC.xoaTienDo(); localStorage.removeItem("pho-nguoi-hoa-lam-quen"); UI.hopChung = null; ve(); } return; }
    if (nut.id === "nut-dong-hoi-thoai") { TC.thoatHoiThoai(); return; }
    if (nut.id === "nut-dong-chao") { TC.dongChao(); return; }
    if (nut.id === "nut-cau-cuoi") { TC.bamCauCuoi(); return; }
    if (nut.id === "nut-dong-ket-qua") { TC.dongKetQua(); return; }

    if (d.chon != null) { const i = +d.chon; TC.chon(i); if (TUY_CHON.am) AmThanh.tieng(!!T.luaChon[i].dung); return; }
    if (d.xep != null) { TC.chamTuCauCuoi(+d.xep); phanHoiCauCuoi(); return; }
    if (d.bo != null) { TC.chamTuCauCuoi(+d.bo); phanHoiCauCuoi(); return; }
    if (d.lenh === "pinyin") { TUY_CHON.pinyin = !TUY_CHON.pinyin; ve(); return; }
    if (d.lenh === "dich") { TUY_CHON[d.khoa] = !TUY_CHON[d.khoa]; ve(); return; }
    if (d.lenh === "doc") {
      let tu;
      if (T.trangThai === "CHAO") tu = d.khoa === "dichNpc" ? T.chao.cau.tu : D.cau("你好 ！", "").tu;
      else if (d.khoa === "dichNpc") tu = (T.trangThai === "NUT_CAU_CUOI" ? T.nhiemVu.luot[T.nhiemVu.luot.length - 1] : TC.luotHienTai()).npc.tu;
      else tu = T.lichSu[T.lichSu.length - 1].tu;
      AmThanh.docCau(chuHan(tu)); return;
    }
    anGoiY();
  });
  document.addEventListener("change", e => {
    const cd = e.target.dataset.cd; if (!cd) return;
    if (cd === "am") TUY_CHON.am = e.target.checked; if (cd === "pinyin") TUY_CHON.pinyin = e.target.checked;
    if (cd === "xao") TC.LUAT.xaoLuaChon = e.target.checked; if (cd === "chonlai") TC.LUAT.choChonLai = e.target.checked; if (cd === "caucuoi") TC.LUAT.coCauCuoi = e.target.checked;
    veHud();
  });
  function phanHoiCauCuoi() { const kq = T.cauCuoi && T.cauCuoi.ketQua; if (kq && TUY_CHON.am) AmThanh.tieng(kq === "dung"); }

  document.addEventListener("keydown", e => {
    if (e.target.closest("input,textarea")) return;
    if (e.key === "e" || e.key === "E") { if (T.ganNpc && !TC.dangHoiThoai()) TC.noiChuyen(); }
    else if (["1", "2", "3"].includes(e.key) && T.trangThai === "CHO_CHON") { const i = +e.key - 1; if (T.luaChon[i]) { TC.chon(i); if (TUY_CHON.am) AmThanh.tieng(!!T.luaChon[i].dung); } }
    else if (e.key === "Escape") {
      if (!$("#goi-y-nghia").hidden) anGoiY();
      else if (UI.hopChung) { UI.hopChung = null; ve(); }
      else if (UI.baiHoc) { UI.baiHoc = null; ve(); }
      else if (UI.bangPhu) { UI.bangPhu = null; ve(); }
      else if (UI.menu) { UI.menu = false; ve(); }
      else if (T.trangThai === "CHAO") TC.dongChao();
      else if (T.trangThai === "KET_QUA") TC.dongKetQua();
      else if (TC.dangHoiThoai()) TC.thoatHoiThoai();
      else if (T.trangThai === "DI") TC.dungDi();
    }
  });

  /* đọc câu NPC khi NPC bắt đầu nói; tiếng xu khi xong */
  let luotDaDoc = null;
  T.khiDoi = function () {
    ve();
    if (T.trangThai === "NPC_NOI" && TUY_CHON.am) { const k = T.nhiemVu.id + "#" + T.luot; if (luotDaDoc !== k) { luotDaDoc = k; AmThanh.docCau(chuHan(TC.luotHienTai().npc.tu)); } }
    if (T.trangThai === "CHAO" && TUY_CHON.am) AmThanh.docCau(chuHan(T.chao.cau.tu));
    if (T.trangThai === "KET_QUA" && TUY_CHON.am) AmThanh.xu();
  };

  TC.khoiDong();
  TheGioi.khoiDong();
})();
