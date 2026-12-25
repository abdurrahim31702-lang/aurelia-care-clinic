// Aurelia Care Clinic — interactions
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

// Animated counters
document.querySelectorAll('[data-count]').forEach(el=>{
  const target=+el.dataset.count;let started=false;
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting&&!started){started=true;
    const t0=performance.now();const tick=t=>{const p=Math.min((t-t0)/1400,1);
      el.textContent=Math.round(target*(1-Math.pow(1-p,3))).toLocaleString('en-IN')+(p===1?'+':'');
      if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick);o.disconnect()}}).observe(el);
});

// Mobile menu
const nav=document.querySelector('.nav nav');
document.getElementById('menuBtn').addEventListener('click',()=>nav.classList.toggle('open'));
nav.addEventListener('click',()=>nav.classList.remove('open'));

// Booking form (demo: validates + confirms; wire to your CRM/WhatsApp API in production)
const form=document.getElementById('bookForm'),msg=document.getElementById('formMsg');
form.date.min=new Date().toISOString().split('T')[0];
form.addEventListener('submit',e=>{e.preventDefault();
  if(!form.checkValidity()){msg.textContent='Please fill name, a valid phone and date.';form.reportValidity();return}
  const d=new FormData(form);
  msg.textContent=`✓ Thank you, ${d.get('name').split(' ')[0]}! ${d.get('speciality')} requested for ${d.get('date')} at ${d.get('time')}. We will confirm on ${d.get('phone')} within 15 minutes (clinic hours).`;
  form.reset();
});

// --- 3D DNA helix (Three.js) ---
(function(){const c=document.getElementById('dna3d');if(!c)return;if(!window.THREE){const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';s.onload=()=>location.hash==='#no-reload'||initDNA();document.head.append(s);return}initDNA();function initDNA(){
const r=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true});r.setSize(340,340);
const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,.1,100);cam.position.z=9;
const g=new THREE.Group();s.add(g);
const m1=new THREE.MeshStandardMaterial({color:0x14a3a1,roughness:.25,metalness:.35});
const m2=new THREE.MeshStandardMaterial({color:0xd9a441,roughness:.25,metalness:.35});
for(let i=0;i<42;i++){const t=i/42*Math.PI*4,y=(i/41-.5)*6.4;
[[Math.cos(t),m1],[-Math.cos(t),m2]].forEach(([x,m])=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.16,20,20),m);b.position.set(x*1.25,y,Math.sin(t)*1.25*(x>0?1:-1));g.add(b)});
const rod=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,2.5,8),new THREE.MeshStandardMaterial({color:0x9fc9c4}));rod.position.y=y;rod.rotation.z=Math.PI/2;rod.rotation.y=-t;g.add(rod)}
s.add(new THREE.AmbientLight(0xffffff,.75));const L=new THREE.PointLight(0xffffff,1.4);L.position.set(4,5,6);s.add(L);
let tx=.4,ty=0;c.addEventListener('pointermove',e=>{const b=c.getBoundingClientRect();ty=((e.clientX-b.left)/b.width-.5)*1.6;tx=((e.clientY-b.top)/b.height-.5)*.9});
(function anim(){requestAnimationFrame(anim);g.rotation.y+=.012+(ty-g.rotation.y)*.04;g.rotation.x+=(tx-g.rotation.x)*.04;r.render(s,cam)})();}})();

// --- 3D tilt cards ---
document.querySelectorAll('.service,.doctor,.plan').forEach(card=>{
card.addEventListener('pointermove',e=>{const b=card.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;card.style.transform=`perspective(900px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateY(-5px)`});
card.addEventListener('pointerleave',()=>card.style.transform='')});

// --- Inbuilt assistant (rule-based demo; connect LLM API in production) ---
const panel=document.getElementById('aiPanel'),msgs=document.getElementById('aiMsgs');
document.getElementById('aiFab').onclick=()=>{panel.hidden=!panel.hidden;document.getElementById('aiInput').focus()};
document.getElementById('aiClose').onclick=()=>panel.hidden=true;
function say(text,me){const p=document.createElement('p');p.className=me?'me':'bot';p.textContent=text;msgs.append(p);msgs.scrollTop=msgs.scrollHeight}
function answer(q){q=q.toLowerCase();
if(/book|appointment|visit/.test(q)){document.getElementById('book').scrollIntoView({behavior:'smooth'});return 'Opening booking for you 📅 Pick speciality, date and time — we confirm within 15 minutes in clinic hours. Same-day slots: today 4:30 PM onwards.'}
if(/price|pricing|cost|plan|fee/.test(q))return 'Consultation ₹499/visit. Family Care ₹1,499/month (family of 4, unlimited consults + annual screening). Executive ₹2,999/month with cardiac screening. No surprise charges — pricing is confirmed before treatment.';
if(/doctor|physician/.test(q))return 'Dr Ananya Sen (Chief Physician), Dr Rohan Mehta (Cardiology), Dr Priya Nair (Paediatrics). All first consultations are a full 30 minutes.';
if(/time|timing|open|hour/.test(q))return 'Open every day 8 AM – 9 PM. Emergency line 24×7: +91 90000 00000.';
if(/cardio|heart|ecg/.test(q))return 'Cardiology with Dr Rohan Mehta: ECG, echo, stress test and preventive screening. Shall I open booking? Say “book”.';
if(/child|paediatric|pediatric|vaccine/.test(q))return 'Paediatrics with Dr Priya Nair — vaccinations, growth tracking, gentle care. Say “book” and I’ll open the form.';
if(/report|lab|test/.test(q))return 'In-house lab: most reports digitally within 6 hours, reviewed personally by your doctor.';
if(/emergency/.test(q))return '🚨 Please call +91 90000 00000 now (24×7), or your local emergency number.';
if(/hi|hello|namaste/.test(q))return 'Namaste 🙏 Ask me about services, doctors, pricing, timings — or say “book” to book a visit.';
return 'I can help with booking, pricing, doctors, timings, cardiology, paediatrics and reports. Try one of those — or call +91 90000 00000.'}
document.getElementById('aiForm').addEventListener('submit',e=>{e.preventDefault();const i=document.getElementById('aiInput');if(!i.value.trim())return;say(i.value,true);const q=i.value;i.value='';setTimeout(()=>say(answer(q)),450)});
document.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{say(b.textContent,true);setTimeout(()=>say(answer(b.textContent)),400)});

// Guided intent quiz -> booking
document.querySelectorAll('.quiz-grid button').forEach(b=>b.onclick=()=>{
document.getElementById('quizMsg').textContent='✓ '+b.dataset.q+' — opening booking with this noted.';
const note=document.querySelector('[name=note]');if(note)note.value=b.dataset.q;
setTimeout(()=>document.getElementById('book').scrollIntoView({behavior:'smooth'}),500)});
