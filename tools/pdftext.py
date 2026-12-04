# -*- coding: utf-8 -*-
"""Minimal PDF text extractor: simple fonts with /ToUnicode, Flate streams only.
shortcut: no CID/Type0 fonts, no encoding fallback; swap for pypdf if pip becomes available."""
import re, zlib, sys

def load(path):
    f = open(path, 'rb').read()
    objs = {}
    for m in re.finditer(rb'(?:^|[\r\n>])\s*(\d+)\s+0\s+obj\b', f):
        objs[int(m.group(1))] = f[m.end():f.find(b'endobj', m.end())]
    return f, objs

def deref(objs, raw):
    m = re.fullmatch(rb'\s*(\d+)\s+0\s+R\s*', raw or b'')
    return objs.get(int(m.group(1)), b'') if m else raw

def stream_of(objs, body):
    m = re.search(rb'stream\r?\n', body)
    if not m: return b''
    data = body[m.end():body.rfind(b'endstream')]
    try: return zlib.decompressobj().decompress(data)
    except Exception: return b''

def tounicode(cmap):
    out = {}
    for blk in re.findall(rb'beginbfchar(.*?)endbfchar', cmap, re.S):
        for src, dst in re.findall(rb'<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>', blk):
            out[int(src, 16)] = bytes.fromhex(dst.decode()).decode('utf-16-be', 'replace')
    for blk in re.findall(rb'beginbfrange(.*?)endbfrange', cmap, re.S):
        for lo, hi, dst in re.findall(rb'<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>', blk):
            lo_i, hi_i, db = int(lo, 16), int(hi, 16), bytes.fromhex(dst.decode())
            if len(db) == 2:
                base = int(dst, 16)
                for i in range(hi_i - lo_i + 1):
                    out[lo_i + i] = chr(base + i)
            else:
                out[lo_i] = db.decode('utf-16-be', 'replace')
    return out

def page_list(f, objs):
    root = int(re.search(rb'/Root\s+(\d+)\s+0\s+R', f).group(1))
    top = int(re.search(rb'/Pages\s+(\d+)\s+0\s+R', objs[root]).group(1))
    out = []
    def walk(n):
        b = objs[n]
        if re.search(rb'/Type\s*/Pages', b):
            for k in re.findall(rb'(\d+)\s+0\s+R', re.search(rb'/Kids\s*\[(.*?)\]', b, re.S).group(1)):
                walk(int(k))
        else:
            out.append(n)
    walk(top)
    return out

def fonts_of(objs, body):
    m = re.search(rb'/Font\s*(<<.*?>>|\d+\s+0\s+R)', body, re.S)
    if not m: return {}
    d = deref(objs, m.group(1))
    out = {}
    for name, num in re.findall(rb'/(\w+)\s*(\d+)\s+0\s+R', d):
        tu = re.search(rb'/ToUnicode\s+(\d+)\s+0\s+R', objs.get(int(num), b''))
        out[name] = tounicode(stream_of(objs, objs[int(tu.group(1))])) if tu else {}
    return out

OCT = set(b'01234567')
CTL = {ord('n'): 10, ord('r'): 13, ord('t'): 9, ord('b'): 8, ord('f'): 12}
BS = b'\\'
def unescape(s):
    s, out, i = s[1:-1], bytearray(), 0
    while i < len(s):
        if s[i:i+1] != BS:
            out += s[i:i+1]; i += 1; continue
        i += 1
        if i >= len(s): break
        c = s[i]
        if c in CTL:
            out.append(CTL[c]); i += 1
        elif c in OCT:
            j = i
            while j < len(s) and j < i + 3 and s[j] in OCT: j += 1
            out.append(int(s[i:j], 8) & 0xFF); i = j
        else:
            out.append(c); i += 1
    return bytes(out)

TOK = re.compile((r'/(\w+)\s+[\d.]+\s+Tf|(\((?:'
                  + '\\\\' + r'.|[^' + '\\\\' + r'()])*\))|(<[0-9A-Fa-f\s]*>)|(Td|TD|T\*|ET)').encode(), re.S)

def page_text(objs, body, fonts):
    c = re.search(rb'/Contents\s*(\d+\s+0\s+R|\[.*?\])', body, re.S)
    if not c: return ''
    content = b''.join(stream_of(objs, objs.get(int(n), b'')) + b'\n'
                       for n in re.findall(rb'(\d+)\s+0\s+R', c.group(1)))
    cur, out = {}, []
    for t in TOK.finditer(content):
        if t.group(1):
            cur = fonts.get(t.group(1), {})
        elif t.group(2) or t.group(3):
            s = t.group(2) or t.group(3)
            raw = unescape(s) if t.group(2) else bytes.fromhex(re.sub(rb'\s', b'', s[1:-1]).decode())
            out.append(''.join(cur.get(b, '') for b in raw))
        else:
            out.append('\n')
    return re.sub(r'\n{2,}', '\n', ''.join(out))

def pages_text(path):
    f, objs = load(path)
    for i, n in enumerate(page_list(f, objs), 1):
        yield i, page_text(objs, objs[n], fonts_of(objs, objs[n]))

PDF = 'docs/[studocu.com] - Bài Giảng Tư Tưởng Hồ Chí Minh - Học Viện Công Nghệ Bưu Chính Viễn Thông 2021.pdf'

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if sys.argv[1:2] == ['--selftest']:
        txt = dict(pages_text(PDF))
        assert len(txt) == 176, len(txt)
        assert 'Triều đình nhà Nguyễn' in txt[20], txt[20][:200]
        print('selftest ok')
        raise SystemExit
    want = sys.argv[2:]
    rng = set()
    for a in want:
        if '-' in a:
            lo, hi = a.split('-'); rng.update(range(int(lo), int(hi) + 1))
        else:
            rng.add(int(a))
    for i, txt in pages_text(sys.argv[1]):
        if rng and i not in rng: continue
        print(f'===== PDF trang {i} =====')
        print(txt)
