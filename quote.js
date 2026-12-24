// Header ground, gate settings and the email draft. Works without the 3D scene.
(()=>{const q=s=>document.querySelector(s),D=document.documentElement,pin=q('.pin'),K=['top','fill','fin'];
const head=()=>{const b=pin.getBoundingClientRect().bottom;D.classList.toggle('past',scrollY>40);D.classList.toggle('done',b<70)};addEventListener('scroll',head,{passive:true});head();
const on=k=>q('#s-'+k).selectedOptions[0],spec=()=>`Gates ${(+q('#width').value).toFixed(1)} m wide, with ${on('top').dataset.t}, ${on('fill').dataset.t} and ${on('fin').dataset.t}.`;
const show=()=>{q('#w-out').textContent=(+q('#width').value).toFixed(1)+' m';q('#spec').textContent=spec();q('#yours').setAttribute('aria-label',spec());
  dispatchEvent(new CustomEvent('gates',{detail:{W:+q('#width').value,...Object.fromEntries(K.map(k=>[k,on(k).value]))}}))};
K.forEach(k=>q('#s-'+k).addEventListener('change',show));q('#width').addEventListener('input',show);
// a thumb that scrolls the page across the slider must not change the width
let w0;q('#width').addEventListener('pointerdown',e=>w0=e.target.value);q('#width').addEventListener('pointercancel',e=>{e.target.value=w0;show()});
if(K.some(k=>q('#s-'+k).selectedIndex)||q('#width').value!=3.4)show();
q('#form').addEventListener('submit',e=>{e.preventDefault();const more=[...document.querySelectorAll('fieldset :checked')].map(x=>x.value),town=q('#town').value.trim();
  const body=`Hello Paul,\n\nI'm thinking about gates.\n${spec()}\nThey'd be ${q('#place').value}${town?`, in ${town}`:''}.\n${more.length?`I'd also like to ask about ${more.join(', ').replace(/, ([^,]*)$/,' and $1')}.\n`:''}\nCould we arrange a consultation?\n\nThank you`;
  const u=`mailto:wroughtironshop2000@gmail.com?subject=${encodeURIComponent('Gates'+(town?' in '+town:''))}&body=${encodeURIComponent(body)}`;e.target.dataset.mail=u;location.href=u;q('#note').textContent='Your email app should be open with the details filled in. Check it, then send.'})})();
