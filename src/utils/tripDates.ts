export function tripDate(offset: number, start?: string) {
  const date = start ? new Date(start) : new Date();
  if (!Number.isFinite(date.getTime())) throw new Error('Invalid trip date');
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}
