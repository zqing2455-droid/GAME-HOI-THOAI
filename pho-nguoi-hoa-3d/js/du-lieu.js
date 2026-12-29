/* ============================================================
   DU-LIEU.JS — toàn bộ nội dung của bản mô phỏng "Phố người Hoa"
   ------------------------------------------------------------
   - TU: từ điển (chữ Hán → [pinyin, nghĩa]) dùng để tra khi chạm từng từ
   - Câu viết theo TỪ, cách nhau bằng dấu cách: "早上 好 ！ 吃 包子 吗 ？"
     Muốn ép pinyin cho một chỗ (biến điệu 一/不): "不/bú 要"
   - NHIEM_VU: 5 nhiệm vụ đúng như bảng trong video; "Mua bánh bao"
     là hội thoại chép nguyên từ video, 4 nhiệm vụ kia soạn cùng kiểu.
   - LAM_QUEN: 8 bài "Làm quen tiếng Trung" (Bài 2 chép theo video).
   ============================================================ */
window.DU_LIEU = (function () {

  const TU = {
    // chào hỏi, đại từ
    "你": ["nǐ", "bạn, cậu"], "您": ["nín", "ông/bà, ngài (kính trọng)"], "我": ["wǒ", "tôi"],
    "好": ["hǎo", "tốt; được"], "你好": ["nǐ hǎo", "xin chào"], "早上": ["zǎoshang", "buổi sáng"],
    "谢谢": ["xièxie", "cảm ơn"], "再见": ["zàijiàn", "tạm biệt"], "客气": ["kèqi", "khách sáo"],
    "欢迎": ["huānyíng", "hoan nghênh"], "请": ["qǐng", "mời"], "好的": ["hǎo de", "được, vâng"],
    "叫": ["jiào", "tên là, gọi là"], "名字": ["míngzi", "tên"], "什么": ["shénme", "gì, cái gì"],
    "是": ["shì", "là"], "不": ["bù", "không"], "吗": ["ma", "(trợ từ hỏi) …không?"],
    "的": ["de", "(trợ từ) của"], "很": ["hěn", "rất"], "也": ["yě", "cũng"],
    "有": ["yǒu", "có"], "要": ["yào", "muốn, cần, lấy"], "想": ["xiǎng", "muốn"],
    "喜欢": ["xǐhuan", "thích"], "给": ["gěi", "đưa cho"], "来": ["lái", "đến"], "去": ["qù", "đi"],
    "在": ["zài", "ở, tại"], "做": ["zuò", "làm"], "坐": ["zuò", "ngồi"], "等": ["děng", "chờ, đợi"],
    "一下": ["yíxià", "một chút"], "看": ["kàn", "xem, đọc"], "书": ["shū", "sách"],
    "吃": ["chī", "ăn"], "喝": ["hē", "uống"], "对": ["duì", "đúng"],
    // người, nơi
    "人": ["rén", "người"], "朋友": ["péngyou", "bạn, bạn bè"], "学生": ["xuésheng", "học sinh"],
    "家": ["jiā", "nhà"], "越南": ["Yuènán", "Việt Nam"], "北京": ["Běijīng", "Bắc Kinh"],
    "唐人街": ["Tángrénjiē", "Phố người Hoa"], "哪儿": ["nǎr", "đâu, ở đâu"],
    "小明": ["Xiǎo Míng", "Tiểu Minh (tên)"], "小陈": ["Xiǎo Chén", "Tiểu Trần (tên)"],
    "小青": ["Xiǎo Qīng", "Tiểu Thanh (tên)"], "阿琳": ["Ā Lín", "A Lâm (tên)"],
    "王阿姨": ["Wáng āyí", "cô Vương"], "李师傅": ["Lǐ shīfu", "bác Lý (thợ nấu)"],
    // ăn uống
    "包子": ["bāozi", "bánh bao"], "早饭": ["zǎofàn", "bữa sáng"], "好吃": ["hǎochī", "ngon (ăn)"],
    "好喝": ["hǎohē", "ngon (uống)"], "面": ["miàn", "mì"], "鸡蛋面": ["jīdànmiàn", "mì trứng"],
    "鸡蛋": ["jīdàn", "trứng gà"], "碗": ["wǎn", "bát; (lượng từ) bát"], "茶": ["chá", "trà"],
    "水": ["shuǐ", "nước"], "奶茶": ["nǎichá", "trà sữa"], "杯": ["bēi", "(lượng từ) cốc, ly"],
    "杯子": ["bēizi", "cái cốc"],
    // số, lượng, tiền
    "一": ["yī", "một"], "两": ["liǎng", "hai (trước lượng từ)"], "三": ["sān", "ba"],
    "六": ["liù", "sáu"], "八": ["bā", "tám"], "几": ["jǐ", "mấy"], "个": ["gè", "(lượng từ) cái"],
    "块": ["kuài", "đồng, tệ"], "钱": ["qián", "tiền"], "大": ["dà", "to, lớn"], "小": ["xiǎo", "nhỏ"],
    // thời gian, thời tiết
    "今天": ["jīntiān", "hôm nay"], "明天": ["míngtiān", "ngày mai"], "天气": ["tiānqì", "thời tiết"],
    "冷": ["lěng", "lạnh"], "热": ["rè", "nóng"], "下雨": ["xiàyǔ", "mưa"], "忙": ["máng", "bận"],
    "星期一": ["xīngqīyī", "thứ hai"], "星期二": ["xīngqī'èr", "thứ ba"]
  };

  /* "早上 好 ！ 吃 包子 吗 ？" → [{h, p, v}], dấu câu chỉ có h */
  function tachCau(chuoi) {
    return chuoi.trim().split(/\s+/).map((tk, i) => {
      let [h, ep] = tk.split("/");
      const d = TU[h];
      if (!d) return { h };
      let p = ep || d[0];
      if (i === 0) p = p.charAt(0).toUpperCase() + p.slice(1);
      return { h, p, v: d[1] };
    });
  }
  function cau(han, viet) { return { tu: tachCau(han), viet, han: han.replace(/\/[^\s]+/g, "").replace(/\s+/g, "") }; }
  function dung(han, viet) { return Object.assign(cau(han, viet), { dung: true }); }
  function sai(han, viet, giai_thich) { return Object.assign(cau(han, viet), { giai_thich }); }

  /* ---------- NHÂN VẬT (NPC) ---------- */
  const NPC = {
    "wang-ayi": { ten: "王阿姨", pinyin: "Wáng āyí", vai: "cô bán hàng ở cổng", ao: 0x8e3b5c, toc: 0x3a2a24, toc_bui: true, kinh: true },
    "li-shifu": { ten: "李师傅", pinyin: "Lǐ shīfu", vai: "chủ tiệm mì", ao: 0xffffff, toc: 0x222222, mu: 0xffffff },
    "xiao-qing": { ten: "小青", pinyin: "Xiǎo Qīng", vai: "bán trà sữa", ao: 0x2f9e7a, toc: 0x4a2f22, toc_dai: true },
    "xiao-chen": { ten: "小陈", pinyin: "Xiǎo Chén", vai: "chủ tiệm bánh bao", ao: 0xe8803a, toc: 0x5a3a2a, toc_bui: true, tap_de: true },
    "a-lin": { ten: "阿琳", pinyin: "Ā Lín", vai: "bạn hàng xóm", ao: 0xf2a7b5, toc: 0x2a1a14, toc_dai: true },
    // người đi đường (chào được, không có nhiệm vụ)
    "xiao-wang": { ten: "小王", pinyin: "Xiǎo Wáng", vai: "", ao: 0x3b6fd0, toc: 0x222222 },
    "lao-zhang": { ten: "老张", pinyin: "Lǎo Zhāng", vai: "", ao: 0x7a6a5a, toc: 0xdddddd }
  };

  /* lời chào khi bấm E với NPC không trong nhiệm vụ */
  const LOI_CHAO = [
    cau("你好 ！ 今天 天气 很 好 。", "Chào bạn! Hôm nay thời tiết đẹp quá."),
    cau("你好 ！ 你 吃 早饭 了 吗 ？", "Chào bạn! Bạn ăn sáng chưa?"),
    cau("你好 ！ 欢迎 来 唐人街 。", "Chào bạn! Hoan nghênh đến Phố người Hoa."),
    cau("你好 ！ 我 去 喝 奶茶 。", "Chào bạn! Mình đi uống trà sữa đây.")
  ];
  TU["了"] = ["le", "(trợ từ) đã, rồi"];
  LOI_CHAO[1] = cau("你好 ！ 你 吃 早饭 了 吗 ？", "Chào bạn! Bạn ăn sáng chưa?");

  /* ---------- ĐỊA ĐIỂM (toạ độ trong thế giới 3D) ----------
     x: âm = bên trái phố (tây), dương = bên phải (đông); z: âm = xa về phía cổng.
     kieu: "tiem" (có phòng trong), "ki-ot" (quầy ngoài phố), "ngoai" (đứng ngoài phố) */
  const DIA_DIEM = {
    "pho-chinh": { ten: "Phố chính", bien: "唐人街" },
    "cong": { ten: "Cổng Phố người Hoa", bien: "唐人街", kieu: "ngoai", vi_tri: [-2.2, -31] },
    "tiem-mi": { ten: "Tiệm mì", bien: "面馆", kieu: "tiem", ben: 1, z: 2, mau: 0xc8a06a, mai: 0x8e1c16,
      bang_gia: ["鸡蛋面 12元", "牛肉面 18元", "青菜面 10元", "茶 2元"], noi_that: "mi" },
    "quan-tra-sua": { ten: "Quán trà sữa", bien: "奶茶·鲜果茶", kieu: "ki-ot", ben: 1, z: 15, mau: 0x2f9e7a },
    "tiem-banh-bao": { ten: "Tiệm bánh bao", bien: "包子铺", kieu: "tiem", ben: -1, z: 0, mau: 0x6f6f6f, mai: 0x3a3a3a,
      bang_gia: ["肉包 2元", "菜包 2元", "豆沙包 1元", "豆浆 3元"], noi_that: "banh-bao" },
    "ghe-da": { ten: "Ghế đá", bien: "公园", kieu: "ngoai", vi_tri: [6.0, 8.7] }
  };

  /* các cửa hiệu khác chỉ để trang trí phố */
  const CUA_HIEU_PHU = [
    { bien: "书店", ben: -1, z: 11, mau: 0x2b2b2b, kieu: "sach" },
    { bien: "茶馆", ben: -1, z: -12, mau: 0x6b4a2a, mai: 0x2f6b52, cong: true },
    { bien: "饭店", ben: -1, z: -24, mau: 0xb8463a, mai: 0x8e1c16, cong: true },
    { bien: "电影院", ben: 1, z: -9, mau: 0xf0e6d2, mai: 0x8e1c16, cao: 3 },
    { bien: "灯笼铺", ben: 1, z: -22, mau: 0xd9b26a, mai: 0x8e1c16, cong: true }
  ];

  /* ---------- NHIỆM VỤ (đúng thứ tự bảng trong video) ---------- */
  const NHIEM_VU = [
    {
      id: "lam-quen-o-cong", ten: "Làm quen ở cổng", cap: "HSK 1", xu: 3, npc: "wang-ayi", dia_diem: "cong",
      luot: [
        { npc: cau("你好 ！ 你 叫 什么 名字 ？", "Chào cháu! Cháu tên là gì?"),
          lua_chon: [
            dung("您 好 ， 我 叫 小明 。", "Cháu chào cô, cháu tên là Tiểu Minh."),
            sai("我 是 越南 人 。", "Cháu là người Việt Nam.", "Cô hỏi tên (什么名字), không hỏi quê quán."),
            sai("我 有 一/yí 个 朋友 。", "Cháu có một người bạn.", "Cô hỏi tên, không hỏi chuyện bạn bè.")
          ] },
        { npc: cau("你 是 学生 吗 ？", "Cháu là học sinh à?"),
          lua_chon: [
            dung("是 ， 我 是 学生 。", "Vâng, cháu là học sinh."),
            sai("我 今天 很 忙 。", "Hôm nay cháu rất bận.", "Câu hỏi có 吗 thì trả lời 是 / 不是 trước."),
            sai("我 喜欢 北京 。", "Cháu thích Bắc Kinh.", "Cô hỏi có phải học sinh không, không hỏi thích gì.")
          ] },
        { npc: cau("欢迎 你 来 唐人街 ！", "Hoan nghênh cháu đến Phố người Hoa!"),
          lua_chon: [
            dung("谢谢 您 ！", "Cháu cảm ơn cô!"),
            sai("不/bú 客气 。", "Không có gì.", "不客气 là câu đáp lại lời cảm ơn; ở đây mình là người được chào đón nên phải cảm ơn."),
            sai("我 不/bù 来 。", "Cháu không đến.", "Cô đang chào đón, nói 'cháu không đến' là lạc đề.")
          ] }
      ]
    },
    {
      id: "goi-mi-trung", ten: "Gọi mì trứng", cap: "HSK 1", xu: 3, npc: "li-shifu", dia_diem: "tiem-mi",
      luot: [
        { npc: cau("你好 ！ 想 吃 什么 ？", "Chào cháu! Muốn ăn gì?"),
          lua_chon: [
            dung("我 要 一/yì 碗 鸡蛋面 。", "Cháu lấy một bát mì trứng."),
            sai("我 不/bù 喝 茶 。", "Cháu không uống trà.", "Bác hỏi ăn gì (吃什么), không hỏi uống."),
            sai("我 有 一/yí 个 鸡蛋 。", "Cháu có một quả trứng.", "Bác hỏi muốn ăn gì, không hỏi cháu có gì.")
          ] },
        { npc: cau("要 大 碗 吗 ？", "Lấy bát to không?"),
          lua_chon: [
            dung("要 ， 我 要 大 碗 。", "Dạ, cháu lấy bát to."),
            sai("我 有 三 个 碗 。", "Cháu có ba cái bát.", "Bác hỏi lấy bát to không, không hỏi cháu có mấy cái bát."),
            sai("面 很 好吃 。", "Mì ngon lắm.", "Chưa ăn mà đã khen, không trả lời câu hỏi 要…吗.")
          ] },
        { npc: cau("好 ， 请 坐 ， 等 一下 。", "Được, mời ngồi, chờ một chút."),
          lua_chon: [
            dung("好的 ， 谢谢 。", "Vâng, cảm ơn bác."),
            sai("我 不/bú 坐 。", "Cháu không ngồi.", "Bác mời ngồi chờ, nói không ngồi là lạc."),
            sai("我 要 水 。", "Cháu lấy nước.", "Chưa đáp lời mời ngồi mà đã gọi thêm thứ khác.")
          ] }
      ]
    },
    {
      id: "chon-do-uong", ten: "Chọn đồ uống", cap: "HSK 1", xu: 3, npc: "xiao-qing", dia_diem: "quan-tra-sua",
      luot: [
        { npc: cau("你好 ！ 喝 什么 ？", "Chào bạn! Uống gì?"),
          lua_chon: [
            dung("我 要 一/yì 杯 奶茶 。", "Mình lấy một cốc trà sữa."),
            sai("我 吃 面 。", "Mình ăn mì.", "Hỏi uống gì (喝什么), không hỏi ăn."),
            sai("我 有 杯子 。", "Mình có cốc.", "Hỏi uống gì, không hỏi mình có cốc hay không.")
          ] },
        { npc: cau("要 大 杯 吗 ？", "Lấy cốc to không?"),
          lua_chon: [
            dung("不/bú 要 ， 我 要 小 杯 。", "Không, mình lấy cốc nhỏ."),
            sai("我 喜欢 喝 水 。", "Mình thích uống nước.", "Hỏi cỡ cốc to hay nhỏ, không hỏi thích uống gì."),
            sai("我 要 三 个 。", "Mình lấy ba cái.", "Hỏi cỡ cốc, không hỏi số lượng.")
          ] },
        { npc: cau("一/yì 杯 奶茶 八 块 钱 。", "Một cốc trà sữa tám tệ."),
          lua_chon: [
            dung("给 您 八 块 。", "Gửi bạn tám tệ."),
            sai("奶茶 很 好喝 。", "Trà sữa ngon lắm.", "Người bán báo giá, mình phải trả tiền."),
            sai("我 有 八 个 朋友 。", "Mình có tám người bạn.", "八块 là tiền, không phải số bạn.")
          ] }
      ]
    },
    {
      id: "mua-banh-bao", ten: "Mua bánh bao", cap: "HSK 1", xu: 3, npc: "xiao-chen", dia_diem: "tiem-banh-bao",
      luot: [
        { npc: cau("早上 好 ！ 吃 包子 吗 ？", "Chào buổi sáng! Ăn bánh bao không?"),
          lua_chon: [
            dung("好 ， 我 要 包子 。", "Được, tôi lấy bánh bao."),
            sai("我 有 三 个 朋友 。", "Tôi có ba người bạn.", "Hỏi ăn bánh bao không, không hỏi bạn bè."),
            sai("我 在 家 做 早饭 。", "Tôi làm bữa sáng ở nhà.", "Đang ở tiệm, chủ tiệm hỏi có ăn không, không hỏi làm gì.")
          ] },
        { npc: cau("你 要 几 个 包子 ？", "Bạn lấy mấy cái bánh bao?"),
          lua_chon: [
            dung("我 要 三 个 。", "Tôi lấy ba cái."),
            sai("我 早上 吃 包子 。", "Buổi sáng tôi ăn bánh bao.", "Hỏi số lượng (几个), phải trả lời bằng số."),
            sai("包子 很 好吃 。", "Bánh bao ngon lắm.", "Khen ngon không trả lời mấy cái.")
          ] },
        { npc: cau("三 个 包子 六 块 钱 。", "Ba cái bánh bao sáu tệ."),
          lua_chon: [
            dung("给 您 六 块 ， 谢谢 。", "Gửi chị sáu tệ, cảm ơn."),
            sai("两 个 包子 六 块 ， 对 吗 ？", "Hai cái bánh bao sáu tệ, đúng không?", "Chị ấy nói ba cái, không phải hai cái."),
            sai("给 您 三 块 。", "Gửi chị ba tệ.", "Giá là sáu tệ, đưa ba tệ là thiếu.")
          ] }
      ]
    },
    {
      id: "hoi-chuyen-thoi-tiet", ten: "Hỏi chuyện thời tiết", cap: "HSK 1", xu: 3, npc: "a-lin", dia_diem: "ghe-da",
      luot: [
        { npc: cau("今天 天气 很 好 ！", "Hôm nay thời tiết đẹp quá!"),
          lua_chon: [
            dung("是 ， 今天 不/bù 冷 。", "Ừ, hôm nay không lạnh."),
            sai("我 今天 很 忙 。", "Hôm nay mình bận lắm.", "Đang nói chuyện thời tiết, không nói chuyện bận."),
            sai("我 喜欢 吃 包子 。", "Mình thích ăn bánh bao.", "Lạc sang chuyện ăn uống.")
          ] },
        { npc: cau("你 喜欢 今天 的 天气 吗 ？", "Bạn thích thời tiết hôm nay không?"),
          lua_chon: [
            dung("喜欢 ， 不/bù 冷 不/bú 热 。", "Thích, không lạnh không nóng."),
            sai("我 喜欢 吃 面 。", "Mình thích ăn mì.", "Hỏi thích thời tiết không, không hỏi thích ăn gì."),
            sai("今天 星期一 。", "Hôm nay thứ hai.", "Hỏi thích hay không, không hỏi thứ mấy.")
          ] },
        { npc: cau("明天 下雨 ， 你 去 哪儿 ？", "Mai mưa, bạn đi đâu?"),
          lua_chon: [
            dung("我 在 家 看 书 。", "Mình ở nhà đọc sách."),
            sai("我 喜欢 下雨 。", "Mình thích mưa.", "Hỏi đi đâu (哪儿), phải trả lời nơi chốn."),
            sai("明天 星期二 。", "Mai là thứ ba.", "Hỏi đi đâu, không hỏi ngày.")
          ] }
      ]
    }
  ];

  /* ---------- 8 BÀI "LÀM QUEN TIẾNG TRUNG" ----------
     Mỗi bài = nhiều trang; trang có tieu_de, giai_thich, the[] (chữ Hán, pinyin,
     "đọc gần như", nghĩa). Đường thanh điệu vẽ tự động từ dấu trong pinyin. */
  const LAM_QUEN = [
    { ten: "Tiếng Trung đọc thế nào", trang: [
      { tieu_de: "Chữ Hán không ghi âm", giai_thich: "Nhìn chữ Hán không đoán được cách đọc, nên người học dùng pinyin: chữ Latin ghi âm của từng chữ. Mỗi chữ Hán là một tiếng, giống một tiếng trong tiếng Việt.",
        the: [{ han: "你", py: "nǐ", doc: "ni", nghia: "bạn" }, { han: "好", py: "hǎo", doc: "hảo", nghia: "tốt" }, { han: "我", py: "wǒ", doc: "ủa", nghia: "tôi" }] },
      { tieu_de: "Một tiếng có ba phần", giai_thich: "Phụ âm đầu (m), vần (a) và thanh (dấu trên nguyên âm). Thanh làm đổi nghĩa, nên pinyin luôn mang dấu.",
        the: [{ han: "妈", py: "mā", doc: "ma", nghia: "mẹ" }, { han: "马", py: "mǎ", doc: "mả", nghia: "ngựa" }, { han: "茶", py: "chá", doc: "chá", nghia: "trà" }] }
    ] },
    { ten: "Bốn thanh", trang: [
      { tieu_de: "Cùng âm, khác nghĩa", giai_thich: "Thử nói \"ma\" rồi \"má\" trong tiếng Việt. Giọng đi ngang hay đi lên có thể làm đổi nghĩa. Cách giọng đi cao hay thấp trong một tiếng gọi là thanh. Nghe hai tiếng mai này xem.",
        the: [{ han: "买", py: "mǎi", doc: "mài", nghia: "mua" }, { han: "卖", py: "mài", doc: "mái", nghia: "bán" }] },
      { tieu_de: "Thanh 1: giữ cao và ngang", giai_thich: "Dấu ngang trên ā giống một đường thẳng. Đọc gần như tiếng Việt không dấu, nhưng giữ giọng cao hơn một chút và kéo dài đều. Dùng ngón tay vạch một đường ngang khi nói.",
        the: [{ han: "猫", py: "māo", doc: "mao", nghia: "mèo" }, { han: "三", py: "sān", doc: "xan", nghia: "số ba" }] },
      { tieu_de: "Thanh 2: đi lên như hỏi", giai_thich: "Dấu sắc trên á. Giọng bắt đầu ở giữa rồi đi lên, giống khi tiếng Việt hỏi lại \"hả?\". Vạch một đường chéo lên.",
        the: [{ han: "茶", py: "chá", doc: "chá", nghia: "trà" }, { han: "人", py: "rén", doc: "rấn", nghia: "người" }] },
      { tieu_de: "Thanh 3: xuống rồi lên", giai_thich: "Dấu ˇ trên ǎ. Giọng hạ thấp rồi mới ngoi lên, gần dấu hỏi tiếng Việt nhưng trũng sâu hơn. Khi đứng trước một thanh 3 khác, chỉ đọc nửa đầu đi lên: 你好 đọc như ní hǎo.",
        the: [{ han: "你", py: "nǐ", doc: "nỉ", nghia: "bạn" }, { han: "好", py: "hǎo", doc: "hảo", nghia: "tốt" }] },
      { tieu_de: "Thanh 4: rơi mạnh, dứt khoát", giai_thich: "Dấu huyền trên à. Giọng bắt đầu cao rồi rơi thẳng xuống, ngắn và mạnh, như tiếng Việt quát \"Này!\". Vạch một đường chéo xuống.",
        the: [{ han: "是", py: "shì", doc: "sự", nghia: "là" }, { han: "四", py: "sì", doc: "sự", nghia: "số bốn" }, { han: "卖", py: "mài", doc: "mái", nghia: "bán" }] }
    ] },
    { ten: "Âm giống tiếng Việt và âm bật hơi", trang: [
      { tieu_de: "b d g: như b đ g tiếng Việt", giai_thich: "Ba âm này không bật hơi: đặt tay trước miệng, nói mà không thấy hơi phả ra. Đọc gần như b, đ, g của tiếng Việt.",
        the: [{ han: "爸", py: "bà", doc: "pa", nghia: "bố" }, { han: "大", py: "dà", doc: "ta", nghia: "to" }, { han: "哥", py: "gē", doc: "cưa", nghia: "anh trai" }] },
      { tieu_de: "p t k: bật hơi mạnh", giai_thich: "Cùng vị trí với b d g nhưng phải thở mạnh ra khi phát âm. Đặt tờ giấy trước miệng: nói đúng thì giấy bay. Người Việt hay quên bật hơi, nên 怕 và 爸 nghe giống nhau.",
        the: [{ han: "怕", py: "pà", doc: "p-hà", nghia: "sợ" }, { han: "他", py: "tā", doc: "t-ha", nghia: "anh ấy" }, { han: "看", py: "kàn", doc: "k-han", nghia: "xem" }] }
    ] },
    { ten: "Âm tiếng Việt không có", trang: [
      { tieu_de: "zh ch sh r: uốn lưỡi", giai_thich: "Cong đầu lưỡi lên vòm miệng rồi mới phát âm. Tiếng Việt không có âm này, nên tập chậm: tr của miền Nam là gợi ý gần nhất.",
        the: [{ han: "中", py: "zhōng", doc: "trung", nghia: "giữa, Trung" }, { han: "吃", py: "chī", doc: "trư", nghia: "ăn" }, { han: "是", py: "shì", doc: "sự", nghia: "là" }, { han: "人", py: "rén", doc: "rấn", nghia: "người" }] },
      { tieu_de: "j q x: lưỡi dẹt, như cười", giai_thich: "Kéo khoé miệng ra như đang cười, đầu lưỡi chạm răng dưới. j gần \"ch\", q là j bật hơi, x gần \"x\" nhưng nhẹ hơn.",
        the: [{ han: "鸡", py: "jī", doc: "chi", nghia: "gà" }, { han: "七", py: "qī", doc: "ch-hi", nghia: "số bảy" }, { han: "谢", py: "xiè", doc: "xiê", nghia: "cảm ơn" }] },
      { tieu_de: "z c s: lưỡi thẳng", giai_thich: "Đầu lưỡi chạm chân răng trên, không cong. z gần \"ch\" nhẹ, c là z bật hơi, s như \"x\".",
        the: [{ han: "字", py: "zì", doc: "tsự", nghia: "chữ" }, { han: "菜", py: "cài", doc: "ts-hai", nghia: "rau, món ăn" }, { han: "三", py: "sān", doc: "xan", nghia: "số ba" }] }
    ] },
    { ten: "Phần vần", trang: [
      { tieu_de: "ao ou ei: kết thúc bằng âm lướt", giai_thich: "Đọc nguyên âm đầu rõ, rồi lướt sang âm sau: ao như \"ao\", ou như \"âu\", ei như \"ây\".",
        the: [{ han: "好", py: "hǎo", doc: "hảo", nghia: "tốt" }, { han: "走", py: "zǒu", doc: "tsẩu", nghia: "đi" }, { han: "谁", py: "shéi", doc: "sấy", nghia: "ai" }] },
      { tieu_de: "an ang en eng: mũi trước, mũi sau", giai_thich: "an/en đóng lưỡi ở răng như \"an\", \"ân\"; ang/eng đóng ở cuống họng như \"ang\", \"âng\". Người Việt phân biệt được vì tiếng Việt có cả hai.",
        the: [{ han: "三", py: "sān", doc: "xan", nghia: "số ba" }, { han: "忙", py: "máng", doc: "máng", nghia: "bận" }, { han: "门", py: "mén", doc: "mấn", nghia: "cửa" }, { han: "冷", py: "lěng", doc: "lẩng", nghia: "lạnh" }] },
      { tieu_de: "ü: tròn môi nói i", giai_thich: "Đặt miệng như nói \"u\" nhưng lưỡi ở vị trí \"i\". Sau j q x, ü viết thành u nhưng vẫn đọc ü.",
        the: [{ han: "女", py: "nǚ", doc: "nuỷ", nghia: "nữ" }, { han: "去", py: "qù", doc: "ch-huy", nghia: "đi" }] }
    ] },
    { ten: "Đếm 1–10 và nói liền", trang: [
      { tieu_de: "Một đến năm", giai_thich: "Nghe từng số rồi nhẩm theo. Chú ý 四 (sì) thanh 4 rơi mạnh và 五 (wǔ) thanh 3 trũng.",
        the: [{ han: "一", py: "yī", doc: "i", nghia: "1" }, { han: "二", py: "èr", doc: "ơ", nghia: "2" }, { han: "三", py: "sān", doc: "xan", nghia: "3" }, { han: "四", py: "sì", doc: "sự", nghia: "4" }, { han: "五", py: "wǔ", doc: "ủ", nghia: "5" }] },
      { tieu_de: "Sáu đến mười", giai_thich: "九 (jiǔ) đọc \"chiểu\", 十 (shí) uốn lưỡi.",
        the: [{ han: "六", py: "liù", doc: "liêu", nghia: "6" }, { han: "七", py: "qī", doc: "ch-hi", nghia: "7" }, { han: "八", py: "bā", doc: "pa", nghia: "8" }, { han: "九", py: "jiǔ", doc: "chiểu", nghia: "9" }, { han: "十", py: "shí", doc: "sứ", nghia: "10" }] },
      { tieu_de: "Nói liền với lượng từ", giai_thich: "Số luôn đi với lượng từ rồi mới tới danh từ: 三个包子 = ba cái bánh bao. Tiền thì đếm bằng 块.",
        the: [{ han: "三个包子", py: "sān ge bāozi", doc: "", nghia: "ba cái bánh bao" }, { han: "六块钱", py: "liù kuài qián", doc: "", nghia: "sáu tệ" }, { han: "一杯奶茶", py: "yì bēi nǎichá", doc: "", nghia: "một cốc trà sữa" }] }
    ] },
    { ten: "Chữ Hán viết thế nào", trang: [
      { tieu_de: "Nét cơ bản", giai_thich: "Chữ Hán ghép từ các nét: ngang 一, sổ 丨, phẩy 丿, chấm 丶, mác ㇏. Viết nét trước rồi mới ghép thành chữ.",
        the: [{ han: "一", py: "yī", doc: "", nghia: "nét ngang: số một" }, { han: "十", py: "shí", doc: "", nghia: "ngang rồi sổ: số mười" }, { han: "人", py: "rén", doc: "", nghia: "phẩy rồi mác: người" }] },
      { tieu_de: "Thứ tự nét", giai_thich: "Trên trước dưới sau, trái trước phải sau, ngang trước sổ sau. Chữ có khung thì viết khung trước, đóng nét dưới cùng sau.",
        the: [{ han: "口", py: "kǒu", doc: "", nghia: "miệng: sổ, ngang gập, ngang đóng" }, { han: "日", py: "rì", doc: "", nghia: "mặt trời: khung trước, nét giữa, nét đóng" }, { han: "好", py: "hǎo", doc: "", nghia: "tốt: 女 bên trái rồi 子 bên phải" }] }
    ] },
    { ten: "Câu đầu tiên của bạn", trang: [
      { tieu_de: "Chào và giới thiệu tên", giai_thich: "Hai câu đủ để bắt chuyện với bất kỳ ai trên phố. 你好 đọc ní hǎo (hai thanh 3 đi liền).",
        the: [{ han: "你好！", py: "nǐ hǎo", doc: "", nghia: "Xin chào!" }, { han: "我叫小明。", py: "wǒ jiào Xiǎo Míng", doc: "", nghia: "Tôi tên là Tiểu Minh." }] },
      { tieu_de: "Cảm ơn và tạm biệt", giai_thich: "Nói xong việc thì cảm ơn và chào tạm biệt. Thử dùng ngay với 王阿姨 ở cổng.",
        the: [{ han: "谢谢！", py: "xièxie", doc: "", nghia: "Cảm ơn!" }, { han: "再见！", py: "zàijiàn", doc: "", nghia: "Tạm biệt!" }] }
    ] }
  ];

  /* ---------- NGỮ PHÁP (menu Khám phá) ---------- */
  const NGU_PHAP = [
    { ten: "Câu hỏi 吗", mo_ta: "Thêm 吗 vào cuối câu kể để thành câu hỏi có/không.", vd: cau("你 是 学生 吗 ？", "Bạn là học sinh à?") },
    { ten: "Hỏi 什么 / 几 / 哪儿", mo_ta: "Từ để hỏi đứng đúng chỗ của thứ cần hỏi, không đảo trật tự.", vd: cau("你 要 几 个 包子 ？", "Bạn lấy mấy cái bánh bao?") },
    { ten: "Số + lượng từ + danh từ", mo_ta: "Số không đứng trực tiếp trước danh từ; 两 dùng thay 二 trước lượng từ.", vd: cau("两 个 包子 六 块 。", "Hai cái bánh bao sáu tệ.") },
    { ten: "Phủ định 不", mo_ta: "不 đứng trước động từ hoặc tính từ. Trước thanh 4 đọc bú.", vd: cau("今天 不/bù 冷 不/bú 热 。", "Hôm nay không lạnh không nóng.") },
    { ten: "很 + tính từ", mo_ta: "Tính từ làm vị ngữ thường có 很 đứng trước, 很 ở đây không nhấn mạnh.", vd: cau("今天 天气 很 好 。", "Hôm nay thời tiết đẹp.") }
  ];

  return { TU, tachCau, cau, NPC, LOI_CHAO, DIA_DIEM, CUA_HIEU_PHU, NHIEM_VU, LAM_QUEN, NGU_PHAP,
    the_gioi: "Phố người Hoa", muc_tieu_ngay: 3 };
})();
