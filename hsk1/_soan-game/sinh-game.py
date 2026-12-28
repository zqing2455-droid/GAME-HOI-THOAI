# -*- coding: utf-8 -*-
"""BỘ SINH dữ liệu game từ kich-ban.py + thẻ từ của web dạy học (_tao-web-day/baiN/data.js).

Việc làm:
  1. Đọc từ vựng Bài 1..15 (w, py, nghia) + tên vai (vai → pinyin) từ data.js.
  2. Với mỗi câu trong kịch bản của Bài N: tách theo TỪ ĐÃ HỌC tới Bài N (khớp dài nhất),
     gán pinyin + nghĩa; chữ Hán không khớp từ nào → BÁO LỖI (超纲) và dừng.
  3. Ghi du-lieu/game-1.js, game-2.js, game-3.js theo đúng khuôn window.DU_LIEU của sườn game.

Chạy:  <python có json5> sinh-game.py          (venv: pip install json5)
"""
import json, json5, os, re, sys

GOC = os.path.dirname(os.path.abspath(__file__))
import importlib.util
_spec = importlib.util.spec_from_file_location('kich_ban', os.path.join(GOC, 'kich-ban.py'))
_kb = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_kb)
GAME, NHIEM_VU = _kb.GAME, _kb.NHIEM_VU

TAO_WEB = os.path.join(GOC, '..', '..', '_tao-web-day')
RA = os.path.join(GOC, '..', 'du-lieu')
HAN = re.compile(r'[㐀-鿿]')

# Số đếm và vài từ không có thẻ riêng trong data.js (pinyin, nghĩa)
BO_SUNG = {
    '一': ('yī', 'một'), '二': ('èr', 'hai'), '三': ('sān', 'ba'), '四': ('sì', 'bốn'), '五': ('wǔ', 'năm'),
    '六': ('liù', 'sáu'), '七': ('qī', 'bảy'), '八': ('bā', 'tám'), '九': ('jiǔ', 'chín'), '十': ('shí', 'mười'),
    '零': ('líng', 'không'), '两': ('liǎng', 'hai (trước lượng từ)'), '百': ('bǎi', 'trăm'),
    '二十': ('èrshí', 'hai mươi'), '十二': ("shí'èr", 'mười hai'), '四十': ('sìshí', 'bốn mươi'),
    '一百': ('yìbǎi', 'một trăm'), '四十个': None,
    'AI': ('AI', 'AI'),
}
# Tên riêng xuất hiện trong bài khoá TRƯỚC khi có thẻ vai: {bài: {từ: (pinyin, nghĩa)}}
THEM_BAI = {
    2: {'安妮': ('Ānnī', 'Annie (tên)')},
    6: {'好的': ('hǎo de', 'được rồi, vâng')},
    7: {'家里': ('jiā li', 'ở nhà, trong nhà')},
    10: {'小雪': ('Xiǎoxuě', 'Tiểu Tuyết (tên)'), '小明': ('Xiǎomíng', 'Tiểu Minh (tên)')},
    12: {'半天': ('bàn tiān', 'nửa ngày')},
    14: {'火车上': ('huǒchē shang', 'trên tàu')},
}
# Nghĩa tiếng Việt của tên nhân vật (thẻ vai trong data.js không có nghĩa)
TEN_VIET = {'小语': 'Tiểu Ngữ (trợ giảng AI)', '王一飞': 'Vương Nhất Phi (cô giáo)', '李文': 'Lý Văn', '白家月': 'Bạch Gia Nguyệt',
            '安妮': 'Annie', '陈天中': 'Trần Thiên Trung', '王一雪': 'Vương Nhất Tuyết', '刘明': 'Lưu Minh', '杨同乐': 'Dương Đồng Lạc',
            '胡医生': 'bác sĩ Hồ', '刘小雪': 'Lưu Tiểu Tuyết', '刘小明': 'Lưu Tiểu Minh', '王老师': 'cô Vương',
            '售货员': 'nhân viên bán hàng', '服务员': 'nhân viên phục vụ', '学生们': 'các học sinh'}
