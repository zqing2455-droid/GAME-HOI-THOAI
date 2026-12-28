# Bảng soát câu mồi · 15 nhiệm vụ (28/12/2026)

Mỗi lượt: câu NPC → **✓ câu đúng** → hai câu mồi ✗ kèm lý do sai hiện trong game khi học viên chọn nhầm.
Dòng có 🔧 là chỗ em đã sửa sau khi soát (lý do ghi cuối bảng). Cô sửa gì thì ghi thẳng vào `kich-ban.py` rồi chạy `python3 sinh-game.py`.

## Bài 1 · Chào Tiểu Ngữ · NPC 小语 (trợ giảng AI) · Lớp học

| Lượt | NPC nói | ✓ Đúng | ✗ Mồi 1 → lý do | ✗ Mồi 2 → lý do |
|---|---|---|---|---|
| 1 | 你好！<br><small>Chào bạn!</small> | 你好，小语！<br><small>Chào Tiểu Ngữ!</small> | 🔧 谢谢！<br><small>Cảm ơn!</small><br>→ Tiểu Ngữ đang chào, mình phải chào lại. | 再见！<br><small>Tạm biệt!</small><br>→ Mới gặp đã tạm biệt là không hợp. |
| 2 | 🔧 谢谢！<br><small>Cảm ơn!</small> | 不客气！<br><small>Không có gì!</small> | 🔧 您好！<br><small>Chào ngài!</small><br>→ Tiểu Ngữ cảm ơn thì đáp 不客气, không chào lại. | 老师，再见！<br><small>Chào cô, tạm biệt!</small><br>→ Tiểu Ngữ không phải cô giáo, và chưa phải lúc tạm biệt. |
| 3 | 同学们，再见！<br><small>Tạm biệt các bạn!</small> | 小语，再见！<br><small>Tạm biệt Tiểu Ngữ!</small> | 你们好！<br><small>Chào các bạn!</small><br>→ Tiểu Ngữ chào tạm biệt, phải đáp 再见. | 不客气！<br><small>Không có gì!</small><br>→ 不客气 chỉ dùng khi người khác cảm ơn. |

## Bài 2 · Làm quen ở sân trường · NPC 白家月 (bạn cùng trường) · Sân trường

| Lượt | NPC nói | ✓ Đúng | ✗ Mồi 1 → lý do | ✗ Mồi 2 → lý do |
|---|---|---|---|---|
| 1 | 你好，安妮！<br><small>Chào cậu, Annie!</small> | 你好！我不是安妮，我叫李文。<br><small>Chào cậu! Mình không phải Annie, mình tên Lý Văn.</small> | 🔧 你好！我是安妮。<br><small>Chào cậu! Mình là Annie.</small><br>→ Mình không phải Annie, nói thế là nhận nhầm luôn. | 谢谢！<br><small>Cảm ơn!</small><br>→ Chưa có gì để cảm ơn. |
| 2 | 对不起！你叫什么名字？<br><small>Xin lỗi nhé! Cậu tên là gì?</small> | 没关系！我叫李文。<br><small>Không sao! Mình tên Lý Văn.</small> | 🔧 我也很高兴。<br><small>Mình cũng rất vui.</small><br>→ Chưa ai nói vui cả; bạn ấy đang xin lỗi và hỏi tên. | 再见！<br><small>Tạm biệt!</small><br>→ Đang được hỏi tên, chưa phải lúc tạm biệt. |
| 3 | 很高兴认识你。<br><small>Rất vui được quen cậu.</small> | 认识你我也很高兴。<br><small>Quen được cậu mình cũng rất vui.</small> | 不客气！<br><small>Không có gì!</small><br>→ Bạn ấy không cảm ơn, nên không đáp 不客气. | 我不是李文。<br><small>Mình không phải Lý Văn.</small><br>→ Mình chính là Lý Văn mà. |

## Bài 3 · Xem ảnh với Annie · NPC 安妮 (bạn cùng lớp) · Lớp học

