// Decorative motion never hides content, and is skipped for reduced-motion users.
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
let revealObserver;
function installMotion(){
 revealObserver?.disconnect();
 if(motionPreference.matches||!('IntersectionObserver'in window))return;
 revealObserver=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('visual-arrive');revealObserver.unobserve(entry.target);}
 },{threshold:0.12});
 document.querySelectorAll('.destination-photo img,.experience-photo,.planner-visual img').forEach(el=>revealObserver.observe(el));
}
installMotion();motionPreference.addEventListener('change',installMotion);
document.getElementById('photo-credits')?.addEventListener('click',()=>{
 document.getElementById('info-title').textContent='Fotografie di viaggio';
 const body=document.getElementById('info-body');body.replaceChildren();
 const intro=document.createElement('p');intro.textContent='Fotografie da Unsplash, ottimizzate per il sito. Le immagini illustrano le destinazioni e non rappresentano strutture prenotabili.';body.append(intro);
 for(const [label,url] of [
  ['Roma · Colosseo','https://unsplash.com/photos/a-very-large-building-with-a-sky-background-IkUpS4Ntv8M'],
  ['Toscana · Stefano Consoli','https://unsplash.com/es/fotos/una-vista-de-un-valle-verde-con-montanas-al-fondo-MEPIivJdoZE'],
  ['Puglia · Polignano a Mare','https://unsplash.com/s/photos/polignano-a-mare'],
  ['Dolomiti · Ayisha Suhana','https://unsplash.com/fr/photos/un-lac-entoure-de-montagnes-sous-un-ciel-bleu-nuageux-rN7NaY5bTdo']
 ]){const p=document.createElement('p'),a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.className='text-button';p.append(a);body.append(p);}
 document.getElementById('info-dialog').showModal();
});


// Keep the collapsed journey control current without changing saved-trip behaviour.
const journeyDetails=document.getElementById('journey-details');
const stayForm=document.getElementById('stay-search');
function syncJourneySummary(){
 const start=document.getElementById('checkin').value,end=document.getElementById('checkout').value;
 const guests=document.getElementById('guests').selectedOptions[0]?.textContent||'';
 const fmt=v=>new Date(v+'T12:00:00').toLocaleDateString('it-IT',{day:'numeric',month:'short'});
 document.getElementById('journey-summary').textContent=start&&end?fmt(start)+' – '+fmt(end)+' · '+guests:'Scegli quando partire';
}
stayForm.addEventListener('change',()=>requestAnimationFrame(syncJourneySummary));
stayForm.addEventListener('invalid',e=>{if(journeyDetails.contains(e.target))journeyDetails.open=true;},true);
window.addEventListener('load',syncJourneySummary);
window.addEventListener('pageshow',syncJourneySummary);
new MutationObserver(syncJourneySummary).observe(document.getElementById('search-summary'),{childList:true});
requestAnimationFrame(syncJourneySummary);
