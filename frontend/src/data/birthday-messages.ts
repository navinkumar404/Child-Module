export const BDAY_MSG: Record<number, string> = {
  1: 'Wishing your little one a very happy 1st birthday! A wonderful first year of health and milestones.',
  2: 'Happy 2nd birthday! Two years of growing strong — keep up the excellent care.',
  3: 'Happy 3rd birthday! Three healthy years and many more ahead.',
  4: 'Happy 4th birthday! Four years of milestones, vaccines, and good health.',
  5: 'Happy 5th birthday! A big year — school begins, DTwP Booster 2 is due this year.',
  6: 'Happy 6th birthday! Six years of excellent immunisation care.',
  7: 'Happy 7th birthday! Seven years strong — annual influenza vaccine is due.',
  8: 'Happy 8th birthday! Eight healthy years — great work staying on schedule.',
  9: 'Happy 9th birthday! Nine years old — HPV vaccination series begins this year.',
  10: 'Happy 10th birthday! Double digits — Tdap booster and annual influenza dose due.',
  11: 'Happy 11th birthday! Eleven years of outstanding immunisation care.',
  12: 'Happy 12th birthday! Twelve years — ensure the annual influenza dose is on schedule.',
  13: 'Happy 13th birthday! A teenager — health first, always.',
  14: 'Happy 14th birthday! Fourteen years — the HPV series should now be complete.',
  15: 'Happy 15th birthday! Fifteen years of health and happiness.',
  16: 'Happy 16th birthday! Sweet sixteen — staying healthy and on track.',
  17: 'Happy 17th birthday! Almost an adult — the last few annual influenza doses are ahead.',
  18: 'Happy 18th birthday! Eighteen years of WombTo18 care are complete. Congratulations on a fully immunised journey!',
};

export function ordinal(n: number): string {
  const s = ['th','st','nd','rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
