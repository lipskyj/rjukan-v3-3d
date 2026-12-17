// The opening briefing: the story, the goal, the rules and the first move.
// One source of copy, so the guide's introduction never drifts from what the
// player was told when they started.

const en = {
  next: 'Next',
  back: 'Back',
  start: 'Start exploring',
  skip: 'Skip the briefing',
  step: 'Step {0} of 3',
  steps: [
    {
      kicker: 'Rjukan, Norway · Winter',
      title: 'The town that loses the sun',
      lead: 'It’s 12:30 in the afternoon. The square is in shadow, and the mountain is the reason.',
      rules: [
        'Every winter the sun disappears behind the ridge for two months. Rjukan gets its daylight secondhand: lamps, candles, and a generator that drinks diesel like it’s paid by the litre.',
        'Tonight is the winter festival. Astrid’s lanterns are lit. The sun is still up there — just not down here.',
      ],
      note: 'You’re Ingrid: a camera, a notebook, and a troll on the ledge who can see what the valley can’t.',
    },
    {
      kicker: 'The goal',
      title: 'Light the square before dusk',
      lead: 'With daylight, not diesel. That’s the whole game.',
      rules: [
        'The clock is daylight: ten minutes of it. A wrong answer to a scored question costs ten seconds. Testing, asking neighbours and predicting buys it back.',
        'Three ideas stand between you and the mirrors — what makes light, how light travels, what materials do to it. Test each one in the valley, then explain it to Thor.',
        'Learning is free. Hints, films and the gold trail cost you nothing.',
        'Guessing won’t open the ridge. Your diary will: three ideas explained, real evidence, and one idea used somewhere new.',
      ],
      note: 'I talks to Thor · J opens your diary · ? shows the controls.',
    },
    {
      kicker: 'First move',
      title: 'Start at the café bench',
      lead: 'Follow the gold marker to Lars. He has a candle, three shells, and one question.',
      rules: [
        'Predict before you test. The prediction is what earns you time — and what Thor asks you about afterwards.',
        'WASD to walk · drag to look · E to interact · Shift to run.',
      ],
      note: 'That’s everything. The mountain has had the sun for two months; you have until dusk to borrow it back.',
    },
  ],
};

const he = {
  next: 'הבא',
  back: 'חזרה',
  start: 'מתחילים',
  skip: 'דילוג על המבוא',
  step: 'שלב {0} מתוך 3',
  steps: [
    {
      kicker: 'ריוקאן, נורווגיה · חורף',
      title: 'העיירה שאיבדה את השמש',
      lead: 'השעה 12:30 בצהריים. הכיכר בצל, וההר הוא הסיבה.',
      rules: [
        'בכל חורף השמש נעלמת מאחורי הרכס לחודשיים. ריוקאן מקבלת את אור היום שלה מיד שנייה: מנורות, נרות, וגנרטור ששותה סולר כאילו משלמים לו לפי הליטר.',
        'הערב הוא פסטיבל החורף. הפנסים של אסטריד דולקים. השמש עדיין שם למעלה — פשוט לא כאן למטה.',
      ],
      note: 'אתם אינגריד: מצלמה, מחברת, וטרול על המדף שרואה את מה שהעמק לא רואה.',
    },
    {
      kicker: 'המטרה',
      title: 'להאיר את הכיכר לפני רדת החשכה',
      lead: 'באור יום, לא בסולר. זה כל המשחק.',
      rules: [
        'השעון הוא אור יום: עשר דקות ממנו. תשובה שגויה לשאלה שנמדדת עולה עשר שניות. בדיקות, שאלות לשכנים וניחוש מקדים מחזירים לכם זמן.',
        'שלושה רעיונות מפרידים ביניכם לבין המראות — מה מייצר אור, איך אור נע, ומה חומרים עושים לו. בדקו כל אחד בעמק, ואז הסבירו אותו לתור.',
        'לימוד הוא חינם. רמזים, סרטים ושביל הזהב לא עולים כלום.',
        'ניחושים לא יפתחו את הרכס. היומן שלכם כן: שלושה רעיונות מוסברים, ממצאים אמיתיים, ורעיון אחד ששימש במקום חדש.',
      ],
      note: 'I לשיחה עם תור · J ליומן · ? למקשים.',
    },
    {
      kicker: 'צעד ראשון',
      title: 'מתחילים בספסל של בית הקפה',
      lead: 'עקבו אחרי הסימון הזהוב אל לארס. יש לו נר, שלוש קונכיות ושאלה אחת.',
      rules: [
        'שערו לפני שתבדקו. הניחוש הוא מה שמרוויח זמן — ומה שתור ישאל אתכם עליו אחר כך.',
        'WASD לתנועה · גרירה להסתכל · E לפעולה · Shift לריצה.',
      ],
      note: 'זה הכל. ההר מחזיק בשמש כבר חודשיים; יש לכם עד רדת החשכה לשאול אותה בחזרה.',
    },
  ],
};

