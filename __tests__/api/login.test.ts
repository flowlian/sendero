/**
 * API Route Tests: /api/auth/login
 */

import type { NextRequest } from 'next/server';

jest.mock('next/server', () => ({
  NextRequest: jest.fn(),
  NextResponse: {
    json: (data: unknown, init?: { status?: number }) => ({
      json: async () => data,
      status: init?.status || 200,
    }),
  },
}));

jest.mock('@/lib/auth/session', () => ({
  getSessionFromCookies: jest.fn().mockResolvedValue({ save: jest.fn() }),
  setSessionAuthenticated: jest.fn(),
  verifyPassword: jest.fn(async (password: string) => password === 'correct'),
}));

const { POST } = require('@/app/api/auth/login/route');

const login = (body: unknown, ip?: string) =>
  POST({ json: async () => body, headers: { get: () => ip ?? null } } as unknown as NextRequest);

describe('POST /api/auth/login', () => {
  beforeEach(() => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('returns to an internal page after login', async () => {
    const response = await login({ password: 'correct', returnUrl: '/de/anfragen?termin=2027-05-13' });
    expect((await response.json()).returnUrl).toBe('/de/anfragen?termin=2027-05-13');
  });

  it('never returns to another site', async () => {
    const response = await login({ password: 'correct', returnUrl: 'https://evil.example' });
    expect((await response.json()).returnUrl).toBe('/');
  });

  it('blocks repeated attempts, even with the correct password', async () => {
    for (let i = 0; i < 5; i++) {
      expect((await login({ password: 'wrong' }, '203.0.113.9')).status).toBe(401);
    }
    expect((await login({ password: 'correct' }, '203.0.113.9')).status).toBe(429);
  });
});
