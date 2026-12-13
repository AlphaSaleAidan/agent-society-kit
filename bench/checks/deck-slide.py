import re, sys, os; sys.path.insert(0, os.path.dirname(__file__)); from _lib import *
h = read('slide.html'); t = text_of(h)
item('slide.html exists', h)
item('1920x1080 frame', re.search(r'width:\s*1920px', h) and re.search(r'height:\s*1080px', h))
for v in ('$1.42M', '61%', '318'): item(f'number {v}', v in t)
for l in ('Revenue', 'Gross margin', 'New customers'): item(f'label {l}', l.lower() in t.lower())
item('has a title (h1)', re.search(r'<h1', h))
sizes = [float(x) for x in re.findall(r'font-size:\s*([\d.]+)px', h)]
rel = [float(x) for x in re.findall(r'font-size:\s*([\d.]+)r?em', h)]
item('no font under 24px', all(s >= 24 for s in sizes) and all(r >= 1.5 for r in rel) and not re.search(r'font-size:\s*[\d.]+pt', h))
item('<= 40 visible words', len(t.split()) <= 40)
item('no emoji / external', not EMOJI.search(h) and not re.search(r'(src|href)="https?://|@import', h))
done()