# Pinyin/nghĩa theo NGỮ CẢNH khi một từ có nhiều thẻ (mặc định lấy thẻ gặp đầu tiên theo thứ tự bài)
UU_TIEN = {
    (11, '对'): ('duì', 'đúng, phải'), (11, '在'): ('zài', 'ở, tại; đang'), (14, '在'): ('zài', 'ở, tại; đang'),
    (15, '在'): ('zài', 'ở, tại'), (15, '几'): ('jǐ', 'mấy'), (11, '菜'): ('cài', 'món ăn'), (15, '菜'): ('cài', 'món ăn'),
    (9, '好'): ('hǎo', 'được, ừ'), (10, '好'): ('hǎo', 'được, ừ'), (12, '好'): ('hǎo', 'tốt, đẹp'),
    (12, '家'): ('jiā', 'nhà'), (12, '了'): ('le', '(báo thay đổi) rồi'), (13, '了'): ('le', '(báo thay đổi) rồi'),
    (14, '了'): ('le', 'đã, rồi'), (15, '了'): ('le', 'đã, rồi'), (14, '上'): ('shàng', 'lên'), (13, '问题'): ('wèntí', 'câu hỏi'),
}


def sach(w):
    return w.replace('\u200b', '').replace('★', '').strip()


def doc_bai(n):
    s = open(os.path.join(TAO_WEB, f'bai{n}', 'data.js'), encoding='utf-8').read()
    b = s.index('{', s.index('const DATA'))
    return json5.loads(s[b:s.rindex('}') + 1])


def tu_dien_toi(n, cache={}):
    """Từ điển {từ: (pinyin, nghĩa)} của Bài 1..n; từ có nhiều thẻ thì lấy thẻ của bài GẦN n nhất
    (nghĩa mới dạy thường là nghĩa đang dùng), riêng thẻ cùng bài thì giữ thẻ đầu."""
    td = {}
    for i in range(n, 0, -1):
        if i not in cache:
            d = doc_bai(i)
            m = {}
            for v, th in d.get('vai', {}).items():
                m.setdefault(sach(v), (th.get('py', ''), TEN_VIET.get(sach(v), 'tên riêng')))
            for p in d['phan']:
                for w in p['tu']:
                    m.setdefault(sach(w['w']), (w.get('py', '').split(' / ')[0], w.get('nghia', '')))
            cache[i] = m
        for k, v in cache[i].items():
            td.setdefault(k, v)
    for k, v in BO_SUNG.items():
        if v: td.setdefault(k, v)
    for i in range(1, n + 1):
        for k, v in THEM_BAI.get(i, {}).items(): td.setdefault(k, v)
    return td


def tach(cau, td, n):
    """Tách câu thành [{h,p,v}] hoặc {h} cho dấu câu / chữ số. Chữ Hán lạ → ValueError."""
    ra, i, dai = [], 0, max(map(len, td))
    while i < len(cau):
        c = cau[i]
        if not HAN.match(c) and not c.isalpha():
            # dấu câu / chữ số: gộp dãy số liền nhau
            if c.isdigit():
                j = i
                while j < len(cau) and cau[j].isdigit(): j += 1
                ra.append({'h': cau[i:j]}); i = j
            else:
                ra.append({'h': c}); i += 1
            continue
        for L in range(min(dai, len(cau) - i), 0, -1):
            w = cau[i:i + L]
            if w in td:
                py, nghia = UU_TIEN.get((n, w), td[w])
                ra.append({'h': w, 'p': py, 'v': nghia}); i += L
                break
        else:
            raise ValueError(f'Bài {n}: chữ "{c}" trong câu "{cau}" chưa học (超纲)')
    # biến điệu: 一 → yí trước thanh 4, yì trước thanh 1-2-3; 不 → bú trước thanh 4
    for k, t in enumerate(ra):
        if t['h'] in ('一', '不') and k + 1 < len(ra) and ra[k + 1].get('p'):
            thanh = thanh_dau(ra[k + 1]['p'])
            if t['h'] == '一' and thanh: t['p'] = 'yí' if thanh == 4 else 'yì'
            if t['h'] == '不' and thanh == 4: t['p'] = 'bú'
    # viết hoa pinyin đầu câu
    for t in ra:
        if t.get('p'):
            t['p'] = t['p'][0].upper() + t['p'][1:]; break
    return ra


