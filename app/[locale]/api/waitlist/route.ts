import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { validateWaitlistForm } from '@/lib/utils/validation';
import { logEvent, emailDomain } from '@/lib/utils/log';
import { isRateLimited } from '@/lib/utils/rateLimit';
import { generateWaitlistEmail } from '@/lib/email/waitlistEmail';
import { JULIAN_EMAIL, SENDER_NAME } from '@/lib/email/layout';
import { addToMailingList } from '@/lib/mailingList';
import type { WaitlistFormData, ApiSuccessResponse, ApiErrorResponse } from '@/lib/types/database';

// Initialize Resend only if API key is available
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

/**
 * POST /api/waitlist
 * Handles waitlist signup submissions — writes to Google Sheets via Apps Script
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ locale: string }> }
) {
  const request_id = crypto.randomUUID();
  const event = 'waitlist_submit';

  try {
    const { locale } = await params;

    if (isRateLimited(request, event)) {
      logEvent({ event, request_id, status: 'fail', reason: 'rate_limited' });
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: 'Too many requests. Please try again later.',
      };
      return NextResponse.json(errorResponse, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      logEvent({ event, request_id, status: 'fail', reason: 'invalid_body' });
      const errorResponse: ApiErrorResponse = { success: false, error: 'Invalid request body' };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    const validationErrors = validateWaitlistForm(body);
    if (validationErrors.length > 0) {
      logEvent({ event, request_id, status: 'fail', reason: 'validation' });
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: validationErrors.map((e) => e.message).join(', '),
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    const formData = body as WaitlistFormData;
    const domain = emailDomain(formData.email);

    const mailingList = await addToMailingList(formData.email);
    if (!mailingList.ok && mailingList.reason === 'missing_webhook_url') {
      logEvent({ event, request_id, status: 'fail', reason: 'missing_webhook_url' });
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: 'Server configuration error. Please try again later.',
      };
      return NextResponse.json(errorResponse, { status: 500 });
    }

    if (!mailingList.ok) {
      logEvent({ event, request_id, status: 'fail', reason: 'sheets_error', sheets_status: mailingList.status, email_domain: domain });
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: 'Failed to save your information. Please try again.',
      };
      return NextResponse.json(errorResponse, { status: 500 });
    }

    // Send confirmation email — awaited so Vercel doesn't shut down before it completes
    // The signup is already saved, so a failed email is only logged.
    try {
      if (!resend) throw new Error('resend_not_configured');
      const emailContent = generateWaitlistEmail(locale);
      const fromEmail = process.env.RESEND_FROM_EMAIL || JULIAN_EMAIL;
      const { error } = await resend.emails.send({
        from: fromEmail.includes('<') ? fromEmail : `${SENDER_NAME} <${fromEmail}>`,
        to: formData.email.toLowerCase().trim(),
        replyTo: JULIAN_EMAIL,
        headers: { 'List-Unsubscribe': `<mailto:${JULIAN_EMAIL}?subject=Abmelden>` },
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text,
      });
      if (error) throw new Error(error.message);
    } catch (err) {
      logEvent({ event: 'waitlist_email', request_id, status: 'fail', error: err instanceof Error ? err.message : String(err) });
    }

    logEvent({ event, request_id, status: 'ok', email_domain: domain });

    const successResponse: ApiSuccessResponse = {
      success: true,
      data: {
        message: 'Successfully added to waitlist',
      },
    };

    return NextResponse.json(successResponse, { status: 201 });
  } catch (error) {
    logEvent({ event, request_id, status: 'fail', reason: 'unhandled', error: error instanceof Error ? error.message : String(error) });

    const errorResponse: ApiErrorResponse = {
      success: false,
      error: 'An unexpected error occurred. Please try again.',
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}

/**
 * GET /api/waitlist
 * Not allowed - return 405 Method Not Allowed
 */
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}
