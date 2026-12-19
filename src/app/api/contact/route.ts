import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { ContactFormSchema } from '@/lib/schemas';

// Simple in-memory rate limit (per server instance): max 5 requests per 10 min per IP.
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 5;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipHits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT) {
    ipHits.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  ipHits.set(ip, timestamps);
  return false;
}

export async function POST(request: Request) {
  const forwardedFor = request.headers.get('x-forwarded-for');
  const clientIp = forwardedFor?.split(',')[0]?.trim() || 'local';

  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again in a few minutes.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request payload.' },
      { status: 400 }
    );
  }

  const parsed = ContactFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || 'Validation failed.',
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  // Honeypot triggered — pretend success silently to avoid tipping off bots.
  if (parsed.data.website && parsed.data.website.length > 0) {
    return NextResponse.json({ message: 'Signal received.' }, { status: 200 });
  }

  const { name, email, message } = parsed.data;
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || 'raj852834@gmail.com';
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() || 'Portfolio <onboarding@resend.dev>';

  // Safe local mode when RESEND_API_KEY is not configured.
  if (!resendApiKey) {
    console.info('[contact:local-mode]', {
      from: name,
      replyTo: email,
      preview: message.slice(0, 140),
    });
    return NextResponse.json(
      {
        message:
          'Message validated in local mode. Configure RESEND_API_KEY on Vercel to deliver emails directly.',
      },
      { status: 200 }
    );
  }

  try {
    const resend = new Resend(resendApiKey);
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: email,
      subject: `[Portfolio] Message from ${name}`,
      text: `From: ${name} <${email}>\n\n${message}`,
    });

    if (error) {
      return NextResponse.json(
        { error: 'Email service failed to deliver the message.' },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { message: 'Signal transmitted. Thank you for reaching out.' },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error while transmitting message.' },
      { status: 500 }
    );
  }
}
