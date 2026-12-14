import assert from 'node:assert/strict';
import test from 'node:test';
import { walkRoute } from './walk-route.mjs';

const bounds = (x,z) => Math.abs(x)<8 && Math.abs(z)<8;
test('trail uses a bridge rather than crossing the river', () => {
  const valid = (x,z) => bounds(x,z) && (Math.abs(z)>1 || Math.abs(x-4)<.75);
  const target = [0,5], route = walkRoute([0,-5],target,valid);
  assert.ok(route.some(([x,z]) => Math.abs(z)<1 && Math.abs(x-4)<.75));
  for (let i=1;i<route.length;i++) {
    const [x,z] = route[i-1], [a,b] = route[i];
    for (let t=0;t<=1;t+=.125) assert.ok(valid(x+(a-x)*t,z+(b-z)*t));
  }
  assert.ok(Math.hypot(...route.at(-1).map((n,i)=>n-target[i]))<1.5);
});
test('trail can stop in reach of an object against a wall', () => {
  const target = [6,0], route = walkRoute([0,0],target,(x,z)=>bounds(x,z)&&x<6);
  assert.ok(route.at(-1)[0]>=4.5 && route.at(-1)[0]<6);
  assert.deepEqual(walkRoute([5.5,0],target,bounds),[[5.5,0]]);
});
test('unreachable objects do not produce a misleading trail', () => {
  assert.deepEqual(walkRoute([0,-5],[0,5],(x,z)=>bounds(x,z)&&Math.abs(z)>1),[]);
});
