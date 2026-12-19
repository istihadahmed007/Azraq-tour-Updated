import { recordPartnerEvent } from '../data/agencyConfig';
import React, {useEffect, useState} from 'react';
import {Search, MapPin, ExternalLink, Building2} from 'lucide-react';
import {HOTEL_SITE, hotelBookingUrl, type HotelSearch} from '../utils/hotelSearch';
import {tripDate} from '../utils/tripDates';

type Place = {label:string; id:string};
const bangkok = {label:'Bangkok, Thailand', id:'ChIJ82ENKDJgHTERIEjiXbIAAQE'};
const field = 'block mt-1 min-h-12 rounded-xl w-full min-w-0 bg-slate-50 border border-slate-200 px-2 text-base text-[#071A33] font-semibold focus:ring-2 focus:ring-[#086788]';

export function LiveHotelSearch({initial, onQuote}: {initial?: HotelSearch; onQuote?: (stay: HotelSearch) => void}) {
  const [city, setCity] = useState(initial?.city || bangkok.label);
  const [place, setPlace] = useState<Place | undefined>(initial ? undefined : bangkok);
  const [options, setOptions] = useState<Place[]>([]);
  const [message, setMessage] = useState('');
  const [checkIn, setIn] = useState(initial?.checkIn || tripDate(14));
  const [checkOut, setOut] = useState(initial?.checkOut || tripDate(17));
  const [guests, setGuests] = useState(initial?.guests || 2);
  const [rooms, setRooms] = useState(initial?.rooms || 1);
  const today = tripDate(0);
  useEffect(() => {
    setOptions([]);
    setMessage('');
    if (place || city.trim().length < 3) return;
    const controller = new AbortController();
    setMessage('Finding destinations…');
    const timer = setTimeout(async () => {
      try {
        const response = await fetch('/api/hotels/places?q=' + encodeURIComponent(city.trim()), {signal:controller.signal});
        if (!response.ok) throw new Error();
        const results: Place[] = await response.json();
        if (!controller.signal.aborted) {
          setOptions(results);
          setMessage(results.length ? 'Select a destination below.' : 'No matches. Try another city.');
        }
      } catch {
        if (!controller.signal.aborted) setMessage('Suggestions unavailable. Use the direct hotel search below.');
      }
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [city, place]);
  const link = hotelBookingUrl(place?.id || '', {city, checkIn, checkOut, guests, rooms}, today);
  return <section aria-label="Live hotel search" className="text-left text-[#071A33]">
    <form onSubmit={event => {event.preventDefault(); if (link) {recordPartnerEvent('hotel'); window.location.assign(link);}}}>
      <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 items-start text-xs font-semibold text-slate-600">
        <div className="col-span-2 lg:col-span-4 min-w-0">
          <label>Destination
            <input type="search" placeholder="City or neighbourhood" maxLength={100} autoComplete="off"
              className={field} value={city} onFocus={e=>e.target.select()} onChange={e=>{setCity(e.target.value); setPlace(undefined);}}/>
          </label>
          {!place && <p role="status" className="mt-2">{message || 'Type at least three characters.'}</p>}
          {options.map(item=><button key={item.id} type="button" className="flex items-center gap-2 text-left min-h-11 w-full hover:bg-sky-50 border-b border-slate-200 text-sm py-2"
            onClick={()=>{setPlace(item);setCity(item.label);}}><MapPin className="shrink-0" size={16}/>{item.label}</button>)}
        </div>
        <label className="min-w-0 lg:col-span-2">Check-in<input required className={field} type="date" min={today} value={checkIn}
          onChange={e=>{const d=e.target.value; setIn(d); if (d && d>=checkOut) setOut(tripDate(1,d));}}/></label>
        <label className="min-w-0 lg:col-span-2">Check-out<input required className={field} type="date" min={tripDate(1,checkIn || today)} value={checkOut} onChange={e=>setOut(e.target.value)}/></label>
        <label>Adults<select className={field} value={guests} onChange={e=>{setGuests(+e.target.value);setRooms(Math.min(rooms,+e.target.value));}}>
          {[1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label>
        <label>Rooms<select className={field} value={rooms} onChange={e=>setRooms(+e.target.value)}>
          {[1,2,3,4].slice(0,guests).map(n=><option key={n}>{n}</option>)}</select></label>
        <button disabled={!link} className="col-span-2 lg:mt-5 min-h-12 inline-flex items-center justify-center gap-2 rounded-xl font-bold text-sm text-white bg-[#086788] hover:bg-[#075672] disabled:opacity-50"><Search size={17}/>Search hotels</button>
      </div>
    </form>
    <div className="flex flex-wrap justify-between items-center gap-x-4 mt-3 pt-2 border-t border-slate-200 text-xs text-slate-600">
      <span className="flex gap-2 items-center"><Building2 size={16} className="shrink-0"/>Compare live rates and book on Azraq Trips via Nuitée.</span>
      {onQuote && <button type="button" disabled={!link} className="min-h-11 font-semibold text-[#075672] disabled:opacity-50"
        onClick={()=>onQuote({city, checkIn, checkOut, guests, rooms})}>Request a quote from our Dhaka team</button>}
      <a href={HOTEL_SITE} onClick={() => recordPartnerEvent('hotel')} className="inline-flex items-center gap-1 min-h-11 text-[#075672] font-semibold">Direct hotel search &amp; families <ExternalLink size={14}/></a>
    </div>
  </section>;
}
