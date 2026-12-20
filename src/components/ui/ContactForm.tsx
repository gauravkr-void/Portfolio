'use client';

import { useState, type FormEvent } from 'react';
import { ContactFormSchema } from '@/lib/schemas';

export default function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot field
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrors({});
    setStatusMessage('');

    const parsed = ContactFormSchema.safeParse({ name, email, message, website });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      setStatus('error');
      setStatusMessage('Please fix the highlighted fields before sending.');
      return;
    }

    setStatus('submitting');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
      };

      if (!response.ok) {
        setStatus('error');
        setStatusMessage(payload.error || 'Unable to send message right now.');
        return;
      }

      setName('');
      setEmail('');
      setMessage('');
      setWebsite('');
      setStatus('success');
      setStatusMessage(
        payload.message || 'Signal received. Thank you for reaching out.'
      );
    } catch {
      setStatus('error');
      setStatusMessage('Network error while sending. Please use the email link directly.');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="hud-frame flex h-full flex-col justify-between space-y-5 p-6 sm:p-7"
      aria-label="Contact form"
    >
      {/* Hidden honeypot input for spam bots */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-2 block hud-label text-xs text-silver-300">
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            className="min-h-[46px] w-full border border-metal-700 bg-void/80 px-4 py-3 text-[15px] text-pure placeholder:text-silver-300/45 focus:border-signal focus:outline-none"
            placeholder="Your name"
          />
          {errors.name ? (
            <p id="contact-name-error" className="mt-1.5 text-xs text-rose-300">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="contact-email" className="mb-2 block hud-label text-xs text-silver-300">
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            inputMode="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            className="min-h-[46px] w-full border border-metal-700 bg-void/80 px-4 py-3 text-[15px] text-pure placeholder:text-silver-300/45 focus:border-signal focus:outline-none"
            placeholder="you@example.com"
          />
          {errors.email ? (
            <p id="contact-email-error" className="mt-1.5 text-xs text-rose-300">
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-2 block hud-label text-xs text-silver-300">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
          className="w-full resize-y border border-metal-700 bg-void/80 px-4 py-3 text-[15px] text-pure placeholder:text-silver-300/45 focus:border-signal focus:outline-none"
          placeholder="Tell me about the role, team, or collaboration..."
        />
        {errors.message ? (
          <p id="contact-message-error" className="mt-1.5 text-xs text-rose-300">
            {errors.message}
          </p>
        ) : null}
      </div>

      {statusMessage ? (
        <p
          role="status"
          aria-live="polite"
          className={`border px-4 py-3 text-xs ${
            status === 'success'
              ? 'border-signal/60 bg-signal/10 text-pure'
              : 'border-rose-400/50 bg-rose-500/10 text-rose-200'
          }`}
        >
          {statusMessage}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="flex min-h-[46px] w-full items-center justify-center gap-3 border border-signal bg-signal/15 px-6 py-3 hud-label text-pure transition hover:bg-signal hover:text-void disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        <span>{status === 'submitting' ? 'TRANSMITTING...' : 'TRANSMIT MESSAGE'}</span>
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
