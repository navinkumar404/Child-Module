/**
 * India Flu Season Map — state-wise
 *
 * India has two main influenza seasons:
 *   - Winter season: Nov–Feb (North/Central India — cold weather)
 *   - Monsoon season: Jun–Sep (South/Coastal/Northeast — monsoon-driven)
 *   - Some states have both peaks (dual-peak)
 *
 * Vaccination should be given 4–6 weeks BEFORE the season starts.
 * We store the recommended vaccination month (1-indexed) for each state.
 * For dual-peak states we use the earlier (monsoon) peak as primary.
 *
 * Sources: IAP, ICMR regional flu surveillance data
 */

export type FluSeasonType = 'winter' | 'monsoon' | 'dual';

export interface StateFluSeason {
  /** Month (1–12) vaccination should ideally be given before flu season */
  vaccinationMonth: number;
  /** Human-readable season description */
  season: string;
  type: FluSeasonType;
}

/** Map from IndianState code → flu season info */
export const STATE_FLU_SEASON: Record<string, StateFluSeason> = {
  // ── North India — Winter peak (Dec–Feb), vaccinate by Oct–Nov ──
  DL:  { vaccinationMonth: 10, season: 'Winter (Dec–Feb)',   type: 'winter' },
  HR:  { vaccinationMonth: 10, season: 'Winter (Dec–Feb)',   type: 'winter' },
  PB:  { vaccinationMonth: 10, season: 'Winter (Dec–Feb)',   type: 'winter' },
  UP:  { vaccinationMonth: 10, season: 'Winter (Dec–Feb)',   type: 'winter' },
  RJ:  { vaccinationMonth: 10, season: 'Winter (Nov–Jan)',   type: 'winter' },
  HP:  { vaccinationMonth: 9,  season: 'Winter (Nov–Feb)',   type: 'winter' },
  UK:  { vaccinationMonth: 9,  season: 'Winter (Nov–Feb)',   type: 'winter' },
  JK:  { vaccinationMonth: 9,  season: 'Winter (Oct–Feb)',   type: 'winter' },
  LA:  { vaccinationMonth: 8,  season: 'Winter (Oct–Mar)',   type: 'winter' },
  CH:  { vaccinationMonth: 10, season: 'Winter (Dec–Feb)',   type: 'winter' },

  // ── Central India — Winter peak (Nov–Jan), vaccinate by Oct ──
  MP:  { vaccinationMonth: 10, season: 'Winter (Nov–Jan)',   type: 'winter' },
  CT:  { vaccinationMonth: 10, season: 'Winter (Nov–Jan)',   type: 'winter' },
  BR:  { vaccinationMonth: 10, season: 'Winter (Nov–Feb)',   type: 'winter' },
  JH:  { vaccinationMonth: 10, season: 'Winter (Nov–Jan)',   type: 'winter' },

  // ── East India — Dual peak (monsoon Jun–Aug + winter Nov–Jan) ──
  WB:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Aug) + Winter (Nov–Jan)', type: 'dual' },
  OD:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Aug) + Winter (Nov–Jan)', type: 'dual' },
  AS:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },
  TR:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },
  ML:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },
  MN:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },
  MZ:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },
  NL:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },
  AR:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },
  SK:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },

  // ── South India — Monsoon peak (Jun–Sep), vaccinate by May ──
  KA:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },
  KL:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },
  TN:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },
  AP:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },
  TS:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },
  PY:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },

  // ── West India — Dual peak ──
  MH:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep) + Winter (Nov–Jan)', type: 'dual' },
  GJ:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep) + Winter (Nov–Jan)', type: 'dual' },
  GA:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },
  DD:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },

  // ── Islands / UTs ──
  AN:  { vaccinationMonth: 5,  season: 'Monsoon (Jun–Sep)',  type: 'monsoon' },
};

/** Default (no state / unknown) — use IAP standard Oct recommendation */
export const DEFAULT_FLU_SEASON: StateFluSeason = {
  vaccinationMonth: 10,
  season: 'Standard IAP (Oct)',
  type: 'winter',
};

/**
 * Given a child's DOB and their state, compute the recommended
 * vaccination date for a given influenza year (1-indexed, year 1 = first year of life).
 *
 * For year 1: child must be ≥6 months old AND it must be before the flu season.
 * For subsequent years: target the vaccination month of that calendar year.
 */
export function getFluVaccinationDate(
  dob: Date,
  fluYear: number,
  stateCode: string | undefined
): Date {
  const season = (stateCode && STATE_FLU_SEASON[stateCode]) || DEFAULT_FLU_SEASON;
  const vacMonth = season.vaccinationMonth; // 1-indexed

  if (fluYear === 1) {
    // First dose: child must be ≥6 months (182 days).
    // Find the next occurrence of vaccinationMonth on or after DOB+182d.
    const minDate = new Date(dob.getTime() + 182 * 86400000);
    let target = new Date(minDate.getFullYear(), vacMonth - 1, 1);
    if (target < minDate) {
      target = new Date(minDate.getFullYear() + 1, vacMonth - 1, 1);
    }
    return target;
  }

  // Year N (N≥2): the child should receive the annual dose in the vaccination month
  // of the calendar year when they turn (N) years old.
  // e.g. DOB 01/03/2026, year 2 → child turns 2 in Mar 2028 → vaccinate Oct 2027 (before that winter)
  // The correct target year = DOB.year + (fluYear - 1) for winter-peak states
  // (vaccinate in Oct of the year BEFORE the winter the child will be N years old)
  //
  // More precisely: the annual dose should be given in the vaccinationMonth of the
  // calendar year that is (fluYear - 1) years after birth year.
  const targetCalendarYear = dob.getFullYear() + (fluYear - 1);
  return new Date(targetCalendarYear, vacMonth - 1, 1);
}

/**
 * Convert a flu vaccination date to age-in-days from DOB.
 */
export function fluDateToAgeDays(dob: Date, fluDate: Date): number {
  return Math.max(182, Math.floor((fluDate.getTime() - dob.getTime()) / 86400000));
}
