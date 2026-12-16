/* ---------- realce de sintaxe (leve) ---------- */
const esc = s => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
function hl(src, lang){
  const rules = {
    json: [[/"(?:[^"\\]|\\.)*"(?=\s*:)/y,"k"],[/"(?:[^"\\]|\\.)*"/y,"s"],[/-?\b\d+(?:\.\d+)?\b/y,"n"],[/\b(?:true|false|null)\b/y,"f"]],
    sh:   [[/#[^\n]*/y,"c"],[/"(?:[^"\\]|\\.)*"/y,"s"],[/'[^']*'/y,"s"],[/\$[A-Z_][A-Z0-9_]*|\$\{[^}]+\}/y,"v"],[/(?<=\s)-{1,2}[A-Za-z][\w-]*/y,"o"],[/\b(?:curl|export)\b/y,"f"]],
    http: [[/^[A-Za-z-]+(?=:)/my,"h"]],
    js:   [[/\/\/[^\n]*/y,"c"],[/`(?:[^`\\]|\\.)*`/y,"s"],[/"(?:[^"\\]|\\.)*"/y,"s"],[/\b(?:const|let|await|async|function|return|for|if|try|catch|throw|new)\b/y,"f"],[/\b\d+\b/y,"n"],[/\b(?:true|false|null)\b/y,"n"]],
    py:   [[/#[^\n]*/y,"c"],[/f?"(?:[^"\\]|\\.)*"/y,"s"],[/'(?:[^'\\]|\\.)*'/y,"s"],[/\b(?:import|def|for|in|if|return|try|except|raise|pass|range|len)\b/y,"f"],[/\b\d+\b/y,"n"]],
    php:  [[/\/\/[^\n]*/y,"c"],[/"(?:[^"\\]|\\.)*"/y,"s"],[/\$\w+/y,"v"],[/\b(?:true|false|null|echo)\b/y,"f"],[/\b[A-Z_]{4,}\b/y,"h"]],
  }[lang];
  if(!rules) return esc(src);
  let out="", i=0, plain="";
  while(i<src.length){
    let hit=null;
    for(const [re,cls] of rules){ re.lastIndex=i; const m=re.exec(src); if(m && m.index===i && m[0].length){ hit=[m[0],cls]; break; } }
    if(hit){ out+=esc(plain)+`<span class="tk-${hit[1]}">${esc(hit[0])}</span>`; plain=""; i+=hit[0].length; }
    else { plain+=src[i++]; }
  }
  return out+esc(plain);
}
document.querySelectorAll("pre[class^=lang-]").forEach(pre=>{
  const lang = pre.className.replace("lang-","");
  pre.innerHTML = hl(pre.textContent, lang);
});

/* ---------- separadores de linguagem (sincronizados) ---------- */
function setLang(t){
  document.querySelectorAll('[data-tabs]').forEach(box=>{
    const has = box.querySelector(`.tab[data-t="${t}"]`); if(!has) return;
    box.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on', b.dataset.t===t));
    box.querySelectorAll('pre[data-p]').forEach(p=>p.hidden = p.dataset.p!==t);
  });
  try{ localStorage.setItem('nsg-lang', t) }catch(e){}
}
document.querySelectorAll('.code .tab').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.t)));
try{ const s=localStorage.getItem('nsg-lang'); if(s) setLang(s) }catch(e){}

/* ---------- copiar ---------- */
function flash(b, txt){ const o=b.textContent; b.textContent=txt; b.classList.add('done'); setTimeout(()=>{b.textContent=o;b.classList.remove('done')},1400); }
document.querySelectorAll('.code .copy').forEach(b=>b.addEventListener('click',()=>{
  const pre=[...b.closest('.code').querySelectorAll('pre')].find(p=>!p.hidden);
  navigator.clipboard.writeText(pre.textContent).then(()=>flash(b,'Copiado ✓'));
}));
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',()=>navigator.clipboard.writeText(b.dataset.copy).then(()=>flash(b,'✓'))));

/* ---------- índice activo ---------- */
const links=[...document.querySelectorAll('nav.side a')];
const targets=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
const io=new IntersectionObserver(es=>{
  es.forEach(e=>{ if(e.isIntersecting){ links.forEach(a=>a.classList.toggle('on', a.getAttribute('href')==='#'+e.target.id)); } });
},{rootMargin:'-80px 0px -70% 0px'});
targets.forEach(t=>io.observe(t));
const side=document.getElementById('side');
document.getElementById('menuBtn').addEventListener('click',()=>side.classList.toggle('open'));
links.forEach(a=>a.addEventListener('click',()=>side.classList.remove('open')));

/* ---------- calculadora de segmentos ---------- */
const GSM = new Set(("@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà").split(""));
const EXT = new Set("^{}\\[~]|€\f".split(""));
const inp=document.getElementById('calcIn');
function calc(){
  const t=inp.value; const chars=[...t];
  const bad=[...new Set(chars.filter(c=>!GSM.has(c)&&!EXT.has(c)))];
  const gsm = bad.length===0;
  let len, seg;
  if(gsm){ len=chars.reduce((n,c)=>n+(EXT.has(c)?2:1),0); seg= len<=160?1:Math.ceil(len/153); }
  else { len=t.length; seg= len<=70?1:Math.ceil(len/67); } // UTF-16: um emoji conta 2
  if(!t.length) seg=0;
  const over = seg>6 || t.length>1000;
  const enc=document.getElementById('cEnc');
  enc.textContent= gsm?'GSM-7':'UCS-2'; enc.className= gsm?'gsm':'ucs';
  document.getElementById('cLen').textContent=len;
  const s=document.getElementById('cSeg'); s.textContent=seg; s.className=over?'bad':'';
  const c=document.getElementById('cCost'); c.textContent= over?'recusada':`${seg} SMS`; c.className=over?'bad':'';
  const cap = gsm ? (seg<=1?160:153*seg) : (seg<=1?70:67*seg);
  document.getElementById('calcBar').style.width = Math.min(100, len/cap*100)+'%';
  const why=document.getElementById('cWhy');
  if(over) why.innerHTML='Acima de 6 segmentos ou de 1 000 caracteres: <strong>400 validation_error</strong>.';
  else if(!gsm) why.innerHTML='UCS-2 por causa de: '+bad.slice(0,12).map(x=>`<mark>${esc(x)}</mark>`).join(' ')+` · Trocando-os por letras sem acento, seriam ${(()=>{const l=chars.reduce((n,ch)=>n+(EXT.has(ch)?2:1),0);return l<=160?1:Math.ceil(l/153)})()} SMS.`;
  else why.innerHTML= seg<=1 ? `Cabem mais ${160-len} caracteres neste segmento.` : `Mensagem longa: ${seg} segmentos de até 153 caracteres.`;
}
inp.addEventListener('input',calc); calc();

/* ---------- tema: claro, escuro ou automático ---------- */
(function(){
  const root=document.documentElement, mq=window.matchMedia("(prefers-color-scheme: dark)");
  const btns=[...document.querySelectorAll(".theme button")];
  function apply(pref){
    const dark = pref==="dark" || (pref==="auto" && mq.matches);
    root.setAttribute("data-theme", dark?"dark":"light");
    root.setAttribute("data-theme-pref", pref);
    btns.forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.theme===pref)));
    try{ localStorage.setItem("nsg-theme", pref) }catch(e){}
  }
  btns.forEach(b=>b.addEventListener("click",()=>apply(b.dataset.theme)));
  mq.addEventListener("change",()=>{ if(root.getAttribute("data-theme-pref")==="auto") apply("auto") });
  apply(root.getAttribute("data-theme-pref")||"auto");
})();
