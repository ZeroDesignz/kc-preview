/* Kink Collective - shared by every page */

/* Phone menu and FAQ accordion */
(function(){
{const m=document.getElementById('menu'),l=document.getElementById('links');m.addEventListener('click',()=>{const o=l.classList.toggle('on');m.setAttribute('aria-expanded',o)});l.addEventListener('click',()=>{l.classList.remove('on');m.setAttribute('aria-expanded',false)});
const ds=[...document.querySelectorAll('.join details')],calm=matchMedia('(prefers-reduced-motion:reduce)');ds.forEach(x=>x.removeAttribute('name'));
const move=(x,show)=>{const a=x.querySelector('.ans'),from=x.open?a.offsetHeight:0;a.getAnimations().forEach(n=>n.cancel());if(show)x.open=true;x.classList.toggle('shut',!show);const to=show?a.scrollHeight:0,end=()=>{if(!show)x.open=false;x.classList.remove('shut')};if(calm.matches)return end();const n=a.animate([{height:from+'px',opacity:show?.3:1},{height:to+'px',opacity:show?1:.3}],{duration:280,easing:'cubic-bezier(.2,.7,.2,1)',fill:show?'none':'forwards'});n.onfinish=()=>{end();n.cancel()}};
ds.forEach(x=>x.querySelector('summary').addEventListener('click',e=>{e.preventDefault();const show=!x.open||x.classList.contains('shut');ds.forEach(y=>{if(y!==x&&y.open&&!y.classList.contains('shut'))move(y,false)});move(x,show)}));
const k=document.getElementById('dock'),hh=document.querySelector('.hero');if(k&&hh)new IntersectionObserver(es=>k.classList.toggle('on',!es[es.length-1].isIntersecting)).observe(hh);}
})();

/* Next-Saturday dates */
(function(){
try{var d=new Date();d.setDate(d.getDate()+((6-d.getDay()+7)%7||7));var f=function(o){return d.toLocaleDateString("en-US",o)};document.querySelectorAll(".next-date").forEach(function(e){e.textContent=f({weekday:"short",month:"short",day:"numeric"})});document.querySelectorAll(".next-date-long").forEach(function(e){e.textContent=f({weekday:"long",month:"short",day:"numeric"})});}catch(e){}
})();

/* Sticky "Next circle" bar under the header */
(function(){try{
var src=document.querySelector('.hero .facts'),hdr=document.querySelector('.bar');if(!src||!hdr)return;
var c=document.createElement('div');c.className='facts-sticky';c.setAttribute('aria-hidden','true');c.inert=true;c.innerHTML=src.innerHTML;document.body.appendChild(c);
var on=null,tick=false;
var upd=function(){tick=false;var h=hdr.offsetHeight;document.documentElement.style.setProperty('--hdr',h+'px');var a=src.getBoundingClientRect().top<=h;if(a===on)return;on=a;c.classList.toggle('on',a);c.setAttribute('aria-hidden',a?'false':'true');c.inert=!a;src.style.visibility=a?'hidden':''};
var req=function(){if(!tick){tick=true;requestAnimationFrame(upd)}};
addEventListener('scroll',req,{passive:true});addEventListener('resize',req);upd();
}catch(e){}})();

/* closing background blend: measure the section above so --blend-amount means "this share of it" */
(function(){try{var c=document.querySelector('.close');if(!c||!c.previousElementSibling)return;var p=c.previousElementSibling;
var set=function(){c.style.setProperty('--above-h',p.offsetHeight+'px')};set();addEventListener('resize',set);addEventListener('load',set);}catch(e){}})();

/* Menu dropdowns (Programs, Resources): open on click or tap, close on outside click or Escape */
(function(){try{
var ds=[].slice.call(document.querySelectorAll('.drop'));if(!ds.length)return;
var shut=function(x){x.classList.remove('open');x.querySelector('.drop-btn').setAttribute('aria-expanded','false')};
ds.forEach(function(d){var b=d.querySelector('.drop-btn');b.addEventListener('click',function(e){e.stopPropagation();var o=!d.classList.contains('open');ds.forEach(shut);if(o){d.classList.add('open');b.setAttribute('aria-expanded','true')}})});
document.addEventListener('click',function(e){ds.forEach(function(d){if(!d.contains(e.target))shut(d)})});
document.addEventListener('keydown',function(e){if(e.key==='Escape')ds.forEach(shut)});
}catch(e){}})();

/* Homepage testimonials: arrow buttons move one card at a time */
(function(){try{
var t=document.querySelector('.voices-track');if(!t)return;
document.querySelectorAll('.vbtn').forEach(function(b){b.addEventListener('click',function(){var c=t.querySelector('li');var step=c?c.getBoundingClientRect().width+20:400;t.scrollBy({left:step*Number(b.dataset.dir),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})})});
}catch(e){}})();

/* Testimonials: long quotes show nine lines with a "Read the full story" button */
(function(){try{
document.querySelectorAll('.voices-track:not(.short) li').forEach(function(li,i){
  var p=li.querySelector('blockquote p');if(!p)return;
  if(p.scrollHeight<=p.clientHeight+2)return;
  var b=document.createElement('button');b.type='button';b.className='vmore';b.textContent='Read the full story';
  var id='vq'+i;p.id=id;b.setAttribute('aria-controls',id);b.setAttribute('aria-expanded','false');
  b.addEventListener('click',function(){var o=li.classList.toggle('open');b.setAttribute('aria-expanded',String(o));b.textContent=o?'Show less':'Read the full story'});
  li.querySelector('blockquote').after(b);
});
}catch(e){}})();
