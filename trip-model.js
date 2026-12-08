// Shared validation and serialization for local trip records. No browser dependencies.
export const MAX_NIGHTS = 60;
export function dateValue(value) {
 if(typeof value !== 'string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
 const n=Date.parse(value+'T00:00:00Z');
 return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===value?n:NaN;
}
export function nightsBetween(start,end){return (dateValue(end)-dateValue(start))/86400000;}
export function validSearch(search,today='0000-01-01',maxNights=MAX_NIGHTS) {
 const nights=nightsBetween(search?.checkin,search?.checkout);
 return typeof search?.destination==='string'&&search.destination.trim().length>0&&search.destination.length<=100&&search.checkin>=today&&Number.isInteger(nights)&&nights>0&&nights<=maxNights&&Number.isInteger(search.guests)&&search.guests>=1&&search.guests<=6;
}
export function makeDays(search,existing=[]) {
 const count=nightsBetween(search.checkin,search.checkout)+1;
 return Array.from({length:Math.min(count,MAX_NIGHTS+1)},(_,i)=>{
 const date=new Date(dateValue(search.checkin)+i*86400000).toISOString().slice(0,10);
 const old=Array.isArray(existing)?existing.find(d=>d?.date===date):null;
 return {date,title:typeof old?.title==='string'?old.title.slice(0,100):'',notes:typeof old?.notes==='string'?old.notes.slice(0,4000):''};
 });
}
export function cleanTrips(value) {
 if(!Array.isArray(value))return [];
 return value.filter(t=>t&&typeof t.id==='string'&&validSearch(t,undefined,3650)).slice(0,30).map(t=>({
 id:t.id,destination:t.destination,checkin:t.checkin,checkout:t.checkout,guests:t.guests,
 plan:typeof t.plan==='string'?t.plan.slice(0,30000):'',days:Array.isArray(t.days)?makeDays(t,t.days):[],
 updatedAt:typeof t.updatedAt==='string'?t.updatedAt:''
 }));
}
export function tripText(trip) {
 const lines=[`Viaggio a ${trip.destination}`,`${trip.checkin} – ${trip.checkout} · ${trip.guests} adulti`];
 for(const [i,day] of (trip.days||[]).entries())if(day.title||day.notes)lines.push(`\nGiorno ${i+1} · ${day.date}${day.title?' · '+day.title:''}`,day.notes);
 if(trip.plan)lines.push('\nAppunti e proposta di viaggio',trip.plan);
 lines.push('\nPiano personale, non è una prenotazione. Verifica luoghi, orari e condizioni prima di partire.');
 return lines.join('\n');
}
export const normalizePlace=value=>value.trim().toLocaleLowerCase('it-IT').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