| Lượt | NPC nói | ✓ Đúng | ✗ Mồi 1 → lý do | ✗ Mồi 2 → lý do |
|---|---|---|---|---|
| 1 | 你是哪国人？<br><small>Cậu là người nước nào?</small> | 我是越南人。<br><small>Mình là người Việt Nam.</small> | 她是中国人。<br><small>Cô ấy là người Trung Quốc.</small><br>→ Annie hỏi CẬU (你), không hỏi cô ấy. | 🔧 我是老师。<br><small>Mình là giáo viên.</small><br>→ Hỏi người nước nào, không hỏi làm nghề gì. |
| 2 | 这是谁？<br><small>Đây là ai vậy?</small> | 这是我的中文老师。<br><small>Đây là cô giáo tiếng Trung của mình.</small> | 这是中国。<br><small>Đây là Trung Quốc.</small><br>→ 谁 hỏi NGƯỜI, không hỏi nước. | 我也是越南人。<br><small>Mình cũng là người Việt Nam.</small><br>→ Không trả lời câu hỏi đây là ai. |
| 3 | 你的老师是哪国人？<br><small>Cô giáo cậu là người nước nào?</small> | 她是中国人。<br><small>Cô ấy là người Trung Quốc.</small> | 她很忙。<br><small>Cô ấy rất bận.</small><br>→ Hỏi quốc tịch, không hỏi bận hay không. | 我不是老师。<br><small>Mình không phải giáo viên.</small><br>→ Annie hỏi về cô giáo của cậu, không hỏi cậu. |

## Bài 4 · Chuyện gia đình ở công ty · NPC 杨同乐 (đồng nghiệp) · Công ty

| Lượt | NPC nói | ✓ Đúng | ✗ Mồi 1 → lý do | ✗ Mồi 2 → lý do |
|---|---|---|---|---|
| 1 | 你家有几口人？<br><small>Nhà cậu có mấy người?</small> | 我家有四口人。<br><small>Nhà mình có bốn người.</small> | 我有二十个学生。<br><small>Mình có hai mươi học sinh.</small><br>→ Hỏi số người trong NHÀ, không hỏi học sinh. | 他今年五岁。<br><small>Cậu ấy năm nay năm tuổi.</small><br>→ Hỏi mấy người, không hỏi tuổi. |
| 2 | 你有哥哥吗？<br><small>Cậu có anh trai không?</small> | 我没有哥哥，我有一个妹妹。<br><small>Mình không có anh trai, mình có một em gái.</small> | 我家有四口人。<br><small>Nhà mình có bốn người.</small><br>→ Câu này đã trả lời rồi; bây giờ hỏi có anh trai không. | 🔧 我有一个儿子。<br><small>Mình có một con trai.</small><br>→ Hỏi có ANH TRAI không, không hỏi con. |
| 3 | 你妹妹多大？<br><small>Em gái cậu bao nhiêu tuổi?</small> | 她今年十二岁。<br><small>Em ấy năm nay mười hai tuổi.</small> | 我今年十二岁。<br><small>Mình năm nay mười hai tuổi.</small><br>→ Hỏi tuổi EM GÁI, không hỏi tuổi cậu. | 她是我妹妹。<br><small>Cô ấy là em gái mình.</small><br>→ Không nói tuổi. |

## Bài 5 · Hôm nay nghỉ làm · NPC 王一雪 (đồng nghiệp) · Công ty

| Lượt | NPC nói | ✓ Đúng | ✗ Mồi 1 → lý do | ✗ Mồi 2 → lý do |
|---|---|---|---|---|
| 1 | 今天几号？<br><small>Hôm nay ngày mấy?</small> | 今天九月八号。<br><small>Hôm nay mùng 8 tháng 9.</small> | 今天星期日。<br><small>Hôm nay chủ nhật.</small><br>→ 几号 hỏi NGÀY trong tháng, không hỏi thứ. | 今天我休息。<br><small>Hôm nay mình nghỉ.</small><br>→ Không trả lời ngày mấy. |
| 2 | 你会做饭吗？<br><small>Cậu biết nấu ăn không?</small> | 我会做面条儿和饺子。<br><small>Mình biết làm mì và sủi cảo.</small> | 我不太忙。<br><small>Mình không bận lắm.</small><br>→ Hỏi biết nấu ăn không, không hỏi bận. | 🔧 我今天休息。<br><small>Hôm nay mình nghỉ.</small><br>→ Hỏi biết nấu ăn không, không hỏi hôm nay làm gì. |
| 3 | 这是你的新电脑吗？<br><small>Đây là máy tính mới của cậu à?</small> | 是的，我很喜欢它。<br><small>Đúng rồi, mình rất thích nó.</small> | 不是，这是饺子。<br><small>Không, đây là sủi cảo.</small><br>→ Đang chỉ vào máy tính, không phải sủi cảo. | 我星期天休息。<br><small>Chủ nhật mình nghỉ.</small><br>→ Không trả lời câu hỏi về máy tính. |

