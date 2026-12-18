{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const WA='447432818184';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* Mobile menu */
const mb=$('.menu-btn'), nav=$('.nav');
if(mb&&nav){mb.addEventListener('click',()=>{const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)})}
$$('.dd>button').forEach(b=>b.addEventListener('click',()=>{const d=b.parentElement;const o=d.classList.toggle('open');b.setAttribute('aria-expanded',o)}));
document.addEventListener('click',e=>{$$('.dd.open').forEach(d=>{if(!d.contains(e.target))d.classList.remove('open')})});

/* Slideshow */
$$('.slideshow').forEach(ss=>{
  const track=$('.slides',ss), slides=$$('.slide',ss), dots=$('.dots',ss), bar=$('.ss-bar',ss);
  let i=0,timer=null,start=0;const DUR=5500;
  dots.innerHTML=slides.map((_,n)=>`<button type="button" aria-label="Show photo ${n+1}"></button>`).join('');
  const db=$$('button',dots);
  const go=n=>{i=(n+slides.length)%slides.length;track.scrollTo({left:slides[i].offsetLeft,behavior:reduce?'auto':'smooth'});mark();restart()};
  const th=ss.nextElementSibling&&ss.nextElementSibling.classList.contains('thumbs')?$$('button',ss.nextElementSibling):[];
  th.forEach((b,n)=>b.addEventListener('click',()=>go(n)));
  const mark=()=>{db.forEach((d,n)=>d.setAttribute('aria-current',n===i));th.forEach((b,n)=>b.setAttribute('aria-current',n===i))};
  db.forEach((d,n)=>d.addEventListener('click',()=>go(n)));
  $('.ss-prev',ss).addEventListener('click',()=>go(i-1));
  $('.ss-next',ss).addEventListener('click',()=>go(i+1));
  ss.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')go(i-1);if(e.key==='ArrowRight')go(i+1)});
  let st;track.addEventListener('scroll',()=>{clearTimeout(st);st=setTimeout(()=>{const n=Math.round(track.scrollLeft/track.clientWidth);if(n!==i){i=n;mark();restart()}},120)});
  const tick=t=>{if(!start)start=t;const p=Math.min(1,(t-start)/DUR);if(bar)bar.style.width=(p*100)+'%';if(p>=1){go(i+1);return}timer=requestAnimationFrame(tick)};
  const restart=()=>{cancelAnimationFrame(timer);start=0;if(!reduce&&!ss.matches(':hover'))timer=requestAnimationFrame(tick);else if(bar)bar.style.width='0'};
  ss.addEventListener('mouseenter',()=>{cancelAnimationFrame(timer);if(bar)bar.style.width='0'});
  ss.addEventListener('mouseleave',restart);
  mark();restart();
});

/* Reveal on scroll + counters */
const revealAll=()=>$$('.reveal').forEach(el=>el.classList.add('in'));
if(!reduce&&'IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.05});
  $$('.reveal').forEach(el=>{const r=el.getBoundingClientRect();if(r.top<innerHeight)el.classList.add('in');else io.observe(el)});
  document.documentElement.classList.add('js-anim');
  setTimeout(revealAll,2500); // safety net: never leave content faded
}
const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;co.unobserve(e.target);
  const el=e.target,to=parseFloat(el.dataset.count),dec=(el.dataset.count.split('.')[1]||'').length,suf=el.dataset.suffix||'';
  if(reduce){el.textContent=to.toFixed(dec)+suf;return}
  const t0=performance.now();const step=t=>{const p=Math.min(1,(t-t0)/1400),v=to*(1-Math.pow(1-p,3));el.textContent=v.toFixed(dec)+suf;if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)}),{threshold:.5});
$$('[data-count]').forEach(el=>co.observe(el));

