import * as T from 'three';
import { walkRoute } from './walk-route.mjs';

// An original, inline portrait keeps the guide available in offline game copies.
const portrait = `<svg viewBox="0 0 80 80" aria-hidden="true">
  <defs><linearGradient id="thorSky" x2="0%" y2="100%"><stop stop-color="#446582"/><stop offset="1" stop-color="#182d46"/></linearGradient></defs>
  <circle cx="40" cy="40" r="40" fill="url(#thorSky)"/>
  <path d="M3 52 22 25l13 19L57 13l21 33v15H4Z" fill="#9fb8cf" opacity=".42"/>
  <path d="M6 68q4-12 21-15h26q17 3 21 15a40 40 0 0 1-68 0" fill="#385f51"/>
  <path d="M27 51c-18 2-18-8-19-15l17 5m28 10c18 2 18-8 19-15l-17 5" fill="#b98567" stroke="#573e37" stroke-width="2"/>
  <path d="M21 33q1-15 19-15t19 15v16q-3 17-19 19T21 49Z" fill="#d5a786" stroke="#573e37" stroke-width="2"/>
  <path d="M23 46q5 12 17 7 12 5 17-7 3 18-8 22l-9 8-9-8q-11-4-8-22" fill="#c6ccd0" stroke="#655d62" stroke-width="1.5"/>
  <path d="M20 34q-3-16 9-18 5-9 13-5l-3 5q20-7 22 18l-9-6-10 3-9-5Z" fill="#d9e2e5" stroke="#657382" stroke-width="1.5"/>
  <path d="m26 38 8-2m12 0 8 2" fill="none" stroke="#6c5551" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="32" cy="42" r="2" fill="#273944"/><circle cx="48" cy="42" r="2" fill="#273944"/>
  <ellipse class="thorMouth" cx="40" cy="58" rx="5.5" ry="2" fill="#513638"/>
  <path d="M37 45q3-4 6 0 6 5-3 6-9-1-3-6" fill="#e5b093" stroke="#9e6d58" stroke-width="1.2"/>
</svg>`;

export function thorHud(parent) {
  const style = document.createElement('style');
  style.textContent = `
    #hud #storyVoice{left:auto;right:max(12px,3%);bottom:calc(49px + env(safe-area-inset-bottom));transform:none;
      width:max-content;max-width:min(358px,calc(100% - 24px));padding:8px;grid-template-columns:56px minmax(0,1fr);align-items:center;gap:9px}
    #storyVoice .thorPortrait{width:56px;height:auto;display:block;padding:0;background:#182d46;grid-row:1/span 2;align-self:end;aspect-ratio:1;border:2px solid #ffdfa3;border-radius:50%;box-shadow:0 2px 10px #080f1e80;overflow:hidden}
    #storyVoice .thorPortrait svg{display:block;width:100%}
    #storyVoice.talking .thorMouth{transform-box:fill-box;transform-origin:center;animation:thor-talk .28s infinite alternate ease-in-out}
    #storyVoice .thorName{color:#ffdfa3;font-size:12px;letter-spacing:.07em;font-weight:700}
    #storyVoice .captionLine{max-height:23vh;pointer-events:auto}
    #storyVoice .captionActions{row-gap:5px} #storyVoice .trailButton{background:#ffdfa3;color:#182735}
    #storyVoice .trailButton[aria-pressed=true]{background:#afdbe1;color:#102333}
    #storyVoice.thorOffer .trailButton{animation:thor-offer 1.5s ease-in-out 3}
    #hud #storyVoice.portraitOnly{pointer-events:none;grid-template-columns:56px}
    #storyVoice .trailPrize{color:#ffdfa3;font-weight:700;margin:0;animation:thor-prize .38s ease-out}
    #storyVoice [hidden],#hud #storyVoice[hidden]{display:none!important}
    @keyframes thor-talk{to{transform:scale(.82,1.9)}}
    @keyframes thor-offer{50%{box-shadow:0 0 0 5px #ffca6250}}
    @keyframes thor-prize{from{opacity:.1;transform:translateY(5px)}to{opacity:1;transform:none}}
    @media(max-width:600px){#hud #storyVoice{grid-template-columns:44px minmax(0,1fr);max-width:min(268px,calc(100% - 112px));right:10px;bottom:88px;gap:6px}
      #hud #storyVoice.portraitOnly{grid-template-columns:44px} #storyVoice .thorPortrait{width:44px} #storyVoice .captionLine{font-size:13px}}
    @media(prefers-reduced-motion:reduce){#storyVoice .thorMouth,#storyVoice .trailPrize,#storyVoice.thorOffer .trailButton{animation:none!important}}
  `;
  document.head.append(style);
  const banner = document.createElement('div');
  banner.id = 'storyVoice';
  const face = document.createElement('button');
  face.type = 'button';
  face.className = 'thorPortrait';
  face.setAttribute('aria-label', 'Talk to Thor');
  face.title = 'Thor the mountain troll';
  face.innerHTML = portrait;
  const resting = document.createElement('span');
  resting.className = 'thorName';
  resting.textContent = 'Thor · Your guide';
  const prize = document.createElement('p');
  prize.className = 'trailPrize';
  prize.hidden = true;
  prize.setAttribute('role', 'status');
  const button = document.createElement('button');
  button.className = 'trailButton';
  let timer, offering = false;
  banner.append(face, resting, prize);
  parent.append(banner);
  return {
    banner, face, resting, button, prize,
    talking(active) { banner.classList.toggle('talking', active); },
    active(active) {
      const label = active ? 'Hide trail' : 'Show me the way';
      if (button.textContent !== label) button.textContent = label;
      button.setAttribute('aria-pressed', String(active));
    },
    celebrate(name) {
      clearTimeout(timer);
      prize.textContent = `✦ Trail complete! You found ${name}.`;
      prize.hidden = false;
      timer = setTimeout(() => { prize.hidden = true; }, 6500);
    },
    // The idle nudge draws attention to the optional trail button without
    // saying anything new. It changes nothing about what help is available.
    offer(on) {
      if (offering === !!on) return;
      offering = !!on;
      banner.classList.toggle('thorOffer', offering);
    }
  };
}

