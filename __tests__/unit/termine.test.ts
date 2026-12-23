import {
  TERMIN_STARTS,
  addDays,
  formatTerminDate,
  formatTerminRange,
  requestableTermine,
  termine,
  upcomingTermine,
} from '@/lib/data/termine';

describe('termine', () => {
  it('has seven 9 day tours, Thursday to Friday', () => {
    expect(termine).toHaveLength(7);
    for (const t of termine) {
      const start = new Date(`${t.start}T00:00:00Z`);
      const end = new Date(`${t.end}T00:00:00Z`);
      expect(start.getUTCDay()).toBe(4);
      expect(end.getUTCDay()).toBe(5);
      expect((end.getTime() - start.getTime()) / 86_400_000).toBe(8);
    }
  });

  it('leaves five nights between two tours of a season', () => {
    const spring = termine.filter((t) => t.season === 'spring');
    for (let i = 1; i < spring.length; i++) expect(addDays(spring[i - 1].end, 6)).toBe(spring[i].start);
  });

  it('groups April and May as spring, October and November as autumn', () => {
    expect(termine.map((t) => t.season)).toEqual(['spring', 'spring', 'spring', 'spring', 'autumn', 'autumn', 'autumn']);
  });

  it('crosses month and year ends correctly', () => {
    expect(addDays('2027-11-25', 8)).toBe('2027-12-03');
    expect(addDays('2027-12-28', 8)).toBe('2028-01-05');
  });

  it('hides tours that have started', () => {
    expect(upcomingTermine('2027-01-01')).toHaveLength(7);
    expect(upcomingTermine('2027-04-08').map((t) => t.start)[0]).toBe('2027-04-08');
    expect(upcomingTermine('2027-04-09').map((t) => t.start)[0]).toBe('2027-04-22');
    expect(upcomingTermine('2027-11-26')).toHaveLength(0);
    expect(requestableTermine('2027-01-01').map((t) => t.start)).toEqual([...TERMIN_STARTS]);
  });

  it('formats the range per language', () => {
    const april = termine[0];
    const october = termine[4];
    expect(formatTerminRange(april, 'de')).toBe('08.04. – 16.04.2027');
    expect(formatTerminRange(october, 'de')).toBe('28.10. – 05.11.2027');
    expect(formatTerminRange(april, 'en')).toBe('8 – 16 Apr 2027');
    expect(formatTerminRange(october, 'en')).toBe('28 Oct – 5 Nov 2027');
    expect(formatTerminRange(april, 'es')).toMatch(/^8 – 16 abr\.? 2027$/);
    expect(formatTerminRange(october, 'es')).toMatch(/^28 oct\.? – 5 nov\.? 2027$/);
  });
});

describe('formatTerminDate', () => {
  it('writes one date per locale', () => {
    expect(formatTerminDate('2027-04-08', 'de')).toBe('08.04.2027');
    expect(formatTerminDate('2027-04-08', 'en')).toBe('8 Apr 2027');
    expect(formatTerminDate('2027-11-05', 'es')).toBe('5 nov 2027');
  });
});
