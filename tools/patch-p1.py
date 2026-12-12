# one-off: turn part 1's picture scenes into 3D places (run once on flow/p1.js; the new code is in tools/p1-3d.js)
import io
p = 'C:/Dev/rjukan-v3-3d/flow/p1.js'
s = io.open(p, encoding='utf8').read()
new = io.open('C:/Dev/rjukan-v3-3d/tools/p1-3d.js', encoding='utf8').read()
hub_new, rest_new = new.split('//==SPLIT==\n')
def cut(a, b, txt):
    global s
    i = s.index(a); j = s.index(b, i); s = s[:i] + txt + s[j:]
s = s.replace("scene({ id: 'hub0', pic: 'hub' });", "scene({ id: 'hub0', place: 'square' });")
cut("const HUB = {", "// a scene stack", hub_new)
cut("// ---------- the restaurant: candle, bulbs + generator", "// ---------- after the 7 things", rest_new)
old = "const S = hubScene('boom'); trayShow(null); const B = P1.boom; await wait(700); boom(); smoke(S);"
assert old in s
s = s.replace(old, "const S = hubScene('boom'); trayShow(null); const B = P1.boom; await wait(700); boom(); W3.shake(); W3.outdoor.smoke(true);")
s = s[:s.index("// smoke from the grocery cellar hatch")]
io.open(p, 'w', encoding='utf8').write(s)
print('p1 ok', len(s))
