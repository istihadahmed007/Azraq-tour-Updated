export interface HotelSearch {
  city: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  rooms: number;
}

export function validStay(checkIn: string, checkOut: string, today: string) {
  return checkIn >= today && checkOut > checkIn;
}