## Bài 6 · Xin số điện thoại · NPC 白家月 (bạn cùng trường) · Sân trường

| Lượt | NPC nói | ✓ Đúng | ✗ Mồi 1 → lý do | ✗ Mồi 2 → lý do |
|---|---|---|---|---|
| 1 | 你的手机号是多少？<br><small>Số điện thoại của cậu là bao nhiêu?</small> | 我的手机号是13552721160。<br><small>Số của mình là 13552721160.</small> | 我的手机很新。<br><small>Điện thoại mình rất mới.</small><br>→ Hỏi SỐ điện thoại, không hỏi điện thoại mới hay cũ. | 我想买手机。<br><small>Mình muốn mua điện thoại.</small><br>→ Không trả lời số điện thoại. |
| 2 | 明天你去哪儿？<br><small>Mai cậu đi đâu?</small> | 我想去超市买东西。<br><small>Mình muốn đi siêu thị mua đồ.</small> | 🔧 我想买牛奶。<br><small>Mình muốn mua sữa.</small><br>→ Hỏi đi ĐÂU (哪儿), câu này lại nói mua GÌ. | 我明天不忙。<br><small>Mai mình không bận.</small><br>→ Không nói đi đâu. |
| 3 | 你去超市买什么？<br><small>Cậu đi siêu thị mua gì?</small> | 我想买些牛奶和包子。<br><small>Mình muốn mua ít sữa và bánh bao.</small> | 我坐出租车去。<br><small>Mình đi taxi.</small><br>→ Hỏi mua GÌ, không hỏi đi bằng gì. | 超市非常好看。<br><small>Siêu thị rất đẹp.</small><br>→ Không nói mua gì. |

## Bài 7 · Hẹn đi xem phim · NPC 李文 (bạn cùng trường) · Sân trường

| Lượt | NPC nói | ✓ Đúng | ✗ Mồi 1 → lý do | ✗ Mồi 2 → lý do |
|---|---|---|---|---|
| 1 | 现在几点？<br><small>Bây giờ mấy giờ rồi?</small> | 早上八点四十。<br><small>8 giờ 40 sáng.</small> | 我上午有课。<br><small>Buổi sáng mình có tiết.</small><br>→ Hỏi MẤY GIỜ, cần nói giờ. | 🔧 我现在在家。<br><small>Bây giờ mình đang ở nhà.</small><br>→ Hỏi mấy giờ, không hỏi ở đâu. |
| 2 | 下午我想去电影院看电影，你去吗？<br><small>Chiều mình muốn ra rạp xem phim, cậu đi không?</small> | 我不想去，下午还有事。<br><small>Mình không muốn đi, chiều còn có việc.</small> | 我在家里呢。<br><small>Mình đang ở nhà.</small><br>→ Hỏi có đi không, cần trả lời đi hay không đi. | 我八点下班。<br><small>Tám giờ mình tan ca.</small><br>→ Không trả lời có đi xem phim không. |
| 3 | 好的。明天呢？<br><small>Được thôi. Thế mai thì sao?</small> | 我明天下午两点还上课呢，四点半下课。<br><small>Mai hai giờ chiều mình còn có tiết, bốn rưỡi mới tan.</small> | 现在三点。<br><small>Bây giờ ba giờ.</small><br>→ Hỏi về NGÀY MAI, không hỏi giờ bây giờ. | 🔧 明天星期六。<br><small>Mai là thứ bảy.</small><br>→ Hỏi mai có đi xem phim được không, không hỏi mai thứ mấy. |

