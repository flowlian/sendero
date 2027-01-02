import de from '@/messages/de.json';
import en from '@/messages/en.json';
import es from '@/messages/es.json';
import {
  TERMIN_STARTS,
  addDays,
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

  it('runs the spring tours every two weeks from 29 April to 10 June', () => {
    expect(termine.filter((t) => t.season === 'spring').map((t) => t.start)).toEqual([
      '2027-04-29',
      '2027-05-13',
      '2027-05-27',
      '2027-06-10',
    ]);
  });

  it('leaves five nights between two tours of a season', () => {
    const spring = termine.filter((t) => t.season === 'spring');
    for (let i = 1; i < spring.length; i++) expect(addDays(spring[i - 1].end, 6)).toBe(spring[i].start);
  });

  it('groups April to June as spring, October and November as autumn', () => {
    expect(termine.map((t) => t.season)).toEqual(['spring', 'spring', 'spring', 'spring', 'autumn', 'autumn', 'autumn']);
  });

  it('crosses month and year ends correctly', () => {
    expect(addDays('2027-11-25', 8)).toBe('2027-12-03');
    expect(addDays('2027-12-28', 8)).toBe('2028-01-05');
  });

  it('hides tours that have started', () => {
    expect(upcomingTermine('2027-01-01')).toHaveLength(7);
    expect(upcomingTermine('2027-04-29').map((t) => t.start)[0]).toBe('2027-04-29');
    expect(upcomingTermine('2027-04-30').map((t) => t.start)[0]).toBe('2027-05-13');
    expect(upcomingTermine('2027-11-26')).toHaveLength(0);
    expect(requestableTermine('2027-01-01').map((t) => t.start)).toEqual([...TERMIN_STARTS]);
  });

  it('formats the range per language', () => {
    const april = termine[0];
    const october = termine[4];
    expect(formatTerminRange(april, 'de')).toBe('29.04. – 07.05.2027');
    expect(formatTerminRange(october, 'de')).toBe('28.10. – 05.11.2027');
    expect(formatTerminRange(april, 'en')).toBe('29 Apr – 7 May 2027');
    expect(formatTerminRange(october, 'en')).toBe('28 Oct – 5 Nov 2027');
    expect(formatTerminRange(april, 'es')).toMatch(/^29 abr\.? – 7 may\.? 2027$/);
    expect(formatTerminRange(october, 'es')).toMatch(/^28 oct\.? – 5 nov\.? 2027$/);
  });

  it('has hints for every tour, with the same parts in each language', () => {
    const shape = (m: typeof en) => Object.entries(m.termine.hints).map(([start, parts]) => [start, Object.keys(parts)]);
    expect(shape(en).map(([start]) => start)).toEqual([...TERMIN_STARTS]);
    expect(shape(de as unknown as typeof en)).toEqual(shape(en));
    expect(shape(es as unknown as typeof en)).toEqual(shape(en));
    expect(JSON.stringify([de.termine, en.termine, es.termine])).not.toMatch(/mitaca/i);
  });
});
