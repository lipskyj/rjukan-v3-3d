# one-off: part 2's picture scenes → 3D places (code in tools/p2-3d.js)
import io
p = 'C:/Dev/rjukan-v3-3d/flow/p2.js'
s = io.open(p, encoding='utf8').read()
cel, show, cut, val = io.open('C:/Dev/rjukan-v3-3d/tools/p2-3d.js', encoding='utf8').read().split('//==SPLIT==\n')
def rep(a, b, txt):
    global s
    i = s.index(a); j = s.index(b, i); s = s[:i] + txt + s[j:]
rep("const PG = {", "const p2Tray", "")
rep("function cellar(mode) {", "// the guess is a drawing", cel)
rep("beat('p2.show', 'p2', async () => {", "beat('p2.pipes'", show)
rep("// the result: the pipe cut open", "const PIPE_PRESET", cut)
rep("// ---------- the valley from the side", "beat('p2.valley'", val)
s = s.replace("const V = P2.valley, S = valley(); S.s.sun = [17, 30]; S.place();", "const V = P2.valley, S = valley(); await S.arrived;")
s = s.replace("S.s.lit = null; S.spr.querySelector('[data-id=\"torchIn\"]').style.opacity = 0; S.draw(); S.s.busy = false; thorHide(); };",
              "S.s.lit = null; W3.rooms.cellar.setLit(null); S.s.busy = false; thorHide(); };")
i = s.index("// the cut-away in the scene: the pipe glows"); s = s[:i]
io.open(p, 'w', encoding='utf8').write(s)
print('p2 ok', len(s))
