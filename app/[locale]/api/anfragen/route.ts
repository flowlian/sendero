import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { validateBookingForm } from '@/lib/utils/bookingValidation';
import { toSingleLine } from '@/lib/utils/validation';
import { generateBookingEmail } from '@/lib/email/bookingEmail';
import { generateBookingConfirmationEmail } from '@/lib/email/bookingConfirmationEmail';
import { JULIAN_EMAIL, SENDER_NAME } from '@/lib/email/layout';
import { addToMailingList } from '@/lib/mailingList';
import { logEvent, emailDomain } from '@/lib/utils/log';
import { isRateLimited } from '@/lib/utils/rateLimit';
import type { BookingFormData, Diet, ApiSuccessResponse, ApiErrorResponse } from '@/lib/types/database';

// Initialize Resend only if API key is available
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

/** Confirmation to the visitor, with their dates and the next steps */
async function sendConfirmation(formData: BookingFormData, locale: string, request_id: string) {
  try {
    if (!resend) throw new Error('resend_not_configured');
    const { subject, html, text } = generateBookingConfirmationEmail(formData, locale);
    const { error } = await resend.emails.send({
      from: `${SENDER_NAME} <${JULIAN_EMAIL}>`,
      to: formData.email,
      replyTo: JULIAN_EMAIL,
      subject,
      html,
      text,
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    logEvent({ event: 'anfragen_confirmation', request_id, status: 'fail', error: err instanceof Error ? err.message : String(err) });
  }
}

/** Mailing list opt-in */
async function joinMailingList(email: string, request_id: string) {
  try {
    const result = await addToMailingList(email);
    if (!result.ok) {
      logEvent({ event: 'anfragen_mailing_list', request_id, status: 'fail', reason: result.reason, sheets_status: 'status' in result ? result.status : undefined });
    }
  } catch (err) {
    logEvent({ event: 'anfragen_mailing_list', request_id, status: 'fail', error: err instanceof Error ? err.message : String(err) });
  }
}

/**
 * POST /api/anfragen
 * Handles trip request ("Reise anfragen") form submissions
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ locale: string }> }
) {
  const request_id = crypto.randomUUID();
  const event = 'anfragen_submit';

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

    // Honeypot: bots fill the hidden "referral_note" field. Pretend success, send nothing.
    if (typeof body.referral_note === 'string' && body.referral_note.trim() !== '') {
      logEvent({ event, request_id, status: 'fail', reason: 'honeypot', locale });
      const successResponse: ApiSuccessResponse = {
        success: true,
        data: { message: 'Booking inquiry sent successfully' },
      };
      return NextResponse.json(successResponse, { status: 201 });
    }

    const validationErrors = validateBookingForm(body);
    if (validationErrors.length > 0) {
      logEvent({ event, request_id, status: 'fail', reason: 'validation', locale });
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: validationErrors.map((e) => e.message).join(', '),
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    const formData: BookingFormData = {
      firstName: toSingleLine(body.firstName),
      email: body.email.trim().toLowerCase(),
      months: body.months,
      travelers: body.travelers,
      level: body.level ?? null,
      diet: Array.from(new Set<Diet>(body.diet ?? [])),
      message: body.message?.trim() || undefined,
      mailingList: body.mailingList === true,
      source: typeof body.source === 'string' ? toSingleLine(body.source).slice(0, 50) : undefined,
    };
    const domain = emailDomain(formData.email);

    // The email is the only copy of this submission: if it doesn't go out, tell the visitor.
    let emailFailure: string | null = 'resend_not_configured';
    if (resend) {
      try {
        const emailContent = generateBookingEmail({ ...formData, locale });

        // Resend reports API failures (quota, invalid sender...) in `error` instead of throwing.
        const { error } = await resend.emails.send({
          from: 'Sendero Booking Form <julian@senderobiketrails.com>',
          to: 'julian@senderobiketrails.com',
          replyTo: formData.email,
          subject: emailContent.subject,
          text: emailContent.text,
        });
        emailFailure = error ? error.message : null;
      } catch (emailError) {
        emailFailure = emailError instanceof Error ? emailError.message : String(emailError);
      }
    }

    if (emailFailure) {
      logEvent({ event: 'anfragen_email', request_id, status: 'fail', error: emailFailure });
      const errorResponse: ApiErrorResponse = {
        success: false,
        error: 'Your message could not be sent. Please try again.',
      };
      return NextResponse.json(errorResponse, { status: 502 });
    }

    // The request already reached Julian, so neither of these can fail it: problems are only logged.
    await Promise.all([
      sendConfirmation(formData, locale, request_id),
      formData.mailingList ? joinMailingList(formData.email, request_id) : null,
    ]);

    logEvent({
      event,
      request_id,
      status: 'ok',
      locale,
      email_domain: domain,
      months: formData.months.join(','),
      mailingList: formData.mailingList,
    });

    const successResponse: ApiSuccessResponse = {
      success: true,
      data: {
        message: 'Booking inquiry sent successfully',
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
 * GET /api/anfragen
 * Not allowed - return 405 Method Not Allowed
 */
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}
