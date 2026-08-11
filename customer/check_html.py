import pathlib, re
text = pathlib.Path('index.html').read_text(encoding='utf-8')
void = {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
stack=[]
errors=[]
for m in re.finditer(r'<(/?)([a-zA-Z0-9]+)(\s[^>]*)?>', text):
    tag = m.group(2).lower()
    if tag in void: continue
    closing = m.group(1) == '/'
    if not closing:
        stack.append((tag, m.start()))
    else:
        if not stack:
            errors.append(f'unexpected close {tag} at {m.start()}')
        else:
            last,pos = stack.pop()
            if last != tag:
                errors.append(f'mismatch {last} opened at {pos} closed by {tag} at {m.start()}')
print(errors[:50])
print('stack len', len(stack))
