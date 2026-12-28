import type { NextRequest } from 'next/server';
import { isRateLimited } from '@/lib/utils/rateLimit';

const from = (ip?: string) =>
  ({ headers: { get: (name: string) => (name === 'x-forwarded-for' ? ip ?? null : null) } }) as unknown as NextRequest;

describe('isRateLimited', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('blocks the sixth request within the window and recovers afterwards', () => {
    const request = from('203.0.113.1, 10.0.0.1');
    for (let i = 0; i < 5; i++) expect(isRateLimited(request, 'form')).toBe(false);
    expect(isRateLimited(request, 'form')).toBe(true);

    jest.advanceTimersByTime(10 * 60 * 1000);
    expect(isRateLimited(request, 'form')).toBe(false);
  });

  it('counts each IP and each form separately', () => {
    for (let i = 0; i < 6; i++) isRateLimited(from('203.0.113.2'), 'form');
    expect(isRateLimited(from('203.0.113.3'), 'form')).toBe(false);
    expect(isRateLimited(from('203.0.113.2'), 'other')).toBe(false);
  });

  it('does not block when the IP is unknown', () => {
    for (let i = 0; i < 10; i++) expect(isRateLimited(from(), 'form')).toBe(false);
  });
});
