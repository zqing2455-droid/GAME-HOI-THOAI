/* ============================================================
   GIAO-DIEN.JS — vẽ màn hình theo TroChoi.T.trangThai
   ------------------------------------------------------------
   Không chứa luật chơi. Mọi thay đổi trạng thái đi qua TroChoi.*
   Bố cục mô phỏng game gốc:
     - HUD trên: Thoát + tên nơi (trái) · Hôm nay x/3 · Xu (phải)
     - Bảng nhiệm vụ bên phải (màn bắt đầu)
     - Trong hội thoại: bong bóng NPC trên phải, bảng "Bạn nói" trên trái
   ============================================================ */

(function () {
  const $ = (s, g) => (g || document).querySelector(s);
  const $$ = (s, g) => Array.from((g || document).querySelectorAll(s));
  const T = TroChoi.T;

  /* tuỳ chọn hiển thị của học viên (bật/tắt bằng các nút tròn) */
  const TUY_CHON = { pinyin: true, dichNpc: false, dichBanNoi: false, am: true };

  /* ---------- VẼ MỘT CÂU THEO TỪ (pinyin trên, chữ Hán dưới) ---------- */
  /* chamDuoc=true: mỗi từ chạm được để xem nghĩa (câu NPC, câu trả lời trước);
     false: chỉ hiển thị (trong thẻ lựa chọn, bấm là chọn cả thẻ) */
  function veCau(tu, lop, chamDuoc) {
    return `<span class="cau ${lop || ""}">` + tu.map(t => {
      if (!t.p) return `<span class="dau">${t.h}</span>`;
      const data = chamDuoc ? ` data-h="${t.h}" data-p="${t.p}" data-v="${t.v || ""}" role="button" tabindex="0"` : "";
      return `<span class="tu ${chamDuoc ? "cham" : ""}"${data}>` +
        `<i class="py">${t.p}</i><b class="han">${t.h}</b></span>`;
    }).join("") + `</span>`;
  }
  function chuHan(tu) { return tu.map(t => t.h).join(""); }

  /* ba nút tròn: loa · dịch · pinyin */
  function veNutTron(khoa) {
    return `<div class="nut-tron">
      <button type="button" class="tron" data-lenh="doc" data-khoa="${khoa}" title="Nghe">🔊</button>
      <button type="button" class="tron ${TUY_CHON[khoa] ? "bat" : ""}" data-lenh="dich" data-khoa="${khoa}" title="Dịch">文A</button>
      <button type="button" class="tron han-nho ${TUY_CHON.pinyin ? "bat" : ""}" data-lenh="pinyin" title="Ẩn/hiện pinyin">拼</button>
    </div>`;
  }

  /* ---------- CÁC PHẦN CỐ ĐỊNH ---------- */
  function veHud() {
    $("#xu").textContent = T.xu;
    $("#hom-nay").textContent = `${T.homNay.so}/${TroChoi.LUAT.mucTieuNgay}`;
    const nv = T.nhiemVu;
    $("#ten-noi").textContent = nv ? nv.dia_diem.ten : DU_LIEU.bai.ten;
    $("#nut-thoat").textContent = nv ? "Thoát" : "‹ Game khác";
    document.body.classList.toggle("tat-pinyin", !TUY_CHON.pinyin);
    $("#nut-am").textContent = TUY_CHON.am ? "🔊" : "🔇";
  }

  function veBangNhiemVu() {
    const bang = $("#bang-nhiem-vu");
    const ds = DU_LIEU.nhiem_vu;
    const dangChon = ds.find(n => !T.hoanThanh.includes(n.id)) || ds[0];
    bang.innerHTML = `
      <div class="bnv-dau"><span>${DU_LIEU.bai.the_gioi}</span><small>${DU_LIEU.bai.ten}</small></div>
      <div class="bnv-chinh">
        <div class="bnv-ten"><b>${dangChon.ten}</b><span class="the">${dangChon.cap}</span><span class="xu-cong">+${dangChon.xu} Xu</span></div>
        <div class="bnv-npc">${dangChon.npc.anh ? `<img class="bnv-av" src="${dangChon.npc.anh}" alt="">` : ""}${dangChon.npc.ten}${dangChon.npc.vai ? ` (${dangChon.npc.vai})` : ""} · ${dangChon.dia_diem.ten}</div>
        <button type="button" class="nut-do" data-bat-dau="${dangChon.id}">Bắt đầu</button>
      </div>
      <ul class="bnv-ds">${ds.map(n => `
        <li class="${T.hoanThanh.includes(n.id) ? "xong" : ""}">
          <button type="button" data-bat-dau="${n.id}"><span class="o"></span><span class="bnv-bai">${n.cap}</span>${n.ten}<span class="xu-cong">+${n.xu} Xu</span></button>
        </li>`).join("")}
      </ul>
      <div class="bnv-chan"><span>Đã xong ${T.hoanThanh.length}/${ds.length}</span><button type="button" id="nut-xoa">Xoá tiến độ</button></div>`;
  }

  function veCanh() {
    const canh = $("#canh");
    const nv = T.nhiemVu;
    canh.className = "canh " + (nv ? "canh--" + nv.dia_diem.canh : "canh--pho-chinh");
    /* cảnh là ảnh (dia_diem.anh): nền ảnh bài khoá, NPC là ảnh chân dung */
    canh.style.backgroundImage = nv && nv.dia_diem.anh ? `url("${nv.dia_diem.anh}")` : "";
    $("#bien").textContent = nv ? nv.dia_diem.bien : "唐人街";
    $("#npc-hinh").innerHTML = !nv ? "🤖" : nv.npc.anh
      ? `<img src="${nv.npc.anh}" alt="${nv.npc.ten}"><small>${nv.npc.ten}<i>${nv.npc.pinyin || ""}</i></small>`
      : (nv.npc.emoji || "🧑");
    const bg = nv && nv.dia_diem.bang_gia;
    $("#bang-gia").innerHTML = bg ? bg.map(d => `<span>${d}</span>`).join("") : "";
    $("#bang-gia").style.display = bg ? "flex" : "none";
    $("#nhan-e").innerHTML = nv ? `<kbd>E</kbd> Nói chuyện với <b>${nv.npc.ten}</b>` : "";
    $("#nhan-dang-o").textContent = nv ? `${nv.dia_diem.bien} · ${nv.dia_diem.ten}` : "Phố chính";
    $("#nhan-e").hidden = T.trangThai !== "TRUOC_NPC";
    $("#nut-ra-pho").hidden = !nv;
    $("#nguoi-choi").classList.toggle("nhun", T.trangThai === "TRUOC_NPC");
  }

  /* ---------- HỘI THOẠI ---------- */
  function veHoiThoai() {
    const trong = ["NPC_NOI", "CHO_CHON", "DUNG", "SAI"].includes(T.trangThai);
    document.body.classList.toggle("dang-noi", trong);
    $("#thanh-hoi-thoai").hidden = !trong;
    $("#bong-npc").hidden = !trong;
    $("#bang-ban-noi").hidden = !trong;
    if (!trong) return;

    const nv = T.nhiemVu, l = TroChoi.luotHienTai();
    $("#thanh-hoi-thoai .npc-ten").textContent = nv.npc.ten;
    $("#thanh-hoi-thoai .nv-ten").textContent = nv.ten;

    /* bong bóng NPC */
    $("#bong-npc").innerHTML = `
      <div class="bong-dau">${nv.npc.anh ? `<img class="bong-av" src="${nv.npc.anh}" alt="">` : ""}<span>${nv.npc.ten} · ${nv.cap}</span><i class="may"></i></div>
      ${veCau(l.npc.tu, "cua-npc", true)}
      <p class="dich ${TUY_CHON.dichNpc ? "" : "an"}">${l.npc.viet}</p>
      <p class="goi">Bấm vào từng từ để xem nghĩa.</p>
      ${veNutTron("dichNpc")}`;

    /* bảng "Bạn nói" */
    const truoc = T.lichSu[T.lichSu.length - 1];
    let html = "";
    if (truoc) {
      html += `<div class="truoc"><small>Câu trả lời trước</small>${veCau(truoc.tu, "cua-ban", true)}
        <p class="dich ${TUY_CHON.dichBanNoi ? "" : "an"}">${truoc.viet}</p>${veNutTron("dichBanNoi")}</div><hr>`;
    } else {
      html += `<small class="nhan-bang">Bạn nói</small>`;
    }
    if (T.trangThai === "NPC_NOI") {
      html += `<p class="nhac cho">…</p>`;
    } else {
      const nhac = T.trangThai === "DUNG" ? `<p class="nhac dung">Đúng rồi!</p>`
        : T.trangThai === "SAI" ? `<p class="nhac sai">Chưa đúng${TroChoi.LUAT.choChonLai ? ", thử lại nhé" : ""}.</p>`
        : `<p class="nhac">Chọn câu trả lời phù hợp.</p>`;
      html += nhac + `<ol class="lua-chon">` + T.luaChon.map((lc, i) => {
        const lop = T.daChon === i ? (lc.dung ? "dung" : "sai") : "";
        const gt = (T.trangThai === "SAI" && T.daChon === i && lc.giai_thich) ? `<em class="giai-thich">${lc.giai_thich}</em>` : "";
        return `<li><button type="button" class="the-chon ${lop}" data-chon="${i}" ${T.trangThai !== "CHO_CHON" ? "disabled" : ""}>
          ${veCau(lc.tu, "cua-ban", false)}<span class="mui">›</span>${gt}</button></li>`;
      }).join("") + `</ol>`;
    }
    $("#bang-ban-noi").innerHTML = html;
  }

  /* ---------- CÂU HỎI CUỐI: sắp xếp từ ---------- */
  function veCauCuoi() {
    const hop = $("#hop-cau-cuoi");
    hop.hidden = T.trangThai !== "CAU_CUOI";
    if (hop.hidden) return;
    const c = T.cauCuoi;
    const daChon = c.chon.map(k => c.tu[c.xao[k]]);
    hop.innerHTML = `
      <div class="hop-dau"><span>Câu hỏi cuối</span><b class="tien-do"><i style="width:100%"></i></b></div>
      <h2>Xếp các từ thành câu ${T.nhiemVu.npc.ten} vừa nói</h2>
      <p class="mo-ta">${c.goc.viet}</p>
      <div class="dong-xep ${c.ketQua || ""}">${daChon.length ? daChon.map((t, i) =>
        `<button type="button" class="tu da-xep" data-bo="${c.chon[i]}"><i class="py">${t.p}</i><b class="han">${t.h}</b></button>`).join("")
        : `<span class="trong">Chạm từ bên dưới theo đúng thứ tự…</span>`}</div>
      <div class="khay">${c.xao.map((idx, k) => {
        const t = c.tu[idx]; const dung = c.chon.includes(k);
        return `<button type="button" class="tu khay-tu ${dung ? "da-dung" : ""}" data-xep="${k}" ${dung ? "disabled" : ""}><i class="py">${t.p}</i><b class="han">${t.h}</b></button>`;
      }).join("")}</div>
      <p class="nhac ${c.ketQua === "dung" ? "dung" : c.ketQua === "sai" ? "sai" : ""}">${
        c.ketQua === "dung" ? "Đúng rồi!" : c.ketQua === "sai" ? "Chưa đúng, chạm từ để bỏ ra và xếp lại." : "&nbsp;"}</p>`;
  }

  /* ---------- KẾT QUẢ ---------- */
  function veKetQua() {
    const hop = $("#hop-ket-qua");
    hop.hidden = T.trangThai !== "KET_QUA";
    if (hop.hidden) return;
    const nv = T.nhiemVu;
    hop.innerHTML = `
      <div class="kq-icon">🏮</div>
      <h2>Xong nhiệm vụ "${nv.ten}"!</h2>
      <p class="kq-xu">+${T.xuVuaNhan} Xu · tổng <b>${T.xu}</b> Xu</p>
      <p class="kq-phu">Hôm nay ${T.homNay.so}/${TroChoi.LUAT.mucTieuNgay} nhiệm vụ · sai ${T.soSai} lần</p>
      <ol class="kq-on">${nv.luot.map(l => `<li>${veCau(l.npc.tu, "cua-npc nho", true)}<span class="kq-dich">${l.npc.viet}</span></li>`).join("")}</ol>
      <div class="kq-nut"><button type="button" class="nut-nhat" id="nut-choi-lai">Chơi lại</button>
      <button type="button" class="nut-do" id="nut-ve-pho">Nhiệm vụ khác</button></div>`;
  }

  /* ---------- VẼ TẤT CẢ ---------- */
  function ve() {
    veHud();
    veCanh();
    $("#bang-nhiem-vu").hidden = T.trangThai !== "BAT_DAU";
    if (T.trangThai === "BAT_DAU") veBangNhiemVu();
    veHoiThoai();
    veCauCuoi();
    veKetQua();
    $("#goi-y-nghia").hidden = true;
  }

  /* ---------- SỰ KIỆN ---------- */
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

  document.addEventListener("click", e => {
    const tuCham = e.target.closest(".tu.cham");
    if (tuCham) { hienGoiY(tuCham); return; }
    const nut = e.target.closest("button");
    if (!nut) { anGoiY(); return; }

    if (nut.dataset.batDau) { TroChoi.batDauNhiemVu(nut.dataset.batDau); return; }
    if (nut.id === "nut-xoa") { if (confirm("Xoá Xu và tiến độ đã lưu?")) TroChoi.xoaTienDo(); return; }
    if (nut.id === "nut-thoat" && T.trangThai === "BAT_DAU") { location.href = "index.html"; return; }
    if (nut.id === "nut-thoat" || nut.id === "nut-ra-pho" || nut.id === "nut-ve-pho" || nut.id === "nut-dong-hoi-thoai") { TroChoi.raPho(); return; }
    if (nut.id === "nut-choi-lai") { TroChoi.choiLai(); return; }
    if (nut.id === "nut-am") { TUY_CHON.am = !TUY_CHON.am; veHud(); return; }
    if (nut.id === "npc") { if (T.trangThai === "TRUOC_NPC") TroChoi.noiChuyen(); return; }

    if (nut.dataset.chon != null) {
      const i = +nut.dataset.chon;
      TroChoi.chon(i);
      if (TUY_CHON.am) AmThanh.tieng(!!T.luaChon[i].dung);
      return;
    }
    if (nut.dataset.xep != null) { TroChoi.chamTuCauCuoi(+nut.dataset.xep); phanHoiCauCuoi(); return; }
    if (nut.dataset.bo != null) { TroChoi.chamTuCauCuoi(+nut.dataset.bo); phanHoiCauCuoi(); return; }

    if (nut.dataset.lenh === "pinyin") { TUY_CHON.pinyin = !TUY_CHON.pinyin; ve(); return; }
    if (nut.dataset.lenh === "dich") { TUY_CHON[nut.dataset.khoa] = !TUY_CHON[nut.dataset.khoa]; ve(); return; }
    if (nut.dataset.lenh === "doc") {
      const khoa = nut.dataset.khoa;
      const tu = khoa === "dichNpc" ? TroChoi.luotHienTai().npc.tu : T.lichSu[T.lichSu.length - 1].tu;
      AmThanh.docCau(chuHan(tu)); return;
    }
    anGoiY();
  });

  function phanHoiCauCuoi() {
    const kq = T.cauCuoi && T.cauCuoi.ketQua;
    if (kq && TUY_CHON.am) AmThanh.tieng(kq === "dung");
  }

  /* phím tắt: E nói chuyện · 1/2/3 chọn · Esc ra phố */
  document.addEventListener("keydown", e => {
    if (e.key === "e" || e.key === "E") { if (T.trangThai === "TRUOC_NPC") TroChoi.noiChuyen(); }
    else if (["1", "2", "3"].includes(e.key) && T.trangThai === "CHO_CHON") {
      const i = +e.key - 1; if (T.luaChon[i]) { TroChoi.chon(i); if (TUY_CHON.am) AmThanh.tieng(!!T.luaChon[i].dung); }
    }
    else if (e.key === "Escape") { if (!$("#goi-y-nghia").hidden) anGoiY(); else if (T.trangThai !== "BAT_DAU") TroChoi.raPho(); }
  });

  /* đọc câu NPC khi NPC bắt đầu nói */
  let luotDaDoc = null;
  TroChoi.T.khiDoi = function () {
    ve();
    if (T.trangThai === "NPC_NOI" && TUY_CHON.am) {
      const khoa = T.nhiemVu.id + "#" + T.luot;
      if (luotDaDoc !== khoa) { luotDaDoc = khoa; AmThanh.docCau(chuHan(TroChoi.luotHienTai().npc.tu)); }
    }
  };

  /* khởi động */
  $("#tieu-de-bai").textContent = `${DU_LIEU.bai.the_gioi} · ${DU_LIEU.bai.cap}`;
  TroChoi.khoiDong();
})();
