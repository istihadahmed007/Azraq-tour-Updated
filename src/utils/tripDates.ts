// Convert the user's calendar day before doing date-only arithmetic in UTC.
// This avoids both UTC midnight shifts and daylight-saving transitions.
export function localDay(now = new Date()) {
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}

export function tripDate(offset: number, start?: string) {
  const date = new Date(start || localDay());
  if (!Number.isFinite(date.getTime())) throw new Error('Invalid trip date');
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function flightPreset(preset: 'today' | 'tomorrow' | 'weekend' | '1week' | '2weeks', selected: string, today = localDay()) {
  const days = preset === '2weeks' ? 14 : preset === 'weekend' ? 2 : 7;
  const friday = (5 - new Date(today).getUTCDay() + 7) % 7 || 7;
  const departure = preset === 'today' ? today
    : preset === 'tomorrow' ? tripDate(1, today)
    : preset === 'weekend' ? tripDate(friday, today)
    : selected && selected >= today ? selected : tripDate(days, today);
  return { departure, returnDate: tripDate(days, departure) };
}
