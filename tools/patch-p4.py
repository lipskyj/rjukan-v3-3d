# one-off: part 4's valley picture → the real 3D valley cut (code in tools/p4-3d.js)
import io
p = 'C:/Dev/rjukan-v3-3d/flow/p4.js'
s = io.open(p, encoding='utf8').read()
head, sees, val = io.open('C:/Dev/rjukan-v3-3d/tools/p4-3d.js', encoding='utf8').read().split('//==SPLIT==\n')
def rep(a, b, txt):
    global s
    i = s.index(a); j = s.index(b, i); s = s[:i] + txt + s[j:]
rep("// the valley picture's ground line", "function segHit(", head)
rep("  const sees = p =>", "  for (const ob of objs) { ob.lit = false;", sees)
rep("function valley4() {", "function grab(", val)
# the beat that placed a meter picture on the square
s = s.replace("const S = valley4(); S.s.placed = true; S.sprite('meterIn', A('t-meter'), SQ.x + 5, SQ.y - 3, 3); kit(S); S.update(); thor(K4.do);",
              "const S = valley4(); S.s.placed = true; kit(S); S.update(); thor(K4.do);")
s = s.replace("$$('.rb4', p)", "$$('.rb4', p)")
io.open(p, 'w', encoding='utf8').write(s)
print('p4 ok', len(s))
