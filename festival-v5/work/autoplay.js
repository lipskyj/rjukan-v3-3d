import light from './light.json';
import plan from './challenge.json';

// A fresh, unsaved walkthrough; use the same keys and answers as a player.
const url = new URL(location.href);
const demo = url.searchParams.get('demo') === '1';
const candle = light.objects.find(o => o.id === 'candle');
const jar = light.objects.find(o => o.id === 'jar');
const steps = 6;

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
  paused: false,
  error: '',
  wire(game) {
    const control = document.createElement('div');
    control.id = demo ? 'demoBar' : 'demoLaunch';
    const style = document.createElement('style');
    style.textContent = `
      #demoBar,#demoLaunch{position:absolute;z-index:6;right:3%;bottom:17px;pointer-events:auto}
      #demoBar{width:min(282px,46vw);display:grid;gap:5px;padding:9px 11px;background:#102333f5;color:#f6f8f9;border:1px solid #b1c8da55;border-radius:14px;font:13px/1.4 Segoe UI,sans-serif}
      #demoBar .demoOptions{color:#cadce9;font-size:12px} #demoBar b{color:#ffdfa3;font-size:12px} #demoBar p{margin:0} #demoBar div{display:flex;gap:3px 6px;flex-wrap:wrap;align-items:center}
      #demoBar button,#demoBar a,#demoLaunch a{display:inline-block;width:auto;height:auto;padding:4px 8px;border:1px solid transparent;border-radius:999px;background:#253c4f;color:#fff;text-decoration:none;font:600 12px Segoe UI,sans-serif;cursor:pointer}
      #demoBar button{background:#ffdfa3;color:#16283b} #demoBar a{background:none;text-decoration:underline;text-underline-offset:3px}
      #demoBar button:hover,#demoBar a:hover,#demoLaunch a:hover{border-color:#ffdfa3}
      #demoLaunch[hidden],#demoBar [hidden],body.clearview #demoBar{display:none}
      @media(max-width:600px){#demoBar,#demoLaunch{bottom:54px}}
    `;
    document.head.append(style);
    document.body.append(control);
    url.searchParams.set('lang',document.documentElement.lang);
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
    const options = document.createElement('p');options.className = 'demoOptions';
    const narration = document.createElement('section');narration.setAttribute('aria-live','polite');narration.append(title,caption,options);
    const actions = document.createElement('div'), stop = document.createElement('button'), pause = document.createElement('button');
    let held=false;
    const replay = link('Watch again', watchUrl.href), play = link('Return to my game', playUrl.href);
    title.textContent = `Winning demo · 1 of ${steps}`;
    stop.textContent = 'Stop demo';
    replay.hidden = true;
    replay.onclick = e => { e.preventDefault(); location.reload(); };
    pause.textContent='Pause';
    pause.onclick=()=>{this.paused=!this.paused;game.hold('KeyW',!this.paused&&held);pause.textContent=this.paused?'Resume':'Pause'};
    const hold=down=>{held=down;game.hold('KeyW',down)};
    actions.append(pause,stop,replay,play);
    control.append(narration,actions);
    this.watching = true;
    const finish = (heading, text) => {
      this.watching = false;
      hold(false);
      options.textContent='';pause.hidden=true;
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
          hold(face(a,b,dt));
          game.pitch += (pitch - game.pitch) * Math.min(1, dt * 4);
        }
      }
      hold(false);
      while (!face(lookX, lookZ, yield)) {}
    }
    function* wait(seconds) { while (seconds > 0) seconds -= yield; }
    const beat = (i, heading, text, alternatives='') => {
      title.textContent = `${i} of ${steps} · ${heading}`;
      caption.textContent = text;
      options.textContent = alternatives;
    };
    const choose = text => {
      const answer = [...game.panel.querySelectorAll('button')].find(b => (b.dataset.demoLabel || b.textContent).includes(text));
      if (!answer || !game.modal) throw Error(`Missing demo answer: ${text}`);
      answer.click();
    };
    function* explain(i) {
      const idea=plan.ideas[i];
      game.press('Escape');game.press('KeyI');choose('I can explain idea '+(i+1));
      yield* wait(1.6);
      choose(idea.options[idea.right]);
      choose('Save this explanation with an observation');
      choose(['I covered the test lamp','I moved an object out','I tested how much light'][i]);
      if(game.ideas!==i+1)throw Error('The explanation was not recorded');
      yield* wait(2.2);
      game.press('Escape');
    }
    function* tour() {
      beat(1,'Find a light source','The mountain shades the square. Ingrid starts with one question: what makes its own light?', 'She can collect Gran’s candle or test the generator by the bakery.');
      yield* wait(1.5);
      yield* walk(-5,11.5,...candle.pos,-.28);
      game.press('KeyE');
      if(!game.world.data.held.includes('candle'))throw Error('Candle was not picked up');
      yield* wait(1.7);
      beat(2,'Predict, then test','Ingrid brings the candle to the café. She predicts it will still shine even with the test lamp covered.', 'The other prediction: it goes dark because it only reflects the lamp.');
      yield* walk(4,2.5,...light.standAt,-.30);
      game.press('KeyC');choose('Test Gran’s candle');
      yield* wait(1.4);
      choose(light.rules.source.outcome);choose('Cover the lamp');
      yield* wait(1.5);
      choose(light.coverPrediction.options[0]);
      if(!game.world.data.covered||game.world.reading.screen!==100)throw Error('Expected the candle to keep shining');
      beat(2,'Evidence: the candle makes light','The screen still reads 100 with the lamp covered. Ingrid tells Thor: a candle makes light; a sign only reflects it.');
      yield* wait(2.4);
      choose('Uncover the lamp');
      yield* explain(0);

      beat(3,'New scene: the Vemork overlook','The demo skips the walk. Ingrid collects a glass jar to compare what happens in and out of the beam.', 'You can also test where light travels at the grocer’s pipe.');
      game.chapter(jar.pos[0]+.55,jar.pos[1]+.35,-1,-.28);
      yield* wait(2.1);
      game.press('KeyE');
      if(!game.world.data.held.includes('jar'))throw Error('Jar was not picked up');
      game.chapter(4,2.5,0,-.30);
      yield* wait(1);
      game.press('KeyC');choose('Test the glass jar');
      yield* wait(1.1);
      choose(light.rules.clear.outcome);
      const through=game.world.reading.screen;
      choose('Slide it out of the line');choose(light.asidePrediction.options[light.asidePrediction.right]);
      if(through!==86||game.world.reading.screen!==100)throw Error('Expected the beam to go straight to the screen');
      beat(3,'Evidence: the beam goes straight','The screen brightens from 86 to 100 when the jar is out of the line. A straight path matters; light doesn’t bend around the mountain.');
      yield* wait(2.1);
      yield* explain(1);

      beat(4,'Explain what materials do','The clear jar let most light through. Cloudy ice lets some through. Solid rock blocks it.', 'Ingrid can check this against the lantern shells, or explain the mountain’s shadow to Thor.');
      yield* wait(1.8);
      yield* explain(2);

      game.checkRidge();
      choose('Try Eirik’s toolbox test');
      choose('Slide the toolbox clear of the beam');
      choose('Check my diary with Eirik');
      game.press('Escape');
      beat(5,'New scene: the north ridge','The demo skips the climb. Ingrid turns and tilts three mirrors, watching where each patch lands.', 'Once all three are on target, leave them still and watch what changes.');
      for(const i of [2,0,1]){
        game.chapter((i-1)*6,-66,0,-.12);
        yield* wait(.9);
        const aligned=game.aligned;
        game.press('KeyE');
        if(i!==1)choose(i===0?'Turn left':'Turn right');
        for(let tries=0;game.aligned===aligned&&tries<2;tries++){
          choose(i===1?'Tilt down':'Tilt up');yield* wait(.8);
        }
        if(game.aligned<=aligned)throw Error('Mirror did not align');
        game.press('Escape');
      }
      game.press('KeyC');
      choose('Leave them still and watch');
      for(let seconds=0;!game.driftObserved&&seconds<8;seconds++)yield* wait(1);
      if(!game.driftObserved)throw Error('The fixed patches did not drift');
      game.press('KeyC');
      yield* wait(1);
      choose('Let the motors follow the sun');
      if(!game.won)throw Error('The tracking mirrors did not win the challenge');
      game.press('KeyE');
      game.chapter(1.5,12.5,.05,-.15);
      beat(6,'You won · Sunlight in the square','All three ideas explained, all three mirrors aligned. Their motors follow the sun so the patch of sunlight stays in the square.');
      yield* wait(4);
      autoplay.done = true;
      finish('Demo complete · Square lit!', '3 ideas explained · 3 mirrors aligned. The tracking motors keep the square in sunlight. Nothing in this demo was saved.');
    }
    const session = tour();
    this.frame = dt => {
      if (!this.watching||this.paused) return;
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
