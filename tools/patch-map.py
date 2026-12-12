# the journey map: a pin zooms the camera to that part's place, then jumps there
import io
p = 'C:/Dev/rjukan-v3-3d/flow/run.js'
s = io.open(p, encoding='utf8').read()
a = "$$('.pin', f).forEach(b => b.onclick = () => b.dataset.go && jumpTo(b.dataset.go));"
assert a in s
s = s.replace(a, """const MAPPLACE = { p0: 'square', p1: 'square', p2: 'cellar', p3: 'square3', p4: 'valleySide', end: 'squareLit' }; // the map zooms to the part's place first
  $$('.pin', f).forEach(b => b.onclick = async () => { if (!b.dataset.go) return; const part = BEATS.find(x => x.id === b.dataset.go)?.part; f.close(); closePops(); thorHide(); try { await W3.go(MAPPLACE[part] || 'square'); } catch {} jumpTo(b.dataset.go); });""")
io.open(p, 'w', encoding='utf8').write(s)
print('map ok')
