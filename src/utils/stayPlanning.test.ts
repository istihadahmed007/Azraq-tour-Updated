import { it, expect } from 'vitest';
import { validStay, stayNights, hotelQuery, readHotelQuery } from './hotelSearch';
import { getAffiliateLink } from '../data/agencyConfig';

it('rejects impossible dates and counts nights through leap day', () => {
  expect(validStay('2027-02-29','2027-03-01','2027-01-01')).toBe(false);
  expect(stayNights('2028-02-28','2028-03-01')).toBe(2);
  expect(stayNights('','2028-03-01')).toBe(0);
});

it('preserves the exact KKday short link without appending stay details', () => {
  expect(getAffiliateLink('kkday')).toBe('https://kkday.tp.st/jOswvry0');
});

it('restores the original search on refresh and rejects outdated or impossible room combinations', () => {
  const stay = {city: "Cox’s Bazar", checkIn: '2028-01-02', checkOut: '2028-01-05', guests: 3, rooms: 2};
  expect(readHotelQuery(hotelQuery(stay), '2028-01-01')).toEqual(stay);
  expect(readHotelQuery(hotelQuery(stay), '2028-01-03')).toBeUndefined();
  expect(readHotelQuery(hotelQuery({...stay, rooms:4}), '2028-01-01')).toBeUndefined();
});