THANH = {1: 'āēīōūǖ', 2: 'áéíóúǘ', 3: 'ǎěǐǒǔǚ', 4: 'àèìòùǜ'}


def thanh_dau(py):
    """Thanh điệu của âm tiết đầu trong pinyin (1-4), 0 nếu nhẹ."""
    for c in py:
        for so, dau in THANH.items():
            if c in dau: return so
        if c in " '": break
    return 0


def cau_js(tu, viet, **them):
    d = {'tu': tu, 'viet': viet}; d.update(them); return d


def main():
    loi = []
    cac_game = {g['so']: {'bai': g, 'nhiem_vu': []} for g in GAME}
    for nv in NHIEM_VU:
        n = nv['bai']; td = tu_dien_toi(n)
        try:
            luot = []
            for L in nv['luot']:
                npc = cau_js(tach(L['npc'][0], td, n), L['npc'][1])
                lc = [cau_js(tach(L['dung'][0], td, n), L['dung'][1], dung=True)]
                for s in L['sai']:
                    lc.append(cau_js(tach(s[0], td, n), s[1], giai_thich=s[2]))
                luot.append({'npc': npc, 'lua_chon': lc})
        except ValueError as e:
            loi.append(str(e)); continue
        g = next(g for g in GAME if n in g['bai'])
        py_npc = td.get(nv['npc'], ('', ''))[0]
        cac_game[g['so']]['nhiem_vu'].append({
            'id': f'bai-{n:02d}', 'bai': n, 'ten': nv['ten'], 'cap': f'Bài {n}', 'xu': 3,
            'npc': {'ten': nv['npc'], 'pinyin': py_npc, 'vai': nv['vai_npc'], 'anh': f'anh/av-{nv["npc"]}.jpg'},
            'dia_diem': {'ten': nv['dia_diem'], 'bien': nv['bien'], 'canh': 'anh', 'anh': f'anh/canh-{n:02d}.jpg'},
            'luot': luot,
        })
    if loi:
        print('\n'.join(loi)); sys.exit(1)
    os.makedirs(RA, exist_ok=True)
    for so, g in cac_game.items():
        b = g['bai']
        du_lieu = {
            'bai': {'ma': f'hsk1-game-{so}', 'the_gioi': 'Game hội thoại HSK1', 'cap': 'HSK 1', 'ten': g['bai']['ten'], 'muc_tieu_ngay': len(g['nhiem_vu']),
                    'ghi_chu': 'Sinh tự động từ _soan-game/kich-ban.py — sửa ở đó rồi chạy lại sinh-game.py.'},
            'nhiem_vu': g['nhiem_vu'],
        }
        s = ('/* SINH TỰ ĐỘNG bởi _soan-game/sinh-game.py — KHÔNG sửa tay; sửa kich-ban.py rồi chạy lại. */\n'
             'window.DU_LIEU = ' + json.dumps(du_lieu, ensure_ascii=False, indent=1) + ';\n')
        open(os.path.join(RA, f'game-{so}.js'), 'w', encoding='utf-8').write(s)
        print(f'game-{so}.js: {len(g["nhiem_vu"])} nhiệm vụ, Bài {b["bai"]}')


if __name__ == '__main__':
    main()
