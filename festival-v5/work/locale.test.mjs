import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHebrew,localize} from './locale.js';

const he=createHebrew();
const json=file=>JSON.parse(readFileSync(new URL(file,import.meta.url)));

test('English remains unchanged, Hebrew resolves captions and hotkeys',()=>{
  assert.equal(localize('Start here · Guide'),'Start here · Guide');
  assert.match(he('Start here · Guide'),/מדריך/);
  assert.match(he('I   Talk to Thor'),/^I .*תור/);
  assert.equal(he('2 of 3 ideas explained · The game clock is paused here.'),'הסברנו 2 מתוך 3 רעיונות · שעון המשחק עצור כאן.');
  assert.equal(he('12:34'),'12:34');
  for(const row of ['Dispatch','Hands  1 of 3  ·  candle','0 of 3 explained · Next: Sources and reflectors','Idea 1 of 3 · Light travels in straight lines','E   Pick up Gran’s candle','○ Cable car · base','East · Middle · Off target','Screen 100 · Sent back 0 · Own light 100']){
    assert.doesNotMatch(he(row),/[a-z]{2,}/i,row);
  }
});

test('the opening, core questions, answers, hints and object names have Hebrew copy',()=>{
  const story=json('festival.json'),plan=json('challenge.json'),light=json('light.json');
  const lines=[story.opening,story.introduction,plan.lighthouse,...plan.finale.hints,
    ...plan.ideas.flatMap(i=>[i.title,i.rule,i.ask,i.why,i.ready,...i.options,...i.hints]),
    ...light.objects.map(o=>o.name),...Object.values(light.rules).map(r=>r.outcome)];
  for(const line of lines){
    const result=he(line);
    assert.match(result,/[א-ת]/,line);
    assert.doesNotMatch(result,/[a-z]{2,}/i,line+' → '+result);
  }
});

test('Hebrew speech ranks Hebrew voices above English ones',async()=>{
  globalThis.document={documentElement:{lang:'he'}};
  try {
    const {__test}=await import('./voice.js?he');
    __test.setVoices([{lang:'en-US',name:'Natural'},{lang:'he-IL',name:'Hebrew'}]);
    assert.equal(__test.pickVoice(0).lang,'he-IL');
    assert.match(__test.spokenText('✓'),/נכון/);
    __test.setVoices([{lang:'en-US',name:'Natural'}]);
    assert.equal(__test.pickVoice(0),null);
  } finally { delete globalThis.document; }
});
