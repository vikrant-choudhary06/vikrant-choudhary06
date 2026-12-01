'use client';

import { useRef, useState, type FormEvent } from 'react';
import { PERSONAL_INFO } from '@/data/portfolio-data';

export function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');
  const pending = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    pending.current = true;
    setStatus('sending');
    setFeedback('');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
        signal: AbortSignal.timeout(20000),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Your message could not be sent. Please try again.');
      setStatus('success');
      setFeedback('Message sent. Thanks for reaching out!');
      form.reset();
    } catch (error) {
      setStatus('error');
      setFeedback(error instanceof Error && error.name !== 'TimeoutError' ? error.message : 'Sending timed out. Please try again or email me directly.');
    } finally {
      pending.current = false;
    }
  }

  return <section id="contact" className="contact" aria-labelledby="contact-heading">
    <div className="contact-inner">
      <div>
        <p className="sec-num">06 /</p>
        <h2 id="contact-heading" className="cond contact-title">Got<br />something<br />to build?</h2>
        <a className="contact-mail" href={`mailto:${PERSONAL_INFO.email}`}>or email {PERSONAL_INFO.email}</a>
      </div>
      <form onSubmit={submit} className="contact-form">
        <label htmlFor="contact-name">Name<input id="contact-name" name="name" className="field" autoComplete="name" placeholder="What should I call you?" required minLength={2} maxLength={100} /></label>
        <label htmlFor="contact-email">Email<input id="contact-email" name="email" type="email" className="field" autoComplete="email" placeholder="you@example.com" required maxLength={254} /></label>
        <label htmlFor="contact-message">Project<textarea id="contact-message" name="message" className="field" rows={5} placeholder="Web app, mobile app, automation, infra…" required minLength={10} maxLength={5000} /></label>
        <div className="contact-trap" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <button type="submit" className="send" disabled={status === 'sending'}>{status === 'sending' ? 'SENDING…' : 'SEND IT'}<span aria-hidden="true">→</span></button>
        <p className={`contact-feedback ${status === 'error' ? 'contact-error' : ''}`} role={status === 'error' ? 'alert' : 'status'} aria-live="polite">{feedback}</p>
      </form>
    </div>
  </section>;
}
