(() => {
  const weather = document.getElementById('rome-weather');
  const horoscope = document.getElementById('daily-horoscope');
  const heading = document.getElementById('daily-sign');
  function line(parent, text, className) { const p=document.createElement('p');p.textContent=text;if(className)p.className=className;parent.append(p); }
  function condition(code) {
    if(code===0)return 'Cielo sereno';if(code<=3)return 'Parzialmente nuvoloso';if(code<=48)return 'Nebbia';if(code<=57)return 'Pioviggine';if(code<=67)return 'Pioggia';if(code<=77)return 'Neve';if(code<=82)return 'Rovesci di pioggia';if(code<=86)return 'Rovesci di neve';return 'Temporali';
  }
  async function load() {
    try {
      const r=await fetch('/api/traveler-sky');if(!r.ok)throw Error();const d=await r.json();
      weather.replaceChildren();horoscope.replaceChildren();
      if(d.weather){const w=d.weather;line(weather,`${Math.round(w.temperature)}° · ${condition(w.code)}`,'sky-temperature');if(Number.isFinite(w.min)&&Number.isFinite(w.max))line(weather,`Min ${Math.round(w.min)}° · Max ${Math.round(w.max)}°`);line(weather,`Rilevazione ${w.time.replace('T',' alle ')} · Dati Open-Meteo`,'sky-date');}
      else line(weather,'Meteo momentaneamente non disponibile. Consulta le previsioni sul portale.');
      heading.textContent=`Il segno del giorno è ${d.sign}`;
      if(d.horoscope){if(d.horoscope.title)line(horoscope,d.horoscope.title,'sky-title');line(horoscope,d.horoscope.body);if(d.horoscope.destination)line(horoscope,`La tua meta: ${d.horoscope.destination}`);line(horoscope,`Oroscopo del ${d.date}${d.horoscope.source==='editorial'?' · Ispirazione editoriale':''}`,'sky-date');}
      else line(horoscope,'Oroscopo momentaneamente non disponibile. Scopri il tuo segno sul portale.');
    } catch {weather.textContent='Meteo momentaneamente non disponibile. Apri Meteo.travel.';horoscope.textContent='Oroscopo momentaneamente non disponibile. Apri Oroscopo.travel.';}
  }
  load();setInterval(load,1800000);
})();