export const briefingCopy = { en, he };

export const briefingLanguage = () => (document.documentElement.lang === 'he' ? 'he' : 'en');

const art = `<svg class="briefArt" viewBox="0 0 1200 740" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <circle cx="927" cy="178" r="59" fill="#ffdc99"/><circle cx="927" cy="178" r="80" fill="#ffdc9914"/>
  <path fill="#628096" d="M0 400 240 170 540 407 800 336 1040 230 1200 337V740H0Z"/>
  <path fill="#d0e3ec" d="M124 281 240 170 350 257 261 219 224 240 202 233ZM939 275 1040 230 1110 277 1041 253Z"/>
  <path fill="#254259" d="M0 336 199 413 291 379 603 580 1002 413 1200 320V740H0Z"/>
  <path fill="#102338" d="M0 451 186 504 400 595 669 626 874 578 1200 444V740H0Z"/>
  <path fill="#ffdfa3" opacity=".38" d="M924 179 246 192 611 633 643 632 256 196Z"/>
  <path stroke="#fff4dc" stroke-width="5" d="m239 182 19 18"/>
</svg>`;

let dialog, step = 0, onClose;

// Opening the briefing must never be a reason the game fails to start, so a
// browser without <dialog> support simply skips it.
export function openBriefing(done) {
  const copy = briefingCopy[briefingLanguage()];
  onClose = done;
  step = 0;
  if (!dialog) build(copy);
  render(copy);
  try {
    dialog.showModal();
  } catch {
    finish();
    return;
  }
  dialog.querySelector('#briefNext').focus();
}

