/**
 * Progressive-enhancement handler for the contact form.
 *
 * With JS: inline field validation + async submit with an aria-live status
 * message, so the customer never loses a full page. Without JS: the form still
 * posts normally to /api/contact (the Pages Function returns a plain HTML
 * confirmation), so the form works either way.
 */

interface FieldRule {
  id: string;
  label: string;
  validate?: (value: string) => string | null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Nigerian numbers: allow +234 / 0 prefixes, spaces and dashes, 7–15 digits.
const PHONE_RE = /^[+]?[\d\s-]{7,20}$/;

const RULES: FieldRule[] = [
  { id: 'name', label: 'Full name' },
  {
    id: 'email',
    label: 'Email address',
    validate: (v) => (EMAIL_RE.test(v) ? null : 'Enter a valid email address.'),
  },
  {
    id: 'phone',
    label: 'Phone number',
    validate: (v) => (PHONE_RE.test(v) ? null : 'Enter a valid phone number.'),
  },
  { id: 'account', label: 'Account or meter number' },
  { id: 'category', label: 'Enquiry category' },
  { id: 'message', label: 'Your enquiry or complaint' },
];

function setError(id: string, message: string | null): void {
  const field = document.getElementById(id) as
    HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
  const errorEl = document.getElementById(`${id}-error`);
  if (!field || !errorEl) return;

  if (message) {
    field.setAttribute('aria-invalid', 'true');
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
  } else {
    field.removeAttribute('aria-invalid');
    errorEl.textContent = '';
    errorEl.classList.add('hidden');
  }
}

function validateField(rule: FieldRule): boolean {
  const field = document.getElementById(rule.id) as
    HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
  if (!field) return true;

  const value = field.value.trim();
  if (!value) {
    setError(rule.id, `${rule.label} is required.`);
    return false;
  }
  const custom = rule.validate?.(value);
  if (custom) {
    setError(rule.id, custom);
    return false;
  }
  setError(rule.id, null);
  return true;
}

function showStatus(el: HTMLElement, kind: 'success' | 'error', message: string): void {
  el.textContent = message;
  el.classList.remove('hidden');
  el.classList.toggle('bg-success-surface', kind === 'success');
  el.classList.toggle('text-success', kind === 'success');
  el.classList.toggle('bg-danger-surface', kind === 'error');
  el.classList.toggle('text-danger', kind === 'error');
}

export function initContactForm(): void {
  const form = document.getElementById('contact-form') as HTMLFormElement | null;
  if (!form) return;

  const status = document.getElementById('form-status');
  const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement | null;
  const submitLabel = form.querySelector('[data-submit-label]');

  // Validate a field on blur once the user has interacted with it.
  RULES.forEach((rule) => {
    const field = document.getElementById(rule.id);
    field?.addEventListener('blur', () => validateField(rule));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const results = RULES.map(validateField);
    if (results.includes(false)) {
      // Move focus to the first invalid field for keyboard/AT users.
      const firstInvalid = RULES.find((_, i) => results[i] === false);
      if (firstInvalid) document.getElementById(firstInvalid.id)?.focus();
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Sending…';

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
      };

      if (response.ok && data.ok) {
        form.reset();
        if (status)
          showStatus(
            status,
            'success',
            data.message ?? 'Thank you — your message has been sent. We will be in touch.',
          );
      } else {
        if (status)
          showStatus(
            status,
            'error',
            data.message ?? 'Sorry, something went wrong. Please try again or call us.',
          );
      }
    } catch {
      if (status)
        showStatus(
          status,
          'error',
          'We could not reach the server. Please check your connection or call us.',
        );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = 'Send message';
      // Reset the Turnstile widget so a fresh token is issued next submit.
      (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset();
    }
  });
}
