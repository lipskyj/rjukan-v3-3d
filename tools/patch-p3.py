# one-off: part 3's picture scenes → 3D places (code in tools/p3-3d.js)
import io
p = 'C:/Dev/rjukan-v3-3d/flow/p3.js'
s = io.open(p, encoding='utf8').read()
sq, be, en = io.open('C:/Dev/rjukan-v3-3d/tools/p3-3d.js', encoding='utf8').read().split('//==SPLIT==\n')
def rep(a, b, txt):
    global s
    i = s.index(a); j = s.index(b, i); s = s[:i] + txt + s[j:]
rep("function square3(onKid) {", "beat('p3.kids'", sq)
rep("const BN = {", "beat('p3.bench'", be)
i = s.index("beat('p3.end', 'p3'"); s = s[:i] + en
# the kids pulse until talked to: pinned hots need the 3D arrival first
s = s.replace("chrome(true); p3Tray(); await line(P3.intro); thorHide();", "chrome(true); p3Tray(); await S.arrived; await line(P3.intro); thorHide();")
io.open(p, 'w', encoding='utf8').write(s)
print('p3 ok', len(s))