## Bài 8 · Con mèo ở đâu? · NPC 陈天中 (bạn cùng lớp) · Nhà cô Vương

| Lượt | NPC nói | ✓ Đúng | ✗ Mồi 1 → lý do | ✗ Mồi 2 → lý do |
|---|---|---|---|---|
| 1 | 房间外有一只小猫，它在哪儿呢？<br><small>Ngoài phòng có một con mèo con, nó ở đâu thế?</small> | 它在桌子下呢。<br><small>Nó ở dưới gầm bàn đấy.</small> | 它真漂亮！<br><small>Nó xinh thật!</small><br>→ Hỏi Ở ĐÂU, cần nói vị trí. | 我在学校。<br><small>Mình ở trường.</small><br>→ Hỏi con mèo (它), không hỏi cậu. |
| 2 | 我们明天在哪儿见呢？<br><small>Mai mình gặp nhau ở đâu đây?</small> | 在学校书店前见吧。<br><small>Gặp ở trước hiệu sách của trường nhé.</small> | 我在学校吃午饭。<br><small>Mình ăn trưa ở trường.</small><br>→ Không hẹn chỗ gặp. | 下午两点见吧。<br><small>Hai giờ chiều gặp nhé.</small><br>→ Hỏi Ở ĐÂU, không hỏi mấy giờ. |
| 3 | 下午两点你能到吗？<br><small>Hai giờ chiều cậu tới được không?</small> | 我能到。<br><small>Mình tới được.</small> | 书店在学校前。<br><small>Hiệu sách ở trước trường.</small><br>→ Hỏi tới được không, cần trả lời được hay không. | 🔧 我没看见。<br><small>Mình không nhìn thấy.</small><br>→ Chưa ai hỏi thấy gì; đang hỏi cậu tới được không. |

## Bài 9 · Kế hoạch thứ bảy · NPC 杨同乐 (đồng nghiệp) · Văn phòng

| Lượt | NPC nói | ✓ Đúng | ✗ Mồi 1 → lý do | ✗ Mồi 2 → lý do |
|---|---|---|---|---|
| 1 | 明天星期六，你做什么？<br><small>Mai thứ bảy rồi, cậu làm gì?</small> | 我白天在家里读书，晚上和朋友去唱歌。<br><small>Ban ngày mình ở nhà đọc sách, tối đi hát với bạn.</small> | 明天星期六。<br><small>Mai là thứ bảy.</small><br>→ Người ta vừa nói rồi; hỏi cậu LÀM GÌ. | 🔧 我喜欢星期六。<br><small>Mình thích thứ bảy.</small><br>→ Hỏi LÀM GÌ, không hỏi thích hay không. |
| 2 | 学校前边有一家电影院，我们晚上去看电影吧。<br><small>Trước trường có một rạp phim, tối mình đi xem phim nhé.</small> | 好！我们七点在电影院外边见。<br><small>Được! Bảy giờ mình gặp nhau ở ngoài rạp.</small> | 学校前边有书店。<br><small>Trước trường có hiệu sách.</small><br>→ Người ta rủ đi xem phim, cần nhận lời hoặc từ chối. | 我在家里看电视。<br><small>Mình xem tivi ở nhà.</small><br>→ Không trả lời lời rủ. |
| 3 | 椅子上有一本书，是你的吗？<br><small>Trên ghế có một quyển sách, của cậu à?</small> | 是我的书，谢谢！<br><small>Sách của mình, cảm ơn cậu!</small> | 我有一只小狗。<br><small>Mình có một con chó.</small><br>→ Hỏi về quyển sách. | 我明天在学校学习。<br><small>Mai mình học ở trường.</small><br>→ Không trả lời sách có phải của cậu không. |

## Bài 10 · Mua táo ở chợ · NPC 售货员 (người bán hàng) · Chợ

