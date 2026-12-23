import {restoreTripDocument} from './travel.js';

// Editorial ideas, not accommodation inventory or confirmed departures.
const catalog={
 bnb:[
  {title:'Roma, tra piazze e quartieri',place:'Roma',region:'Lazio',image:'roma',tag:'Città d’arte',description:'Una base ben collegata e due giornate da vivere a piedi, tra centro storico e quartieri.',notes:'Scegli una zona ben collegata. Alterna le visite del centro alle pause nei quartieri. Verifica gli ingressi ai monumenti prima di partire.'},
  {title:'Firenze, un weekend d’arte',place:'Firenze',region:'Toscana',image:'toscana',tag:'Cultura',description:'Musei, passeggiate sull’Arno e tempo per scoprire la cucina toscana.',notes:'Dedica una giornata al centro e una all’Oltrarno. Controlla prenotazioni e aperture dei musei sui siti ufficiali.'},
  {title:'Puglia, il ritmo dei borghi',place:'Puglia',region:'Puglia',image:'puglia',tag:'Borghi e mare',description:'Pietra bianca, centri storici e una base comoda per esplorare i dintorni.',notes:'Scegli una sola area tra Valle d’Itria, Gargano e Salento. Verifica distanze e trasporti prima di fissare la base.'}
 ],
 crociere:[
  {title:'Mediterraneo da Civitavecchia',place:'Mediterraneo',region:'Mediterraneo',image:'puglia',tag:'Porto: Civitavecchia',description:'Un’idea per partire dal Lazio e scoprire il Mediterraneo. Rotte e scali dipendono dalla compagnia.',notes:'Idea di viaggio, non partenza confermata. Verifica compagnia, porto, calendario, scali e durata. Prevedi il tempo necessario per raggiungere Civitavecchia e per l’imbarco.'},
  {title:'Le isole greche',place:'Isole greche',region:'Isole greche',image:'puglia',tag:'Isole e cultura',description:'Paesaggi mediterranei e città da esplorare durante gli scali, secondo l’itinerario scelto.',notes:'Confronta porti di partenza e scali effettivi. Verifica tempi a terra, escursioni e documenti richiesti. Gli orari vanno confermati dalla compagnia.'},
  {title:'Nord Europa, nuovi orizzonti',place:'Nord Europa',region:'Nord Europa',image:'dolomiti',tag:'Paesaggi e città',description:'Un’ispirazione tra città portuali e paesaggi del nord. Scegli la stagione in base alla rotta.',notes:'Scegli prima l’area: fiordi, Baltico o città del Nord Europa. Controlla porto, stagione, collegamenti e requisiti di viaggio. Nessuna rotta o tariffa è confermata da questa proposta.'}
 ],
 agriturismi:[
  {title:'Toscana, tra colline e borghi',place:'Toscana',region:'Toscana',image:'toscana',tag:'Borghi e sapori',description:'Una pausa rurale con pochi spostamenti, cucina del territorio e paesaggi da vivere con calma.',notes:'Scegli un’area tra Chianti, Siena e Val d’Orcia. Verifica direttamente con la struttura i servizi, la ristorazione e le esperienze disponibili.'},
  {title:'Umbria, il cuore verde',place:'Umbria',region:'Umbria',image:'toscana',tag:'Campagna',description:'Borghi raccolti, passeggiate e un soggiorno immerso nei ritmi della campagna.',notes:'Scegli una base e limita gli spostamenti. Concorda eventuali pasti e attività con il gestore e verifica i collegamenti se viaggi senza auto.'},
  {title:'Puglia, paesaggi mediterranei',place:'Puglia',region:'Puglia',image:'puglia',tag:'Natura e territorio',description:'Campagne, uliveti e borghi: una traccia per organizzare un soggiorno fuori dalla fretta.',notes:'Verifica la posizione della struttura, le distanze dal mare e i servizi stagionali. Le fotografie rappresentano il territorio, non agriturismi prenotabili.'},
  {title:'Trentino-Alto Adige, nella natura',place:'Trentino-Alto Adige',region:'Trentino-Alto Adige',image:'dolomiti',tag:'Montagna',description:'Una base tra valli e paesi per unire ospitalità rurale e attività adatte alla stagione.',notes:'Scegli una valle e attività compatibili con esperienza e stagione. Verifica meteo, accessibilità e aperture con i gestori e le fonti locali.'}
 ],
 noleggio:[
  {title:"Noleggio auto, furgoni e camper",place:"Italia",region:"Italia",image:"dolomiti",tag:"Auto e mezzi",description:"Una sezione dedicata a chi vuole organizzare gli spostamenti con un’auto, un furgone, un camper o un mezzo per le proprie attività.",notes:"Noleggio.app è in preapertura. Le richieste sono gratuite; offerte, prezzi e disponibilità vanno verificati direttamente con il noleggiatore."}
 ],
 cantine:[
  {title:'Marchesi Antinori',place:'Bargino, Toscana',region:'Toscana',image:'toscana',tag:'Chianti Classico',description:'Un punto di partenza per conoscere il territorio del Chianti e la cultura del vino.',notes:'Scheda editoriale, non visita prenotata. Contatta la cantina per confermare possibilità di visita, orari, costi e condizioni. Organizza il trasporto senza guidare dopo una degustazione.',url:'https://www.cantine.app/cantine/antinori-chianti-classico'},
  {title:'Bellavista',place:'Erbusco, Lombardia',region:'Lombardia',image:'toscana',tag:'Franciacorta',description:'Un’idea di visita in Franciacorta, da abbinare alla scoperta dei dintorni.',notes:'Scheda editoriale, non adesione confermata del produttore. Verifica direttamente visite e disponibilità. Prevedi un trasferimento sicuro dopo la degustazione.',url:'https://www.cantine.app/cantine/franciacorta-bellavista'},
  {title:'Planeta',place:'Menfi, Sicilia',region:'Sicilia',image:'puglia',tag:'Vini di Sicilia',description:'Un’ispirazione per un viaggio tra paesaggio siciliano e cultura vitivinicola.',notes:'Concorda la sede e il tipo di esperienza con la cantina. Le condizioni di visita possono variare: verifica direttamente prima di partire.',url:'https://www.cantine.app/cantine/planeta-sicilia'},
  {title:'Arnaldo Caprai',place:'Montefalco, Umbria',region:'Umbria',image:'toscana',tag:'Sagrantino',description:'Montefalco e il suo territorio, per un itinerario tra borghi e tradizioni del vino.',notes:'Scheda editoriale. Conferma con il produttore visite, disponibilità e condizioni. Non metterti alla guida dopo la degustazione.',url:'https://www.cantine.app/cantine/sagrantino-arnaldo-caprai'}
 ]
};
const normalize=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('it').trim();
const make=(tag,text,className)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(className)n.className=className;return n;};
const panels=[...document.querySelectorAll('[data-network-panel]')];
const nav=document.getElementById('network-nav');
function activate(){
 const key=location.hash.slice(1);
 const selected=Object.hasOwn(catalog,key)?key:(nav.querySelector('[aria-current]')?.hash.slice(1)||'bnb');
 for(const panel of panels)panel.hidden=panel.id!==selected;
 for(const a of document.querySelectorAll('#network-nav a,.network-shortcuts a')){const active=a.hash==='#'+selected;a.classList.toggle('selected',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}
 const activeLink=nav.querySelector('[aria-current]');
 if(activeLink)nav.scrollLeft=Math.max(0,activeLink.offsetLeft-nav.clientWidth+activeLink.offsetWidth+8);
}
function plan(item){
 const searchForm=document.getElementById('stay-search');
 // Keep the shared journey dates and travellers; the destination comes from the chosen idea.
 const checkin=document.getElementById('checkin'),checkout=document.getElementById('checkout');
 if(!checkin.checkValidity()||!checkout.checkValidity()){
  document.getElementById('network-status').textContent='Scegli le date del viaggio nel modulo di ricerca prima di continuare.';
  searchForm.scrollIntoView({block:'center'});checkin.reportValidity();checkout.reportValidity();return;
 }
 const trip={destination:item.place,checkin:checkin.value,checkout:checkout.value,guests:Number(document.getElementById('guests').value),plan:`${item.title}\n\n${item.description}\n\n${item.notes}`};
 if(restoreTripDocument(trip))document.getElementById('network-status').textContent='Idea aggiunta al tuo itinerario. Puoi modificarla e salvarla nei tuoi viaggi.';
}
function render(panel){
 const key=panel.id,form=panel.querySelector('form'),query=normalize(form.elements.query.value),region=form.elements.region.value;
 const items=catalog[key].filter(i=>(!region||i.region===region)&&normalize(`${i.title} ${i.place} ${i.tag}`).includes(query));
 const list=panel.querySelector('[data-network-results]');list.replaceChildren();
 panel.querySelector('[data-network-count]').textContent=`${items.length} ${items.length===1?'idea da esplorare':'idee da esplorare'}`;
 for(const item of items){
  const card=make('article',null,'network-idea');
  const image=document.createElement('img');image.src=`/assets/${item.image}.webp`;image.alt='';image.loading='lazy';image.width=480;image.height=300;
  const body=make('div',null,'network-idea-body');body.append(make('span',item.tag,'network-tag'),make('h4',item.title),make('p',item.place,'network-place'),make('p',item.description));
  const actions=make('div',null,'network-idea-actions');
  const details=make('button','Leggi i consigli','text-button');details.type='button';details.addEventListener('click',()=>{
   document.getElementById('info-title').textContent=item.title;
   const content=document.getElementById('info-body');content.replaceChildren(make('p',item.description),make('p',item.notes));
   if(item.url){const a=make('a','Scheda editoriale su Cantine.app','secondary');a.href=item.url;content.append(a);}
   document.getElementById('info-dialog').showModal();
  });
  const create=make('button','Crea itinerario','secondary');create.type='button';create.addEventListener('click',()=>plan(item));
  actions.append(details,create);body.append(actions);if(key==='cantine'){const cover=make('div',null,'network-wine-cover');cover.append(make('span','Cantine.app'),make('strong',item.region));card.append(cover,body);}else card.append(image,body);list.append(card);
 }
 if(!items.length){const empty=make('div',null,'network-empty');empty.append(make('h4','Nessuna idea con questi filtri'),make('p','Prova un’altra ricerca o visualizza tutte le proposte editoriali.'));const reset=make('button','Azzera filtri','secondary');reset.type='button';reset.addEventListener('click',()=>{form.reset();render(panel);});empty.append(reset);list.append(empty);}
}
for(const panel of panels){const form=panel.querySelector('form');form.addEventListener('submit',e=>{e.preventDefault();render(panel);});form.addEventListener('input',()=>render(panel));form.addEventListener('change',()=>render(panel));render(panel);}
function activateAndReveal(){
 activate();
 const target=document.getElementById(location.hash.slice(1));
 if(target?.hasAttribute('data-network-panel'))requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}));
}
window.addEventListener('hashchange',activateAndReveal);
window.addEventListener('load',()=>{if(Object.hasOwn(catalog,location.hash.slice(1)))activateAndReveal();});
activateAndReveal();
