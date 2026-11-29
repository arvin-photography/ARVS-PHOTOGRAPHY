import { useRef, useState } from 'react';
import { profile } from '../../data/content';
import { TURNSTILE_CHECKING, turnstileFailMessage, useTurnstile } from '../../lib/turnstile';

/* The enquiry form shared by the designs (same rules + endpoint as the original's
   Contact section). The markup uses neutral "cf-" classes that each design styles. */
const TYPES = ['Portrait', 'Editorial', 'Landscape', 'Wedding', 'Commercial', 'Other'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EMPTY = { name: '', email: '', type: 'Portrait', message: '', company: '' };

function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Please enter your name.';
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Please enter a valid email address.';
  if (f.message.trim().length < 10) e.message = 'A sentence or two helps (10+ characters).';
  return e;
}

export default function ContactForm({ idPrefix = 'cf', sendLabel = 'Send enquiry', onSent }) {
  const root = useRef();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle', msg: '' });
  const [sentName, setSentName] = useState('');
  const human = useTurnstile(); // invisible spam check (Cloudflare Turnstile)

  const set = (k) => (e) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [k]: value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    const found = validate(form);
    if (Object.keys(found).length) {
      setErrors(found);
      setStatus({ state: 'error', msg: 'Please check the highlighted fields.' });
      root.current.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus();
      return;
    }
    // one press is enough: wait for the invisible spam check if it isn't done yet
    let turnstile = '';
    if (human.enabled) {
      setStatus({ state: 'sending', msg: TURNSTILE_CHECKING });
      try {
        turnstile = await human.waitForToken();
      } catch {
        setStatus({ state: 'error', msg: turnstileFailMessage(profile.email) });
        return;
      }
    }
    setStatus({ state: 'sending', msg: '' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, turnstile }),
      });
      const data = await res.json().catch(() => ({}));
      human.reset(); // tokens are single-use
      if (!res.ok || !data.ok) {
        setErrors(data.errors || {});
        setStatus({ state: 'error', msg: data.error || 'Please check the highlighted fields.' });
        return;
      }
      setSentName(form.name.trim().split(' ')[0]);
      setForm(EMPTY);
      setErrors({});
      setStatus({ state: 'sent', msg: '' });
      onSent?.();
    } catch {
      human.reset();
      setStatus({ state: 'error', msg: `Couldn’t reach the server. Please email ${profile.email} instead.` });
    }
  }

  if (status.state === 'sent') {
    return (
      <div className="cf-sent" role="status">
        <span className="cf-sent-icon" aria-hidden="true">
          ✓
        </span>
        <h3>Thanks{sentName ? `, ${sentName}` : ''} — message received.</h3>
        <p>I’ll get back to you within 48 hours.</p>
        <button type="button" className="cf-again" onClick={() => setStatus({ state: 'idle', msg: '' })}>
          Send another message
        </button>
      </div>
    );
  }

  const field = (k) => `cf-field${errors[k] ? ' has-err' : ''}`;
  return (
    <form className="cf" ref={root} onSubmit={submit} noValidate>
      <div className="cf-row">
        <div className={field('name')}>
          <label htmlFor={`${idPrefix}-name`}>Your name</label>
          <input id={`${idPrefix}-name`} name="name" value={form.name} onChange={set('name')} autoComplete="name" placeholder="e.g. Jane Doe" aria-invalid={!!errors.name} />
          {errors.name && <small>{errors.name}</small>}
        </div>
        <div className={field('email')}>
          <label htmlFor={`${idPrefix}-email`}>Email</label>
          <input id={`${idPrefix}-email`} name="email" type="email" value={form.email} onChange={set('email')} autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} />
          {errors.email && <small>{errors.email}</small>}
        </div>
      </div>
      <fieldset className="cf-field">
        <legend>What would you like to shoot?</legend>
        <div className="cf-chips">
          {TYPES.map((t) => (
            <label key={t} className={`cf-chip${form.type === t ? ' is-on' : ''}`}>
              <input type="radio" name="type" value={t} checked={form.type === t} onChange={set('type')} />
              {t}
            </label>
          ))}
        </div>
      </fieldset>
      <div className={field('message')}>
        <label htmlFor={`${idPrefix}-msg`}>Project details</label>
        <textarea id={`${idPrefix}-msg`} name="message" rows="4" value={form.message} onChange={set('message')} placeholder="Dates, location, the mood you’re after, any references…" aria-invalid={!!errors.message} />
        {errors.message && <small>{errors.message}</small>}
      </div>
      {/* honeypot: real people never fill this */}
      <input className="cf-hp" tabIndex={-1} autoComplete="off" value={form.company} onChange={set('company')} aria-hidden="true" />
      <div className="turnstile-box" ref={human.box} />
      <div className="cf-foot">
        <p className={`cf-status is-${status.state}`} role="status" aria-live="polite">
          {status.msg || 'Replies within 48 hours · No spam, ever.'}
        </p>
        <button type="submit" className="cf-send" disabled={status.state === 'sending'}>
          {status.state === 'sending' ? 'Sending…' : sendLabel} <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}