| Lượt | NPC nói | ✓ Đúng | ✗ Mồi 1 → lý do | ✗ Mồi 2 → lý do |
|---|---|---|---|---|
| 1 | 您想买什么？<br><small>Chị muốn mua gì ạ?</small> | 我想买两斤苹果。<br><small>Tôi muốn mua hai cân táo.</small> | 这儿的水果真不少！<br><small>Hoa quả ở đây nhiều thật!</small><br>→ Người bán hỏi mua GÌ, cần nói món muốn mua. | 我没有钱。<br><small>Tôi không có tiền.</small><br>→ Không nói muốn mua gì. |
| 2 | 苹果三块五一斤，这些七块钱。<br><small>Táo ba đồng rưỡi một cân, chỗ này bảy đồng.</small> | 好的，这儿的苹果真便宜！<br><small>Được, táo ở đây rẻ thật!</small> | 我想买杯子。<br><small>Tôi muốn mua cốc.</small><br>→ Đang mua táo, người bán vừa nói giá. | 这件衣服一百元。<br><small>Cái áo này một trăm đồng.</small><br>→ Lạc đề: đang mua táo. |
| 3 | 您还买杯子吗？五块钱一个。<br><small>Chị mua thêm cốc không? Năm đồng một cái.</small> | 好，我买一个。<br><small>Được, tôi lấy một cái.</small> | 苹果很好吃。<br><small>Táo rất ngon.</small><br>→ Hỏi có lấy cốc không, cần trả lời có hay không. | 🔧 杯子真好看！<br><small>Cốc đẹp thật!</small><br>→ Khen cốc đẹp nhưng không nói có mua hay không. |

## Bài 11 · Tìm nhà hàng · NPC 王一飞 (cô giáo) · Nhà hàng

| Lượt | NPC nói | ✓ Đúng | ✗ Mồi 1 → lý do | ✗ Mồi 2 → lý do |
|---|---|---|---|---|
| 1 | 你什么时候能到饭店？<br><small>Khi nào em tới nhà hàng được?</small> | 还不知道，我正在找呢。<br><small>Chưa biết ạ, em đang tìm.</small> | 饭店的菜很好吃。<br><small>Món ăn nhà hàng rất ngon.</small><br>→ Hỏi KHI NÀO tới, không hỏi món ăn. | 🔧 我读大学呢。<br><small>Em đang học đại học.</small><br>→ Hỏi khi nào tới, không hỏi em học gì. |
| 2 | 你开车没开车？<br><small>Em có lái xe không?</small> | 我没开车，坐车呢。<br><small>Em không lái xe, đang đi xe ạ.</small> | 车在超市后边。<br><small>Xe ở phía sau siêu thị.</small><br>→ Hỏi em có lái xe không, cần trả lời có hay không. | 🔧 我想睡觉。<br><small>Em muốn ngủ.</small><br>→ Hỏi có lái xe không; muốn ngủ thì không liên quan. |
| 3 | 你还在读大学吗？<br><small>Em vẫn đang học đại học à?</small> | 对，我读大学呢，还是大学生。<br><small>Vâng, em đang học đại học, vẫn là sinh viên.</small> | 我弟弟还在睡觉。<br><small>Em trai em vẫn đang ngủ.</small><br>→ Hỏi EM, không hỏi em trai. | 大学在哪里？<br><small>Trường đại học ở đâu?</small><br>→ Không trả lời câu hỏi, lại hỏi ngược. |

## Bài 12 · Đi khám bệnh · NPC 胡医生 (bác sĩ) · Bệnh viện

| Lượt | NPC nói | ✓ Đúng | ✗ Mồi 1 → lý do | ✗ Mồi 2 → lý do |
|---|---|---|---|---|
| 1 | 你觉得怎么样？<br><small>Anh thấy thế nào?</small> | 我病了，我很冷。<br><small>Tôi bị ốm, tôi thấy lạnh lắm.</small> | 今天下雪了。<br><small>Hôm nay tuyết rơi.</small><br>→ Bác sĩ hỏi người bệnh thấy thế nào, không hỏi thời tiết. | 天气很好。<br><small>Thời tiết rất đẹp.</small><br>→ Không nói về bệnh. |
| 2 | 吃一点儿药，今天休息半天吧。<br><small>Uống chút thuốc, hôm nay nghỉ nửa ngày nhé.</small> | 好的，谢谢医生。<br><small>Vâng, cảm ơn bác sĩ.</small> | 我不想喝水。<br><small>Tôi không muốn uống nước.</small><br>→ Bác sĩ dặn uống thuốc và nghỉ, chưa nói tới nước. | 🔧 昨天下雨了。<br><small>Hôm qua mưa rồi.</small><br>→ Bác sĩ đang dặn dò, nên đáp 好的 và cảm ơn. |
| 3 | 回家后再喝些热水。<br><small>Về nhà rồi uống thêm ít nước ấm.</small> | 好的，我回家喝热水。<br><small>Vâng, tôi về nhà uống nước ấm.</small> | 我去公司。<br><small>Tôi đi công ty.</small><br>→ Bác sĩ dặn về nhà nghỉ. | 🔧 雨很大。<br><small>Mưa to lắm.</small><br>→ Bác sĩ dặn uống nước ấm, không nói chuyện thời tiết. |