function build(copy) {
  const style = document.createElement('style');
  style.textContent = `
    #briefing{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;margin:0;padding:0;
      background:linear-gradient(165deg,#101f36,#31536b 60%,#ecae71);color:#fff;overflow:auto;text-align:start}
    #briefing[open]{display:grid;place-items:center}
    #briefing .briefArt{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    #briefing section{position:relative;width:min(620px,92vw);margin:max(18px,4vh) 0;padding:28px 30px;border:1px solid #f8dcab55;
      background:#102338f7;border-radius:24px;box-shadow:0 20px 72px #06132166}
    #briefing .briefKicker{font:600 12px Arial,sans-serif;color:#c9dfec;letter-spacing:1.6px;text-transform:uppercase}
    #briefing h2{margin:8px 0 10px;font:700 clamp(25px,4vw,35px)/1.15 Georgia,serif;color:#ffdfa3}
    #briefing .briefLead{margin:0 0 15px;font:20px/1.45 Georgia,serif;color:#f4f9ff}
    #briefing ul{margin:0;padding:0;list-style:none;display:grid;gap:10px}
    #briefing li{position:relative;padding-inline-start:22px;font:15px/1.55 Arial,sans-serif;color:#dbe9f4}
    #briefing li::before{content:'✱';position:absolute;inset-inline-start:0;color:#ffdfa3}
    #briefing .briefNote{margin:18px 0 0;padding-top:13px;border-top:1px solid #f8dcab33;font:14px/1.5 Arial,sans-serif;color:#c9dfec}
    #briefing nav{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:20px}
    #briefing nav button{width:auto;height:46px;padding:0 22px;border-radius:12px;border:1px solid #a7c4d4;background:#243e53;color:#fff;font:700 16px Arial,sans-serif;cursor:pointer}
    #briefing #briefNext{background:#ffdfa3;border-color:#ffdfa3;color:#102338}
    #briefing #briefBack[hidden]{display:none}
    #briefing .briefSkip{width:auto;height:auto;padding:0;border:0;background:none;color:#c9dfec;font:600 13px Arial,sans-serif;text-decoration:underline;white-space:nowrap}
    #briefing .briefStep{margin-inline-start:auto;font:600 12px Arial,sans-serif;color:#c9dfec}
    #briefing button:is(:hover,:focus-visible){outline:3px solid #fff;outline-offset:3px}
    @media(max-width:600px){#briefing section{padding:22px 20px}#briefing .briefLead{font-size:17px}#briefing li{font-size:14px}#briefing nav button{height:42px;padding:0 16px}}
  `;
  document.head.append(style);

  dialog = document.createElement('dialog');
  dialog.id = 'briefing';
  dialog.setAttribute('aria-labelledby', 'briefTitle');
  dialog.innerHTML = `${art}<section><p class="briefKicker"></p><h2 id="briefTitle"></h2><p class="briefLead"></p>
    <ul></ul><p class="briefNote"></p>
    <nav><button type="button" id="briefBack"></button><button type="button" id="briefNext"></button>
    <button type="button" class="briefSkip" id="briefSkip"></button><span class="briefStep" id="briefStep"></span></nav></section>`;
  document.body.append(dialog);

  dialog.querySelector('#briefNext').onclick = () => {
    if (step < copy.steps.length - 1) {
      step += 1;
      render(copy);
      dialog.querySelector('#briefNext').focus();
    } else finish();
  };
  dialog.querySelector('#briefBack').onclick = () => {
    if (step > 0) step -= 1;
    render(copy);
    dialog.querySelector('#briefNext').focus();
  };
  dialog.querySelector('#briefSkip').onclick = () => finish();
  // Escape leaves the briefing, exactly like skipping it.
  dialog.addEventListener('cancel', () => {
    dialog.close();
    finish(true);
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' && step > 0) {
      e.preventDefault();
      step -= 1;
      render(copy);
    } else if (e.key === 'ArrowRight' && step < copy.steps.length - 1) {
      e.preventDefault();
      step += 1;
      render(copy);
    }
  });
}

function render(copy) {
  const page = copy.steps[step];
  dialog.querySelector('.briefKicker').textContent = page.kicker;
  dialog.querySelector('#briefTitle').textContent = page.title;
  dialog.querySelector('.briefLead').textContent = page.lead;
  const list = dialog.querySelector('ul');
  list.replaceChildren(...page.rules.map((text) => {
    const item = document.createElement('li');
    item.textContent = text;
    return item;
  }));
  const note = dialog.querySelector('.briefNote');
  note.textContent = page.note || '';
  note.hidden = !page.note;
  const back = dialog.querySelector('#briefBack');
  back.textContent = copy.back;
  back.hidden = step === 0;
  dialog.querySelector('#briefNext').textContent = step === copy.steps.length - 1 ? copy.start : copy.next;
  dialog.querySelector('#briefSkip').textContent = copy.skip;
  dialog.querySelector('#briefStep').textContent = copy.step.replace('{0}', step + 1);
}

function finish(closed) {
  if (!dialog?.open && !closed) return;
  if (dialog?.open) dialog.close();
  const done = onClose;
  onClose = null;
  if (done) done();
}
