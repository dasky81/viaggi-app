import test from 'node:test';
import assert from 'node:assert/strict';
import {dateValue,validSearch,makeDays,cleanTrips,tripText,nightsBetween} from '../trip-model.js';
const search={destination:'Roma',checkin:'2027-03-27',checkout:'2027-03-29',guests:2};
test('validates actual dates, date order, duration and guests',()=>{
 assert.equal(validSearch(search,'2027-03-27'),true);
 for(const changes of [{checkin:'2027-02-30'},{checkout:search.checkin},{checkout:'2027-06-30'},{guests:0},{destination:' '},{checkin:'invalid'}])assert.equal(validSearch({...search,...changes}),false);
 assert.equal(validSearch(search,'2027-03-28'),false);
 assert.ok(Number.isNaN(dateValue('2027-02-29')));
});
test('calendar days stay correct across daylight saving and include departure',()=>{
 assert.equal(nightsBetween(search.checkin,search.checkout),2);
 const days=makeDays(search);assert.deepEqual(days.map(d=>d.date),['2027-03-27','2027-03-28','2027-03-29']);
 days[1].notes='Passeggiata';assert.equal(makeDays(search,days)[1].notes,'Passeggiata');
});
test('existing saved trips survive migration and corrupt entries are discarded',()=>{
 const old={...search,id:'legacy',plan:'Il piano originale'};
 const trips=cleanTrips([old,{...old,id:2},{...old,id:'corrupt',checkin:'2027-99-99'}]);
 assert.equal(trips.length,1);assert.equal(trips[0].plan,old.plan);assert.deepEqual(trips[0].days,[]);
 assert.equal(cleanTrips({}).length,0);
 assert.equal(cleanTrips([{...old,checkout:'2027-07-01'}]).length,1);
});
test('new trip records and text retain personal edits',()=>{
 const days=makeDays(search);days[0].title='Il centro';days[0].notes='Piazza Navona\nPausa pranzo';
 const [record]=cleanTrips([{...search,id:'new',plan:'Appunti personali',days}]);
 const text=tripText(record);assert.match(text,/Piazza Navona\nPausa pranzo/);assert.match(text,/Il centro/);assert.match(text,/Appunti personali/);assert.match(text,/non è una prenotazione/);
});