## Bài 13 · Gọi đồ ăn sáng · NPC 服务员 (nhân viên phục vụ) · Quán cà phê

| Lượt | NPC nói | ✓ Đúng | ✗ Mồi 1 → lý do | ✗ Mồi 2 → lý do |
|---|---|---|---|---|
| 1 | 女士，请坐！您喝什么？<br><small>Mời chị ngồi! Chị uống gì ạ?</small> | 请给我一杯牛奶。<br><small>Cho tôi một ly sữa.</small> | 我想问一个问题。<br><small>Tôi muốn hỏi một câu.</small><br>→ Nhân viên hỏi UỐNG gì, cần gọi đồ uống. | 🔧 我想吃一斤饺子。<br><small>Tôi muốn ăn một cân sủi cảo.</small><br>→ Hỏi UỐNG gì (喝), câu này lại gọi món ĂN (吃). |
| 2 | 好的。您还要什么？<br><small>Vâng. Chị cần thêm gì nữa ạ?</small> | 再要这个面包和鸡蛋吧。<br><small>Lấy thêm bánh mì và trứng này nhé.</small> | 我可以打电话吗？<br><small>Tôi gọi điện được không?</small><br>→ Hỏi cần thêm MÓN gì. | 一斤饺子四十个。<br><small>Một cân sủi cảo bốn mươi cái.</small><br>→ Đây là lời nhân viên nói, không phải khách gọi món. |
| 3 | 一斤饺子四十个，您要一斤吗？<br><small>Một cân sủi cảo bốn mươi cái, chị lấy một cân chứ?</small> | 四十个太多了，我要一半吧。<br><small>Bốn mươi cái nhiều quá, tôi lấy một nửa thôi.</small> | 我要一杯茶。<br><small>Tôi muốn một ly trà.</small><br>→ Đang hỏi về SỦI CẢO, chưa nói đồ uống. | 我没吃早饭。<br><small>Tôi chưa ăn sáng.</small><br>→ Không trả lời lấy một cân hay không. |

## Bài 14 · Chuyến đi tàu · NPC 陈天中 (bạn cùng lớp) · Lớp học

| Lượt | NPC nói | ✓ Đúng | ✗ Mồi 1 → lý do | ✗ Mồi 2 → lý do |
|---|---|---|---|---|
| 1 | 你们上火车后看见王老师了吗？<br><small>Các cậu lên tàu rồi có thấy cô Vương không?</small> | 没看见。有些人在看书，有些人睡觉了。<br><small>Không thấy. Có người đọc sách, có người ngủ mất rồi.</small> | 我会写汉字了。<br><small>Mình viết được chữ Hán rồi.</small><br>→ Hỏi có thấy cô Vương không. | 火车很大。<br><small>Tàu rất to.</small><br>→ Không trả lời có thấy không. |
| 2 | 你在火车上做什么了？<br><small>Trên tàu cậu đã làm gì?</small> | 我看了一个电影。<br><small>Mình xem một bộ phim.</small> | 我上中学了。<br><small>Mình lên trung học rồi.</small><br>→ Hỏi LÀM GÌ trên tàu. | 🔧 我们七点上火车。<br><small>Bảy giờ bọn mình lên tàu.</small><br>→ Hỏi LÀM GÌ trên tàu, không hỏi mấy giờ lên tàu. |
| 3 | 你会写汉字了吗？<br><small>Cậu viết được chữ Hán chưa?</small> | 我会写这些字了，你看！<br><small>Mình viết được những chữ này rồi, cậu xem!</small> | 请大家不要说话！<br><small>Mọi người đừng nói chuyện!</small><br>→ Đây là lời cô giáo, không trả lời câu hỏi. | 我们都上学了。<br><small>Chúng mình đều đi học rồi.</small><br>→ Không trả lời viết được chữ Hán chưa. |

