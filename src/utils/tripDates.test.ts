import { expect, it } from 'vitest';
import { flightPreset, localDay, tripDate } from './tripDates';

it('uses the local day even just after midnight', () => {
  expect(localDay(new Date(2027, 0, 1, 2))).toBe('2027-01-01');
});

it('moves both dates when replacing a later itinerary', () => {
  expect(flightPreset('today', '2027-01-15', '2027-01-01')).toEqual({
    departure: '2027-01-01', returnDate: '2027-01-08',
  });
  expect(flightPreset('tomorrow', '', '2026-12-31').departure).toBe('2027-01-01');
});

it('keeps next weekend Friday through Sunday', () => {
  expect(flightPreset('weekend', '', '2027-01-01')).toEqual({
    departure: '2027-01-08', returnDate: '2027-01-10',
  });
});

it('keeps week durations across clock changes and leap years', () => {
  expect(flightPreset('1week', '2026-10-31', '2026-10-01').returnDate).toBe('2026-11-07');
  expect(flightPreset('2weeks', '2028-02-15', '2028-02-01').returnDate).toBe('2028-02-29');
  expect(tripDate(1, '2028-02-29')).toBe('2028-03-01');
});

import { validStay } from './hotelSearch';

it('requires a current or future check-in and at least one night', () => {
  expect(validStay('2027-01-01', '2027-01-02', '2027-01-01')).toBe(true);
  expect(validStay('2027-01-01', '2027-01-01', '2027-01-01')).toBe(false);
  expect(validStay('2026-12-31', '2027-01-03', '2027-01-01')).toBe(false);
});
