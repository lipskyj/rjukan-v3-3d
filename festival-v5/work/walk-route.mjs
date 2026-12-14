// Half-metre walk grid follows the same collision rules as the player.
// End inside pickup range: the object itself can be against a wall or crate.
export function walkRoute(from, to, valid) {
  const step = .5, reach = 1.5;
  const dist = ([x,z]) => Math.hypot(x-to[0],z-to[1]);
  if (dist(from) < reach) return [from];
  const canWalk = ([x,z],[a,b]) => {
    const steps = Math.max(1,Math.ceil(Math.hypot(a-x,b-z)/.125));
    for (let i=1;i<=steps;i++) if (!valid(x+(a-x)*i/steps,z+(b-z)*i/steps)) return false;
    return true;
  };
  const seen = new Set(), queue = [];
  function add(ix, iz, prev) {
    const key = `${ix},${iz}`;
    if (seen.has(key)) return;
    const point = [ix*step,iz*step];
    if (!canWalk(prev<0 ? from : queue[prev].point, point)) return;
    seen.add(key);
    queue.push({ix,iz,prev,point});
  }
  const sx = Math.round(from[0]/step), sz = Math.round(from[1]/step);
  for (let a=-1;a<=1;a++) for (let b=-1;b<=1;b++) add(sx+a,sz+b,-1);
  const dx = Math.sign(to[0]-from[0]) || 1, dz = Math.sign(to[1]-from[1]) || 1;
  for (let i=0;i<queue.length && i<24000;i++) {
    const {ix,iz,point} = queue[i];
    if (dist(point)<reach) {
      const route = [];
      for (let j=i;j>=0;j=queue[j].prev) route.push(queue[j].point);
      return [from,...route.reverse()];
    }
    add(ix,iz+dz,i); add(ix+dx,iz,i); add(ix,iz-dz,i); add(ix-dx,iz,i);
  }
  return [];
}