// The modest spotlight of the idle nudge: one soft ring of gold light placed
// on the next place to try. It points without telling — no science, no
// result — and it clears as soon as the student arrives, moves on or opens
// a menu, so the optional help never becomes a second HUD to watch.
export function spotlight(scene, height) {
  const group = new T.Group();
  const ring = new T.Mesh(
    new T.RingGeometry(.55, .78, 28).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({color:0xffca62, transparent:true, opacity:.85, side:T.DoubleSide, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2})
  );
  const column = new T.Mesh(
    new T.CylinderGeometry(.1, .42, 2.6, 10, 1, true),
    new T.MeshBasicMaterial({color:0xffca62, transparent:true, opacity:.1, depthWrite:false, blending:T.AdditiveBlending, side:T.DoubleSide})
  );
  column.position.y = 1.3;
  group.add(ring, column);
  group.visible = false;
  scene.add(group);
  let at = null, age = 0;
  return {
    set([u, v]) {
      at = [u, v];
      age = 0;
      group.position.set(u, height(v) + .14, v);
      group.visible = true;
    },
    clear() { at = null; group.visible = false; },
    frame(from, hide, dt = 1 / 60) {
      if (!at) return false;
      age += dt;
      const glow = Math.sin(age * 3) * .5 + .5;
      ring.material.opacity = .55 + .3 * glow;
      column.material.opacity = .07 + .06 * glow;
      const done = hide || age > 45 || (from && Math.hypot(from[0] - at[0], from[1] - at[1]) < 2.2);
      if (done) this.clear();
      return !done;
    }
  };
}

export function objectTrail(scene, height, valid) {
  const group = new T.Group();
  const geometry = new T.CircleGeometry(.135, 16);
  geometry.rotateX(-Math.PI / 2);
  const material = new T.MeshBasicMaterial({color:0xffca62, side:T.DoubleSide, polygonOffset:true, polygonOffsetFactor:-2});
  const dots = Array.from({length:20}, () => {
    const dot = new T.Mesh(geometry, material);
    group.add(dot);
    return dot;
  });
  group.visible = false;
  scene.add(group);
  let target, origin, route = [];
  function set(from, to) {
    origin = from;
    target = to;
    route = walkRoute(from, to, valid);
    return !!route.length;
  }
  return {
    set,
    clear() { target = null; group.visible = false; },
    drawRadar(c) {
      if (!group.visible) return;
      c.fillStyle = '#ffca62';
      for (let i=1;i<route.length;i+=3) {
        const [x,z] = route[i];
        c.beginPath();c.arc(x,z,.4,0,Math.PI*2);c.fill();
      }
    },
    frame(from, hide) {
      group.visible = !!target && !hide;
      if (!group.visible) return;
      if (Math.hypot(from[0]-origin[0],from[1]-origin[1]) > 1) set(from, target);
      dots.forEach((dot, i) => {
        const point = route[1 + i * 2];
        dot.visible = !!point;
        if (point) {
          const [x,z] = point;
          dot.position.set(x,height(z)+.12,z);
          dot.scale.setScalar(1.18-i*.018);
        }
      });
    }
  };
}
