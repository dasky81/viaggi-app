const signs = ['Ariete','Toro','Gemelli','Cancro','Leone','Vergine','Bilancia','Scorpione','Sagittario','Capricorno','Acquario','Pesci'];
const inspirations = [
['Segui la curiosità','Una deviazione può regalarti il ricordo migliore. Scegli una passeggiata nuova e lascia spazio a un incontro inatteso.','Napoli'],
['Il piacere di rallentare','Oggi il viaggio comincia dai piccoli piaceri: una colazione senza fretta, un mercato e un panorama da assaporare.','Val d’Orcia'],
['Due strade, una scoperta','Alterna una visita culturale a una pausa spontanea. Una conversazione con chi vive il luogo può suggerirti una tappa speciale.','Bologna'],
['Un luogo che ti somiglia','Cerca un angolo accogliente vicino all’acqua. Porta con te un ricordo da raccontare e concediti il tempo di sentirti a casa.','Lago di Garda'],
['Prenditi la scena','Dai spazio alla voglia di meraviglia: una piazza luminosa, un museo o uno spettacolo possono accendere la tua giornata.','Roma'],
['La bellezza dei dettagli','Prepara poche tappe ben scelte e lascia un intervallo libero. Il particolare che tutti ignorano potrebbe diventare la tua scoperta.','Ferrara'],
['Trova il tuo equilibrio','Unisci bellezza e riposo: una visita al mattino, una passeggiata nel pomeriggio e una cena da condividere.','Firenze'],
['Oltre la prima impressione','Segui una strada meno affollata e osserva con calma. Un cortile nascosto o una storia locale renderanno il viaggio più personale.','Palermo'],
['Allarga l’orizzonte','La curiosità chiede spazio. Immagina una meta nuova e comincia da un piccolo itinerario che lasci libertà di cambiare idea.','Lisbona'],
['Un passo verso la prossima meta','Trasforma il desiderio di partire in una piccola scelta concreta. Pianifica una tappa, poi concediti una pausa: anche il viaggio più bello ha bisogno di respiro.','Torino'],
['Cambia prospettiva','Cerca un quartiere creativo, una mostra o un percorso insolito. Lascia che un’idea diversa dal solito guidi la tua prossima partenza.','Berlino'],
['Lasciati ispirare','Musica, colori e paesaggi possono suggerirti la prossima meta. Dedica un momento al diario e conserva la sensazione del luogo.','Venezia']
];
let cache;
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({error:'Metodo non consentito'});
  const date = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Rome'}).format(new Date());
  if (cache?.date === date && Date.now() - cache.saved < 1800000) return res.status(200).json(cache.data);
  const sign = signs[Math.floor(Date.parse(date+'T00:00:00Z') / 86400000) % signs.length];
  const [weather, horoscope] = await Promise.allSettled([
    fetch('https://api.open-meteo.com/v1/forecast?latitude=41.9028&longitude=12.4964&current=temperature_2m,apparent_temperature,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=Europe%2FRome&forecast_days=1', {signal:AbortSignal.timeout(12000)}).then(async r=>{if(!r.ok) throw Error();const d=await r.json(); if(!Number.isFinite(d.current?.temperature_2m)) throw Error();return {temperature:d.current.temperature_2m,feels:d.current.apparent_temperature,code:d.current.weather_code,time:d.current.time,min:d.daily?.temperature_2m_min?.[0],max:d.daily?.temperature_2m_max?.[0]};}),
    fetch('https://www.oroscopo.travel/api/generate', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sign}),signal:AbortSignal.timeout(25000)}).then(async r=>{if(!r.ok) throw Error();const d=await r.json();if(typeof d.body!=='string'||!d.body.trim())throw Error();return {title:String(d.title||'').slice(0,200),body:d.body.slice(0,1800),destination:String(d.destination||'').slice(0,150)};})
  ]);
  const data = {date,sign,weather:weather.status==='fulfilled'?weather.value:null,horoscope:horoscope.status==='fulfilled'?{...horoscope.value,source:'portal'}:{title:inspirations[signs.indexOf(sign)][0],body:inspirations[signs.indexOf(sign)][1],destination:inspirations[signs.indexOf(sign)][2],source:'editorial'}};
  if(data.weather && data.horoscope) cache={date,saved:Date.now(),data};
  res.setHeader('Cache-Control', data.weather && data.horoscope ? 'public, s-maxage=1800, stale-while-revalidate=60':'public, s-maxage=60');
  return res.status(200).json(data);
}
