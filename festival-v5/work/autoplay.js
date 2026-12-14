import light from './light.json';

// A fresh, unsaved walkthrough; use the same keys and answers as a player.
const url = new URL(location.href);
const demo = url.searchParams.get('demo') === '1';
const candle = light.objects.find(o => o.id === 'candle');
const neighbour = light.neighbours.find(n => n.beam).pos;

function pathTo(game, tx, tz) {
  const cell = .5, snap = n => Math.round(n / cell) * cell;
  const start = [snap(game.x), snap(game.z)], key = (x, z) => `${x},${z}`;
  const queue = [start], seen = new Map([[key(...start), null]]);
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i], [x, z] = p;
    if (Math.hypot(x - tx, z - tz) <= .36) {
      const path = [];
      for (let node = p; node; node = seen.get(key(...node))) path.push(node);
      return path.reverse();
    }
    for (const [dx, dz] of [[cell, 0], [-cell, 0], [0, cell], [0, -cell]]) {
      const a = x + dx, b = z + dz, id = key(a, b);
      if (a < -10 || a > 9 || b < 0 || b > 16 || seen.has(id) || !game.valid(a, b)) continue;
      seen.set(id, p);
      queue.push([a, b]);
    }
  }
  throw Error('No walkable route to demo stop');
}

export const autoplay = {
  demo,
  watching: false,
  done: false,
  error: '',
  wire(game) {
    const control = document.createElement('div');
    control.id = demo ? 'demoBar' : 'demoLaunch';
    const style = document.createElement('style');
    style.textContent = `
      #demoBar,#demoLaunch{position:absolute;z-index:6;right:3%;bottom:17px;pointer-events:auto}
      #demoBar{width:min(218px,44vw);display:grid;gap:5px;padding:9px 11px;background:#102333f5;color:#f6f8f9;border:1px solid #b1c8da55;border-radius:14px;font:13px/1.4 Segoe UI,sans-serif}
      #demoBar b{color:#ffdfa3;font-size:12px} #demoBar p{margin:0} #demoBar div{display:flex;gap:3px 6px;flex-wrap:wrap;align-items:center}
      #demoBar button,#demoBar a,#demoLaunch a{display:inline-block;width:auto;height:auto;padding:4px 8px;border:1px solid transparent;border-radius:999px;background:#253c4f;color:#fff;text-decoration:none;font:600 12px Segoe UI,sans-serif;cursor:pointer}
      #demoBar button{background:#ffdfa3;color:#16283b} #demoBar a{background:none;text-decoration:underline;text-underline-offset:3px}
      #demoBar button:hover,#demoBar a:hover,#demoLaunch a:hover{border-color:#ffdfa3}
      #demoLaunch[hidden],#demoBar [hidden],body.clearview #demoBar{display:none}
      @media(max-width:600px){#demoBar,#demoLaunch{bottom:54px}}
    `;
    document.head.append(style);
    document.body.append(control);
    const playUrl = new URL(url); playUrl.searchParams.delete('demo');
    const watchUrl = new URL(url); watchUrl.searchParams.set('demo', '1');
    const link = (text, href) => Object.assign(document.createElement('a'), { textContent:text, href });
    if (!demo) {
      const start = link('▶ Watch a demo', watchUrl.href);
      control.append(start);
      this.frame = () => { control.hidden = !!game.modal || document.body.classList.contains('clearview'); };
      return;
    }

    const title = document.createElement('b'), caption = document.createElement('p');
    const actions = document.createElement('div'), stop = document.createElement('button');
    const replay = link('Watch again', watchUrl.href), play = link('Return to my game', playUrl.href);
    title.textContent = 'Autoplay · 1 of 4';
    stop.textContent = 'Stop demo';
    replay.hidden = true;
    replay.onclick = e => { e.preventDefault(); location.reload(); };
    actions.append(stop, replay, play);
    control.append(title, caption, actions);
    this.watching = true;
    const finish = (heading, text) => {
      this.watching = false;
      game.hold('KeyW', false);
      title.textContent = heading;
      caption.textContent = text;
      stop.hidden = true;
      replay.hidden = false;
    };
    stop.onclick = () => finish('Demo stopped', 'You can explore here, but nothing in this session is saved.');
    this.key = e => { if (e.code === 'Escape' && !e.demo && this.watching) stop.click(); };

    const face = (x, z, dt) => {
      const angle = Math.atan2(x - game.x, game.z - z);
      const error = Math.atan2(Math.sin(angle - game.yaw), Math.cos(angle - game.yaw));
      game.yaw += error * Math.min(1, dt * 8);
      return Math.abs(error) < .18;
    };
    function* walk(x, z, lookX, lookZ, pitch = -.14) {
      for (const [a, b] of pathTo(game, x, z)) {
        let time = 0;
        while (Math.hypot(game.x - a, game.z - b) > .26) {
          const dt = yield;
          if ((time += dt) > 4) throw Error('Walking route blocked');
          game.hold('KeyW', face(a, b, dt));
          game.pitch += (pitch - game.pitch) * Math.min(1, dt * 4);
        }
      }
      game.hold('KeyW', false);
      while (!face(lookX, lookZ, yield)) {}
    }
    function* wait(seconds) { while (seconds > 0) seconds -= yield; }
    const beat = (i, text) => {
      title.textContent = `Autoplay · ${i} of 4`;
      caption.textContent = text;
    };
    const choose = text => {
      const answer = [...game.panel.querySelectorAll('button')].find(b => b.textContent.includes(text));
      if (!answer || !game.modal) throw Error(`Missing demo answer: ${text}`);
      answer.click();
    };
    function* tour() {
      beat(1, 'Find Gran’s candle by the bookshop.');
      yield* wait(1.5);
      yield* walk(-5, 11.5, ...candle.pos, -.28);
      yield* wait(.8);
      game.press('KeyE');
      if (!game.world.data.held.includes('candle')) throw Error('Candle was not picked up');
      yield* wait(2.5);
      beat(2, 'Carry the candle to the light stand.');
      yield* walk(4, 2.5, ...light.standAt, -.30);
      yield* wait(1.2);
      game.press('KeyC');
      yield* wait(1.5);
      choose('Test Gran’s candle');
      beat(3, 'Make a prediction, then check it by covering the stand lamp.');
      yield* wait(2.5);
      choose(light.rules.source.outcome);
      yield* wait(3);
      choose('Cover the lamp');
      yield* wait(2.5);
      choose(light.coverPrediction.options[0]);
      if (!game.world.data.covered || game.world.reading.screen !== 100) throw Error('Expected the candle to keep shining');
      yield* wait(4);
      choose('Step away');
      beat(4, 'The candle still shines. See who comes out into the light.');
      yield* walk(1.5, 12.5, ...neighbour, -.15);
      yield* wait(5);
      autoplay.done = true;
      finish('Demo complete', 'The candle lit the screen even with the lamp covered. Nothing was saved.');
    }
    const session = tour();
    this.frame = dt => {
      if (!this.watching) return;
      try { session.next(Math.min(dt, .05)); }
      catch (error) {
        this.error = error.message;
        console.warn('Festival autoplay:', error.message);
        finish('Demo paused', 'The walkthrough couldn’t finish. Watch again or return to your game.');
      }
    };
  },
  frame() {},
  key() {},
};
