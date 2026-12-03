# Minify CSS without changing what it does: drop comments (keeping the /* @settings */ block that
# Style Settings reads), collapse whitespace, and never touch strings or url(...).
# One left-to-right pass, so quotes inside comments and comment marks inside strings stay harmless.
# Usage: python3 tools/minify.py < in.css > out.css
import re, sys

src = sys.stdin.read()
out, keep, i, n = [], [], 0, len(src)
while i < n:
    c = src[i]
    if src.startswith('/*', i):
        j = src.find('*/', i + 2)
        j = n if j < 0 else j + 2
        if src.startswith('/* @settings', i):
            keep.append(src[i:j]); out.append('\0%d\0' % (len(keep) - 1))
        else:
            out.append(' ')                      # a comment separates tokens like whitespace
        i = j
    elif c in '"\'':
        j = i + 1
        while j < n and src[j] != c:
            j += 2 if src[j] == '\\' else 1
        keep.append(src[i:j + 1]); out.append('\0%d\0' % (len(keep) - 1)); i = j + 1
    elif src.startswith('url(', i):
        j = src.find(')', i)
        keep.append(src[i:j + 1]); out.append('\0%d\0' % (len(keep) - 1)); i = j + 1
    else:
        out.append(c); i += 1
s = ''.join(out)
s = re.sub(r'\s+', ' ', s)
s = re.sub(r' ?([{};,>]) ?', r'\1', s)   # '>' only appears as a combinator or in media ranges
s = s.replace(': ', ':')                  # 'prop: value' and '(max-width: 600px)'
s = s.replace(';}', '}')
def put(m):
    t = keep[int(m.group(1))]
    return '\n' + t + '\n' if t.startswith('/* @settings') else t
s = re.sub(r'\0(\d+)\0', put, s)
sys.stdout.write(s.strip() + '\n')
