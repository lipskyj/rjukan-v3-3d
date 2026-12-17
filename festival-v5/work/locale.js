import guide from './he-guide.js';
import town from './he-town.js';
import activities from './he-activities.js';
import story from './he-story.js';
import challenge from './he-challenge.js';

// Keep English identifiers, answer indexes and save data independent of the display language.
const normalize = s => s.trim().replace(/\s+/g, ' ');
const escapePattern = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const variable = /\{(\d+)\}/g;
export function createHebrew() {
  const phrases = new Map(), patterns = [], cache = new Map();
  for (const [key, value] of Object.entries({...town,...activities,...story,...challenge,...guide})) {
    const source = normalize(key);
    if (!source) continue;
    const parts = source.split(variable);
    if (parts.length === 1) {
      phrases.set(source.toLowerCase(), value.trim());
      const fragment=source.replace(/^·\s*|\s*·$/g,'').toLowerCase();
      if (fragment && !phrases.has(fragment)) phrases.set(fragment,value.trim().replace(/^·\s*|\s*·$/g,''));
    }
    else {
      const fixed = parts.filter((_,i) => !(i%2));
      const slots = parts.filter((_,i) => i%2);
      // Only whole messages match. Prefer the most specific sentence over a short label.
      patterns.push({fixed, slots, value, size: fixed.join('').length});
    }
  }
  patterns.sort((a,b)=>b.size-a.size);
  const fragments = [...phrases.keys()].filter(k=>/[a-z]{2}/i.test(k)).sort((a,b)=>b.length-a.length);
  const words = new RegExp(`(?<![a-z])(?:${fragments.map(escapePattern).join('|')})(?![a-z])`, 'gi');
  function translate(text, depth=0) {
    if (!/[a-z]/i.test(text) || depth>6) return text;
    const key = normalize(text), lower = key.toLowerCase();
    if (phrases.has(lower)) return phrases.get(lower);
    for (const {fixed,slots,value,size} of patterns) {
      if (!size || key.length<=size || !key.startsWith(fixed[0]) || !key.endsWith(fixed.at(-1))) continue;
      let offset=fixed[0].length;
      const args=[];
      for (let i=1;i<fixed.length;i++) {
        const end=i===slots.length ? key.length-fixed[i].length : key.indexOf(fixed[i],offset);
        if (end<offset) break;
        args[slots[i-1]]=key.slice(offset,end);
        offset=end+fixed[i].length;
      }
      if (offset===key.length) return value.replace(variable,(_,n)=>translate(args[n]??'',depth+1));
    }
    // HUD rows combine independent messages with separators and hotkeys.
    if (key.includes(' · ')) return key.split(' · ').map(s=>translate(s,depth+1)).join(' · ');
    const prefix=key.match(/^((?:[☀✓▶◆●○✦]|\d+[.)]?|[A-Z]|Esc|Space|Enter) +)(.+)$/);
    if (prefix && !/^(A|I) [a-z]/.test(key)) return prefix[1]+translate(prefix[2],depth+1);
    return key.replace(words,word=>phrases.get(word.toLowerCase()));
  }
  return text=>{
    if (typeof text!=='string'||!/[a-z]/i.test(text)) return text;
    if (cache.has(text)) return cache.get(text);
    const result=text.replace(/\S[\s\S]*\S|\S/,s=>translate(s));
    if (cache.size>=1500) cache.clear();
    cache.set(text,result);
    return result;
  };
}

export const localize = typeof document!=='undefined' && document.documentElement.lang==='he' ? createHebrew() : text=>text;

// Legacy panels are built with a mixture of HTML, text nodes and live updates.
// Translate only the changed view nodes, never markup, inputs, or the game model.
export function localizeView() {
  if (document.documentElement.lang!=='he') return;
  document.title=localize(document.title);
  const attributes=['title','placeholder','aria-label','alt'];
  function visit(node) {
    if (!node.isConnected || node.parentElement?.closest('[translate=no],script,style,textarea,kbd')) return;
    if (node.nodeType===Node.TEXT_NODE) {
      const text=localize(node.data);
      if (text!==node.data) node.data=text;
    } else if (node.nodeType===Node.ELEMENT_NODE && !node.matches('script,style,textarea,kbd,[translate=no]')) {
      for (const key of attributes) {
        const value=node.getAttribute(key);
        if (value && localize(value)!==value) node.setAttribute(key,localize(value));
      }
      node.childNodes.forEach(visit);
    }
  }
  visit(document.body);
  const observer=new MutationObserver(records=>{
    for (const record of records) {
      if(record.type==='childList') record.addedNodes.forEach(visit);
      else visit(record.target);
    }
    // Don't feed our own translations back into the catalog.
    observer.takeRecords();
  });
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:attributes});
}