/* Roof problem finder */
const PROBLEMS={
  leak:{t:'Roof leak or damp patch on the ceiling',d:'Usually a slipped or cracked tile/slate, failed flashing around a chimney, or a split in a flat roof. We trace the source first, then repair it properly rather than patching over it.',href:'roof-repairs.html',l:'Roof repairs'},
  tiles:{t:'Missing, slipped or broken tiles and slates',d:'Storms and age loosen tiles and slates. Replacing them quickly stops water getting into the battens and felt underneath.',href:'roof-repairs.html',l:'Roof repairs'},
  old:{t:'Old roof, repeated repairs, sagging',d:'If the roof keeps needing repairs, a full re-roof with new membrane, battens and tiles or slates is often better value long term.',href:'new-roof-installation.html',l:'New roof installation'},
  flat:{t:'Flat roof pooling, blistering or cracking',d:'Felt flat roofs wear out. A seamless fibreglass (GRP) roof is a durable replacement for extensions, garages, dormers and balconies.',href:'flat-roofs-fibreglass.html',l:'Flat & fibreglass roofs'},
  gutter:{t:'Overflowing, blocked or leaking gutters',d:'Blocked gutters push water into walls and fascias. We clear, repair, re-align or replace gutters and downpipes.',href:'guttering.html',l:'Gutter services'},
  fascia:{t:'Rotten fascias or soffits, birds nesting',d:'Rotten timber boards let pests and damp in. We replace them with low-maintenance uPVC fascias, soffits and cladding.',href:'fascias-soffits-cladding.html',l:'Fascias & soffits'},
  light:{t:'Dark loft or a leaking roof window',d:'We fit new skylights and roof windows to brighten loft rooms, and reseal or replace leaking ones.',href:'skylights.html',l:'Skylights & roof windows'},
  damp:{t:'Condensation or mould in the loft',d:'Often a ventilation issue. Loft and roof ventilation lets moisture escape and protects your roof timbers.',href:'roof-repairs.html#ventilation',l:'Loft ventilation'}
};
const pf=$('#problem-finder');
if(pf){const chips=$('.chips',pf),out=$('.answer',pf);
  chips.innerHTML=Object.entries(PROBLEMS).map(([k,v])=>`<button type="button" class="chip" data-k="${k}" aria-pressed="false">${esc(v.t.split(' or ')[0].split(',')[0])}</button>`).join('');
  chips.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;$$('.chip',chips).forEach(c=>c.setAttribute('aria-pressed',c===b));const p=PROBLEMS[b.dataset.k];
    out.innerHTML=`<h3>${esc(p.t)}</h3><p>${esc(p.d)}</p><a class="btn btn-primary" href="${p.href}">${esc(p.l)} →</a> <a class="btn btn-wa" href="https://wa.me/${WA}?text=${encodeURIComponent('Hi Sharaf Roofing, I have a problem: '+p.t+'. Can you help?')}">WhatsApp us a photo</a>`});
}

/* Postcode checker */
const COVER=['E','EC','N','NW','SE','SW','W','WC','HA','UB','EN','WD','TW','KT','CR','SM','BR','IG','RM','DA'];
const CORE=['HA','NW','W','N','UB','WC','SW','EC'];
$$('.pc-check').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();
  const v=$('input',f).value.trim().toUpperCase().replace(/\s+/g,'');const out=$('.pc-out',f);
  const m=v.match(/^([A-Z]{1,2})\d/);
  if(!m){out.innerHTML='<p>Please enter a UK postcode, e.g. <b>HA9 6JU</b>.</p>';return}
  const area=m[1];
  if(CORE.includes(area))out.innerHTML=`<p><b>Yes — ${esc(v.slice(0,-3)||v)} is right in our patch.</b> We work across this area regularly. Call 0333 577 8184 or WhatsApp us for a quote.</p>`;
  else if(COVER.includes(area))out.innerHTML=`<p><b>Good news — we cover London and nearby areas, including ${esc(v.slice(0,-3)||v)}.</b> Get in touch and we'll confirm availability.</p>`;
  else out.innerHTML=`<p><b>${esc(v.slice(0,-3)||v)} may be outside our usual area.</b> Give us a call on 0333 577 8184 and we'll let you know if we can help.</p>`;
}));

/* Quote form → WhatsApp / email */
$$('.quote-form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();
  const d=Object.fromEntries(new FormData(f));const out=$('.form-out',f);
  if(!d.name||!d.phone){out.classList.add('show');out.innerHTML='<p><b>Please add your name and phone number.</b></p>';return}
  const msg=`Quote request — Sharaf Roofing\nName: ${d.name}\nPhone: ${d.phone}\nPostcode: ${d.postcode||'-'}\nService: ${d.service||'-'}\nDetails: ${d.message||'-'}`;
  out.classList.add('show');
  out.innerHTML=`<p><b>Thanks ${esc(d.name)} — your request is ready to send.</b> Choose how to send it (you can attach roof photos on WhatsApp):</p><div class="row"><a class="btn btn-wa" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}">Send on WhatsApp</a><a class="btn btn-dark" href="mailto:info@sharafroofing.co.uk?subject=${encodeURIComponent('Quote request from '+d.name)}&body=${encodeURIComponent(msg)}">Send by email</a></div><p class="note">WhatsApp 07432 818184 · info@sharafroofing.co.uk</p>`;
}));

/* Lightbox */
const lb=$('.lightbox');
if(lb){const img=$('img',lb),cap=$('p',lb);let last;
  $$('.gallery button').forEach(b=>b.addEventListener('click',()=>{last=b;img.src=b.dataset.full;img.alt=$('img',b).alt;cap.textContent=$('span',b)?.textContent||'';lb.classList.add('open');$('.lb-close',lb).focus()}));
  const close=()=>{lb.classList.remove('open');last&&last.focus()};
  $('.lb-close',lb).addEventListener('click',close);lb.addEventListener('click',e=>{if(e.target===lb)close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
}
$$('.yr').forEach(y=>y.textContent=new Date().getFullYear());
}
