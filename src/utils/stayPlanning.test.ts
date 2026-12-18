import { it, expect } from 'vitest';
import { validStay, stayNights, hotelQuery, readHotelQuery } from './hotelSearch';
import { hotelService } from '../services/hotelService';

it('rejects impossible dates and counts nights through leap day', () => {
  expect(validStay('2027-02-29','2027-03-01','2027-01-01')).toBe(false);
  expect(stayNights('2028-02-28','2028-03-01')).toBe(2);
  expect(stayNights('','2028-03-01')).toBe(0);
});

it('keeps party, dates, property and affiliate attribution through the hotel redirect', () => {
  const link = new URL(hotelService.buildHotelPartnerUrl('Bay & Beach', '2028-02-28', '2028-03-01', 5, 3));
  expect(link.hostname).toBe('tp.media');
  expect(link.searchParams.get('marker')).toBe('765415');
  expect(link.searchParams.get('trs')).toBe('565363');
  const destination = new URL(link.searchParams.get('u')!);
  expect(destination.hostname).toBe('www.booking.com');
  expect(Object.fromEntries(destination.searchParams)).toMatchObject({
    ss:'Bay & Beach', checkin:'2028-02-28', checkout:'2028-03-01', group_adults:'5', no_rooms:'3', selected_currency:'BDT'
  });
});

it('restores the original search on refresh and rejects outdated or impossible room combinations', () => {
  const stay = {city: "Cox’s Bazar", checkIn: '2028-01-02', checkOut: '2028-01-05', guests: 3, rooms: 2};
  expect(readHotelQuery(hotelQuery(stay), '2028-01-01')).toEqual(stay);
  expect(readHotelQuery(hotelQuery(stay), '2028-01-03')).toBeUndefined();
  expect(readHotelQuery(hotelQuery({...stay, rooms:4}), '2028-01-01')).toBeUndefined();
});