## Bài 15 · Bữa cơm nhà Lý Văn · NPC 李文 (bạn thân) · Nhà Lý Văn

| Lượt | NPC nói | ✓ Đúng | ✗ Mồi 1 → lý do | ✗ Mồi 2 → lý do |
|---|---|---|---|---|
| 1 | 你爱吃哪个菜？<br><small>Cậu thích món nào?</small> | 我喜欢这个，也喜欢那个。<br><small>Mình thích món này, cũng thích món kia.</small> | 我去年去了西安。<br><small>Năm ngoái mình đi Tây An.</small><br>→ Hỏi thích MÓN nào. | 我不会做菜。<br><small>Mình không biết nấu ăn.</small><br>→ Hỏi thích ăn món nào, không hỏi biết nấu không. |
| 2 | 今年你想去哪儿？<br><small>Năm nay cậu muốn đi đâu?</small> | 今年我想去北京。<br><small>Năm nay mình muốn đi Bắc Kinh.</small> | 北京人很多。<br><small>Bắc Kinh đông người lắm.</small><br>→ Hỏi cậu muốn đi ĐÂU. | 我爱吃中国菜。<br><small>Mình rất thích món Trung.</small><br>→ Lạc đề: đang hỏi đi đâu. |
| 3 | 你们的飞机到北京要几个小时？<br><small>Máy bay của các cậu tới Bắc Kinh mất mấy tiếng?</small> | 九个小时。<br><small>Chín tiếng.</small> | 星期日早上八点到。<br><small>Chủ nhật tám giờ sáng tới.</small><br>→ Hỏi MẤY TIẾNG, không hỏi mấy giờ tới. | 我姐姐在北京。<br><small>Chị mình ở Bắc Kinh.</small><br>→ Không trả lời mấy tiếng. |

## Những chỗ đã sửa và vì sao

- **Bài 1 L2**: NPC nói 谢谢你们 với một người chơi → đổi thành 谢谢 (你 chưa học ở Bài 1).
- **Bài 2 L1**: câu mồi lặp y nguyên câu NPC (你好，安妮) → đổi thành 你好！我是安妮 (nhận nhầm luôn mình là Annie).
- **Bài 2 L2, Bài 3 L1**: hai nhiệm vụ cùng dùng 我叫安妮 → thay bằng 我也很高兴 / 我是老师.
- **Bài 4 L2** 她很忙, **Bài 5 L2** 我喜欢新电脑: mồi quá xa ngữ cảnh → thay bằng câu cùng trường nghĩa (我有一个儿子 / 我今天休息).
- **Bài 6 L2**: 我有手机 → 我想买牛奶, để bẫy đúng điểm ngữ pháp 哪儿 (đâu) với 什么 (gì).
- **Bài 7 L1, L3**: 现在不忙 / 我不想做饭 → 我现在在家 / 明天星期六.
- **Bài 9 L1 và L3** trùng mồi 我有一只小狗 → L1 đổi 我喜欢星期六.
- **Bài 10 L3** 小雪能穿, **Bài 13 L1** 我不卖手机: ngớ ngẩn quá → 杯子真好看 (khen nhưng không trả lời) / 我想吃一斤饺子 (bẫy 喝 với 吃).
- **Bài 14 L2** 我听不见 → 我们七点上火车 (bẫy LÀM GÌ với MẤY GIỜ).
- 7 lý do chỉ ghi "Lạc đề" (Bài 8, 11, 12) → viết rõ hỏi gì, câu mồi sai ở đâu.

Chưa động: Bài 5 L3 không是，这是饺子 (hơi hài nhưng có chủ ý để học viên nhớ 这是…吗); cô thấy không hợp thì đổi.