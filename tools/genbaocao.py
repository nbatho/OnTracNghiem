# -*- coding: utf-8 -*-
"""Sinh lại docs/TTHCM-Ra-soat-dap-an.md từ data/tthcm-question-bank.json.
Chạy từ thư mục gốc của repo sau mỗi lần sửa secondReview trong ngân hàng."""
import json, re
d=json.load(open('data/tthcm-question-bank.json',encoding='utf-8'))
LABEL={'C2':'Azota Chương 2','C3':'Azota Chương 3','C4':'Azota Chương 4','C5':'Azota Chương 5','C6':'Azota Chương 6','LMS':'LMS','GradePTIT':'GradePTIT'}
LABEL.update({key: source['label'] for key, source in d['sourceSets'].items() if 'label' in source})
ORDER=['C2','C3','C4','C5','C6','LMS','GradePTIT']
files={k:v['file'] for k,v in d['sourceSets'].items()}
qs=[q for q in d['questions'] if 'secondReview' in q]
esc=lambda s: s.replace('|', chr(92)+'|').replace('\n',' ').strip()
srcs=lambda q: '; '.join(f"{LABEL[s['sourceId']]} câu {s['questionNumber']}" for s in q['sources'])
keys=lambda q: ', '.join(f"{LABEL[s['sourceId']]}:{(s.get('sourceAnswer') or {}).get('choiceId') or '—'}" for s in q['sources'])
def pages(q):
    ps=sorted({p for s in q['sources'] for p in ((s.get('review') or {}).get('pdfPages') or [])})
    return '—' if not ps else (f"{ps[0]}–{ps[-1]}" if len(ps)>6 else ', '.join(map(str,ps)))
CONF={'high':'Cao','medium':'Trung bình','low':'Thấp'}
res=[q for q in qs if q['secondReview']['answer']]
openq=[q for q in qs if not q['secondReview']['answer']]
conf=lambda c: sum(1 for q in res if q['secondReview']['confidence']==c)
L=['# Rà soát đáp án Tư tưởng Hồ Chí Minh','',
'## LMS theo bản mới nhất','',
'**95/95 câu chọn A theo thứ tự lựa chọn trong bản bạn gửi.** Nhóm 5 có 15 câu. Mỗi nhóm còn lại có 10 câu.','',
'Tra theo số nhóm và số câu trong [bản LMS mới nhất](TTHCM-LMS-ban-nguoi-dung.txt). Trong [ngân hàng JSON](../data/tthcm-question-bank.json), bản này nằm ở `sources[].userProvidedVariant` của nguồn `LMS`.','',
'## Kết quả rà soát 99 câu còn lại','',
f"Đã chốt **{len(res)}** câu, còn **{len(openq)}** câu đề lỗi không có đáp án đúng. Độ tin cậy: {conf('high')} câu cao, {conf('medium')} câu trung bình, {conf('low')} câu thấp.",'',
'Căn cứ chính là giáo trình Tư tưởng Hồ Chí Minh và sử liệu chuẩn, vì bản PDF bài giảng PTIT không chứa dữ kiện cho phần lớn các câu này — đó là lý do đợt đối chiếu trước để trống. Mọi câu chưa chắc chắn đã được rà lại bằng toàn văn PDF; ghi chú từng câu nói rõ PDF xác nhận, bác bỏ hay im lặng.','',
'Cột **Key đề** là đáp án của bộ đề gốc: nơi khác với cột **Đáp án**, đề gốc chấm sai. Trong JSON, mỗi câu có `secondReview` kèm `confidence` và `note`; `status` đổi thành `reference_verified`.','',
'### Câu cần đọc kỹ trước khi dùng','',
'Độ tin cậy thấp — PDF không chốt được, tôi giữ theo key đề:','',
'| Câu | Đáp án | Vì sao cần lưu ý |','|---|---|---|']
for q in res:
    if q['secondReview']['confidence']!='low': continue
    L.append(f"| {srcs(q)} | {q['secondReview']['answer']['choiceId']} | {esc(q['secondReview']['note'])} |")
L+=['','### Câu tin cậy trung bình','',
 'Đáp án khớp giáo trình nhưng bài giảng PTIT không có nguyên văn để đối chiếu:','',
 '| Câu | Đáp án | Ghi chú |','|---|---|---|']
for q in res:
    if q['secondReview']['confidence']!='medium': continue
    L.append(f"| {srcs(q)} | {q['secondReview']['answer']['choiceId']} | {esc(q['secondReview']['note'])} |")
L+=['','### Câu đề lỗi, không chốt được','','| Câu | Tình trạng |','|---|---|']
for q in openq:
    L.append(f"| {srcs(q)} | {esc(q['secondReview']['note'])} |")
L+=['','### Toàn bộ đáp án theo bộ đề','']
seen=set()
for sid in ORDER:
    group=[q for q in res if any(s['sourceId']==sid for s in q['sources']) and q['id'] not in seen]
    for q in group: seen.add(q['id'])
    if not group: continue
    group.sort(key=lambda q: min(s['questionNumber'] for s in q['sources'] if s['sourceId']==sid))
    L+=[f"#### {LABEL[sid]} ({len(group)} câu)",'',f"[Mở đề gốc]({files[sid]})",'',
        '| Số câu gốc | Câu hỏi | Đáp án | Nội dung đáp án | Key đề | Độ tin cậy | Căn cứ | Trang PDF |',
        '|---|---|---|---|---|---|---|---|']
    for q in group:
        sr=q['secondReview']; a=sr['answer']
        L.append('| {} | {} | **{}** | {} | {} | {} | {} | {} |'.format(
            esc(srcs(q)), esc(q['question']), a['choiceId'], esc(a['text']),
            esc(keys(q)), CONF[sr['confidence']], esc(sr['note']), pages(q)))
    L.append('')
L+=['Số trang tính theo trình đọc PDF, gồm cả trang bìa. Dùng `python tools/pdftext.py "<đường dẫn PDF>" 67-69` để đọc lại một trang bất kỳ.','',
 'Hai tệp [báo cáo đợt đầu](TTHCM-Doi-chieu-dap-an-PTIT-2021.txt) và [báo cáo 293 câu còn lại](TTHCM-Doi-chieu-293-cau-con-lai.txt) là của lần đối chiếu trước, chỉ dựa trên bản PDF. Các kết luận “chưa đủ căn cứ” trong hai tệp đó đã được bảng trên thay thế; phần lập luận cho 519 câu đã khớp PDF vẫn còn giá trị.','']
open('docs/TTHCM-Ra-soat-dap-an.md','w',encoding='utf-8').write('\n'.join(L))
assert len(seen)==len(res), (len(seen),len(res))
print('ok',len(res),len(openq))
