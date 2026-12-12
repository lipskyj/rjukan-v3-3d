import io
p = 'C:/Dev/rjukan-v3-3d/tools/play3d.mjs'
s = io.open(p, encoding='utf8').read()
R = [
 # candle: a reading with the lights on first
 ("    await hot('bulb0'); await guessPick(0);\n",
  "    await hot('bulb0'); await guessPick(0);\n    await tool('meter'); await hot('candle'); await pg.waitForTimeout(400);\n"),
 ("    await pg.waitForTimeout(500); await shot('bulbs-off'); await tool('meter'); await hot('candle');",
  "    await pg.waitForTimeout(500); await shot('bulbs-off'); if (!(await pg.evaluate(() => __g.held === 'meter'))) await tool('meter'); await hot('candle');"),
 # sign: a reading with the headlights on first
 ("    await hot('car'); await pg.waitForTimeout(500); await shot('lights-off'); await tool('meter'); await hot('sign');",
  "    await tool('meter'); await hot('sign'); await pg.waitForTimeout(400); await hot('car'); await pg.waitForTimeout(500); await shot('lights-off'); await hot('sign');"),
 # moon: a reading on the patch with the curtain open first
 ("    await hot('house'); await arrived(); await shot('room'); await hot('patch'); await guessPick(1);\n",
  "    await hot('house'); await arrived(); await shot('room'); await hot('patch'); await guessPick(1);\n    await tool('meter'); await hot('patch'); await pg.waitForTimeout(400); await click('#backBtn');\n"),
 # plankton: compare with the untouched jar
 ("    await shot('jar-glow'); await hot('micro', { after: 1600 });",
  "    await shot('jar-glow'); await hot('jar2', { after: 900 }); await click('.pop .x').catch(() => {}); await hot('micro', { after: 1600 });"),
 # part 3: describe what we see before the discovery card
 ("await hot('path'); await pg.locator('#dGo').waitFor({ timeout: 10000 });",
  "await hot('path'); await pg.locator('.pop .opt').first().waitFor({ timeout: 10000 }); await click(`.pop .opt[data-i=\"${i}\"]`); await pg.locator('#dGo').waitFor({ timeout: 10000 });"),
 # part 4: the mirror guess before building, the concept after
 ("  await waitBeat('p4.build'); await arrived(); await pg.waitForTimeout(1500); await shot('p4-build');",
  "  await waitBeat('p4.build'); await arrived(); await pg.waitForTimeout(1200); await guessPick(2); await pg.waitForTimeout(500); await shot('p4-build');"),
 ("  await waitBeat('p4.table'); await shot('p4-table'); await click('#tGo');",
  "  await waitBeat('p4.mirror'); await shot('p4-mirror-concept'); await click('#kGo');\n  await waitBeat('p4.table'); await shot('p4-table'); await click('#tGo');"),
]
for a, b in R:
    assert a in s, a[:80]
    s = s.replace(a, b, 1)
io.open(p, 'w', encoding='utf8').write(s)
print('test ok')
