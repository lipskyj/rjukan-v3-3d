// The exploration HUD stays at the edges; full instructions remain in the
// challenge cards, keyboard guide and dialogue panels.
export function simplifyHud() {
  const style=document.createElement('style');
  style.textContent=`
    #hud{--hud-ink:#f6f8f9;--hud-panel:#102333f5;--hud-line:#b1c8da3d;--hud-gold:#ffdfa3}
    #hud header{gap:11px} #hud header svg{width:41px;height:41px}
    #hud h1{font-size:clamp(20px,2.45vw,30px)}
    #hud footer{bottom:17px} #hud footer .row{display:none}
    #quest{font-size:16px;gap:11px} #quest small{letter-spacing:2px}
    #hud #radar{width:clamp(80px,9vw,112px);bottom:68px}
    #hud #expandMap,body #access{bottom:190px;border-radius:999px;font-size:12px}
    #hud:has(#expandMap:not([hidden])) ~ #access{bottom:224px}
    #hud #lighthouse{top:56px;display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:5px;
      width:min(485px,calc(100% - 28px));max-width:none;white-space:normal;padding:7px 9px;
      background:var(--hud-panel);border-color:var(--hud-line);border-radius:15px;box-shadow:0 5px 18px #101c2d36}
    #lighthouse #lhGoal{min-width:0;padding:2px 6px}
    #lighthouse #lhGoal b{font-size:15px;color:var(--hud-gold)}
    #lighthouse #lhGoal small{display:block;margin:2px 0 0;color:#d2e0ea;font-size:11px}
    #lighthouse #lhClock{min-width:auto;white-space:nowrap;font-size:15px;padding-inline:3px}
    #lighthouse #lhHint,#lighthouse summary{font:600 12px Segoe UI,sans-serif;border-radius:999px;padding:6px 9px}
    #lighthouse summary{color:var(--hud-ink);background:#253c4f;cursor:pointer;white-space:nowrap}
    #lighthouse #lhIdeas{position:absolute;right:0;top:calc(100% + 5px);display:flex;flex-wrap:wrap;gap:5px;
      padding:7px;background:var(--hud-panel);border:1px solid var(--hud-line);border-radius:12px;max-width:100%}
    #lighthouse .lhIdea.ready{animation:none}
    #lhGain{margin-top:5px;font-size:12px;width:max-content;max-width:95%} #lighthouse:has(details[open]) #lhGain{visibility:hidden}
    #hud #toast{top:137px;padding:7px 12px;border-radius:12px;width:max-content;max-width:calc(100% - 32px);font-size:13px}
    #hud #storyVoice{top:auto!important;bottom:120px;display:grid;gap:7px;text-align:left;cursor:default;
      width:max-content;max-width:min(445px,calc(100% - 28px));padding:9px 12px;border:1px solid var(--hud-line);
      border-radius:14px;color:var(--hud-ink);background:var(--hud-panel);font:14px/1.4 Segoe UI,sans-serif;
      box-shadow:0 5px 18px #101c2d36;text-shadow:none}
    #storyVoice .captionLine{max-height:25vh;overflow:auto;margin:0}
    #storyVoice .captionLine strong{color:var(--hud-gold);margin-right:.35em}
    #storyVoice .captionActions{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
    #storyVoice button{display:block;width:auto;height:auto;padding:4px 9px;border:0;border-radius:999px;
      background:#253c4f;color:var(--hud-ink);font:600 12px/1.4 Segoe UI,sans-serif}
    #storyVoice .gotIt{color:#182735;background:var(--hud-gold);margin-left:auto}
    #storyVoice button:hover,#lighthouse summary:hover{filter:brightness(1.18)}
    #hud #prompt{bottom:65px;padding:8px 11px;border-radius:999px;width:max-content;max-width:90vw;font-size:13px}
    #pickup{bottom:99px;padding:6px 10px;border-radius:999px;font-size:12px}
    #hud #packCue{bottom:99px;border-radius:999px;padding:7px 10px;font-size:13px}
    #hud #packHud{bottom:17px;border-radius:999px;font-size:12px}
    #hud #lhVoice,body #bag,#how{width:auto!important;min-height:30px;padding:5px 10px;border-radius:999px;
      font-size:12px;border-color:#b1c8da55;box-shadow:none}
    body #bag{top:calc(4% + 103px)} #how{top:calc(4% + 139px)} #hud #lhVoice{top:calc(4% + 175px)}
    #how kbd{padding:1px 4px;margin:0}
    #panel.board,#panel.conversation{border-radius:18px;border-color:#b1c8da55}
    @media(max-width:920px){#hud #lighthouse{top:82px} #hud #toast{top:164px}}
    @media(max-width:600px){
      #hud header,#buttons,#dispatch{top:9px} #hud header svg,#status{display:none}
      #hud header small{font-size:8px;letter-spacing:1.5px;margin-bottom:1px}
      #buttons button,#dispatch{height:33px} #buttons button{width:33px} #buttons{gap:5px}
      #dispatch{right:calc(3% + 76px);padding:0 8px;font-size:11px}
      #hud #lighthouse{top:53px} #lighthouse #lhGoal b{font-size:13px} #hud #toast{top:125px}
      body #bag{top:121px} #how{top:155px} #hud #lhVoice{top:189px}
      #hud footer{bottom:53px} #hud #radar{bottom:81px;width:70px}
      #hud #expandMap,body #access{bottom:158px} #hud:has(#expandMap:not([hidden])) ~ #access{bottom:192px}
      #hud #storyVoice{bottom:224px;font-size:13px;max-width:min(340px,calc(100% - 28px))}
    }
  `;
  document.head.append(style);
}
