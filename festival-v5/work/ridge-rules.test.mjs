import test from 'node:test';
import assert from 'node:assert/strict';
import { mirrorLanding, mirrorOnTarget, observationKind, ridgeRequirements } from './ridge-rules.mjs';
import { pipeResult } from './pipe-lab.mjs';

const ids=['source','straight','material'];

test('the ridge requires three cited observations, enough points, and independent transfer',()=>{
  const ideas=Object.fromEntries(ids.map((id,seq)=>[id,{insight:{seq},observations:{test:{seq}}}]));
  const scores={source:15,straight:10,material:10};
  assert.equal(ridgeRequirements(ids,ideas,scores,true,35).ready,true);
  assert.equal(ridgeRequirements(ids,ideas,scores,false,35).ready,false);
  assert.equal(ridgeRequirements(ids,ideas,{...scores,material:9},true,35).ready,false);
  ideas.material.insight.seq=1;
  assert.deepEqual(ridgeRequirements(ids,ideas,scores,true,35).explanations,['material']);
});

test('an arrival, guess, lamp toggle or unlit sample is not qualifying evidence by itself',()=>{
  for(const row of [{action:'collect'},{action:'festival.valley',key:'lookout'},{action:'stand.predict',right:true},
    {action:'stand.cover',on:true},{action:'stand.test',idea:'material',lit:false},{action:'festival.generator',on:true}])assert.equal(observationKind(row),null);
  assert.deepEqual(observationKind({action:'stand.test',idea:'material',lit:true}),['material','sample']);
  assert.deepEqual(observationKind({action:'festival.pipeLayout'}),['straight','pipeLayout']);
});

test('each patch has two independent axes and fixed alignment drifts off the target',()=>{
  for(const [i,correct] of [0,2,1].entries()){
    assert.equal(mirrorOnTarget(mirrorLanding(i,correct,correct,0)),true);
    assert.equal(mirrorOnTarget(mirrorLanding(i,correct+1,correct,0)),false);
    assert.equal(mirrorOnTarget(mirrorLanding(i,correct,correct,1)),false);
    assert.equal(mirrorOnTarget(mirrorLanding(i,correct,correct,0,7)),false);
  }
});

test('wide and narrow beams remain straight, and only a clear straight pipe lights the far cap',()=>{
  for(const wide of [false,true]){
    assert.equal(pipeResult('straight',wide).endLit,true);
    assert.equal(pipeResult('straight',wide,true).endLit,false);
    for(const shape of ['offset','bend'])assert.equal(pipeResult(shape,wide).endLit,false);
  }
  assert.equal(pipeResult('bend',true).reach,pipeResult('bend',false).reach);
  assert.ok(pipeResult('bend',true).width>pipeResult('bend',false).width);
});
