export interface HotelSearch {
  city: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
}

export function validStay(checkIn: string, checkOut: string, today: string) {
  return isCalendarDay(checkIn) && isCalendarDay(checkOut) && checkIn >= today && checkOut > checkIn;
}

export function stayNights(start: string, end: string) {
  return Math.max(0, (Date.parse(end) - Date.parse(start)) / 86400000) || 0;
}

export function isCalendarDay(day: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day))
    && new Date(day).toISOString().slice(0, 10) === day;
}

export function hotelQuery(stay: HotelSearch) {
  return new URLSearchParams({
    city: stay.city, checkIn: stay.checkIn, checkOut: stay.checkOut,
    guests: String(stay.guests), rooms: String(stay.rooms),
  }).toString();
}

export function readHotelQuery(query: string, today: string): HotelSearch | undefined {
  const params = new URLSearchParams(query);
  const city = params.get('city')?.trim().slice(0, 100);
  const checkIn = params.get('checkIn') || '';
  const checkOut = params.get('checkOut') || '';
  const rooms = Number(params.get('rooms'));
  const guests = Number(params.get('guests'));
  if (!city || !validStay(checkIn, checkOut, today) ||
      !Number.isInteger(guests) || !Number.isInteger(rooms) ||
      rooms < 1 || rooms > 4 || guests < rooms || guests > 6) return;
  return { city, checkIn, checkOut, guests, rooms };
}

export const HOTEL_SITE = 'https://azraqtrips.nuitee.link/';

export function hotelBookingUrl(placeId: string, stay: HotelSearch, today: string) {
  if (!/^[\w-]{10,250}$/.test(placeId) || !readHotelQuery(hotelQuery(stay), today)) return;
  const rooms = Array.from({length: stay.rooms}, (_, i) => ({
    adults: Math.floor(stay.guests / stay.rooms) + Number(i < stay.guests % stay.rooms),
    children: [],
  }));
  const query = new URLSearchParams({
    placeId, checkin: stay.checkIn, checkout: stay.checkOut,
    occupancies: btoa(JSON.stringify(rooms)),
  });
  return HOTEL_SITE + 'hotels?' + query;
}
