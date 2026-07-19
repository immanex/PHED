/**
 * Progressive-enhancement handler for the NSC (New Service Connection)
 * application form (audit §7.4).
 *
 * With JS: a 3-step wizard — one step visible at a time, per-step validation
 * before advancing, a load-profiling table with add/remove rows and a live kW
 * total, a passport-photo size/type guard, and an async submit that swaps in a
 * success panel. Without JS: all three steps are visible and the form posts
 * normally to /api/nsc (the Pages Function returns a plain HTML confirmation),
 * so the form works either way. Mirrors src/scripts/contact-form.ts.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s-]{7,20}$/;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB (audit §7.4)
const PHOTO_TYPES = ['image/jpeg', 'image/png'];

/** Required field ids per step, with optional custom validators. */
interface FieldRule {
  id: string;
  label: string;
  validate?: (value: string) => string | null;
}

const STEP_RULES: FieldRule[][] = [
  // Step 1 — Personal Data
  [
    { id: 'title', label: 'Title' },
    { id: 'surname', label: 'Surname' },
    { id: 'otherNames', label: 'Other names' },
    { id: 'houseNo', label: 'House / plot number' },
    { id: 'street', label: 'Street / road' },
    { id: 'state', label: 'State' },
    { id: 'lga', label: 'LGA' },
    { id: 'premisesType', label: 'Premises type' },
    { id: 'premisesUse', label: 'Use of premises' },
    { id: 'meterType', label: 'Type of meter' },
    {
      id: 'contactPhone',
      label: 'Contact telephone',
      validate: (v) => (PHONE_RE.test(v) ? null : 'Enter a valid phone number.'),
    },
    {
      id: 'email',
      label: 'Email address',
      validate: (v) => (EMAIL_RE.test(v) ? null : 'Enter a valid email address.'),
    },
    { id: 'idType', label: 'Means of ID' },
    { id: 'idNumber', label: 'ID number' },
  ],
  // Step 2 — Declaration & Payment
  [
    { id: 'propertyType', label: 'Type of property' },
    { id: 'hasMeter', label: 'Functional meter?' },
    { id: 'meterAtProperty', label: 'Meter type at property' },
  ],
  // Step 3 — Landlord Details
  [
    { id: 'landlordSurname', label: 'Landlord surname' },
    {
      id: 'landlordMobile',
      label: 'Landlord mobile',
      validate: (v) => (PHONE_RE.test(v) ? null : 'Enter a valid phone number.'),
    },
  ],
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

function validateStep(step: number): boolean {
  const rules = STEP_RULES[step] ?? [];
  const results = rules.map(validateField);
  if (results.includes(false)) {
    const firstBad = rules.find((_, i) => results[i] === false);
    if (firstBad) document.getElementById(firstBad.id)?.focus();
    return false;
  }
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

/** Load-profiling table: add/remove rows, live per-row and grand kW totals. */
function initLoadTable(): void {
  const tbody = document.getElementById('load-rows');
  const addBtn = document.getElementById('load-add');
  const grand = document.getElementById('load-total');
  if (!tbody || !addBtn) return;

  const recompute = (): void => {
    let sum = 0;
    tbody.querySelectorAll('tr').forEach((tr) => {
      const w = Number((tr.querySelector('[name="wattage"]') as HTMLInputElement)?.value ?? '');
      const q = Number((tr.querySelector('[name="qty"]') as HTMLInputElement)?.value ?? '');
      const cell = tr.querySelector('[data-row-total]');
      const kw = Number.isFinite(w) && Number.isFinite(q) ? (w * q) / 1000 : 0;
      if (cell) cell.textContent = kw ? kw.toFixed(3) : '—';
      sum += kw;
    });
    if (grand) grand.textContent = `${sum.toFixed(3)} kW`;
  };

  const wireRow = (tr: HTMLElement): void => {
    tr.querySelectorAll('input').forEach((inp) => inp.addEventListener('input', recompute));
    tr.querySelector('[data-row-remove]')?.addEventListener('click', () => {
      // Keep at least one row present.
      if (tbody.querySelectorAll('tr').length > 1) {
        tr.remove();
        recompute();
      }
    });
  };

  tbody.querySelectorAll('tr').forEach((tr) => wireRow(tr as HTMLElement));

  addBtn.addEventListener('click', () => {
    const first = tbody.querySelector('tr');
    if (!first) return;
    const clone = first.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('input').forEach((inp) => ((inp as HTMLInputElement).value = ''));
    const totalCell = clone.querySelector('[data-row-total]');
    if (totalCell) totalCell.textContent = '—';
    tbody.appendChild(clone);
    wireRow(clone);
  });
}

/** Passport photo: reject oversized or non-JPG/PNG files before submit. */
function initPhotoGuard(): void {
  const input = document.getElementById('passport') as HTMLInputElement | null;
  if (!input) return;
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    if (!file) {
      setError('passport', null);
      return;
    }
    if (!PHOTO_TYPES.includes(file.type)) {
      setError('passport', 'Passport photo must be a JPG or PNG image.');
      input.value = '';
    } else if (file.size > MAX_FILE_BYTES) {
      setError('passport', 'Passport photo is too large. Maximum size is 5MB.');
      input.value = '';
    } else {
      setError('passport', null);
    }
  });
}

export function initNscForm(): void {
  const form = document.getElementById('nsc-form') as HTMLFormElement | null;
  if (!form) return;

  const steps = Array.from(form.querySelectorAll<HTMLElement>('[data-step]'));
  const progress = document.getElementById('nsc-progress');
  const backBtn = document.getElementById('nsc-back') as HTMLButtonElement | null;
  const nextBtn = document.getElementById('nsc-next') as HTMLButtonElement | null;
  const submitBtn = document.getElementById('nsc-submit') as HTMLButtonElement | null;
  const submitLabel = form.querySelector('[data-submit-label]');
  const status = document.getElementById('form-status');
  const successPanel = document.getElementById('nsc-success');
  const total = steps.length;
  let current = 0;

  initLoadTable();
  initPhotoGuard();

  const render = (): void => {
    steps.forEach((s, i) => s.classList.toggle('hidden', i !== current));
    if (progress) progress.textContent = `Step ${current + 1} of ${total}`;
    if (backBtn) backBtn.classList.toggle('hidden', current === 0);
    if (nextBtn) nextBtn.classList.toggle('hidden', current === total - 1);
    if (submitBtn) submitBtn.classList.toggle('hidden', current !== total - 1);
    // Move focus to the step heading for AT users.
    const heading = steps[current]?.querySelector('h2') as HTMLElement | null;
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus();
    }
  };

  // Validate a field on blur once the user has interacted with it.
  STEP_RULES.flat().forEach((rule) => {
    document.getElementById(rule.id)?.addEventListener('blur', () => validateField(rule));
  });

  nextBtn?.addEventListener('click', () => {
    if (!validateStep(current)) return;
    if (current < total - 1) {
      current++;
      render();
    }
  });

  backBtn?.addEventListener('click', () => {
    if (current > 0) {
      current--;
      render();
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    // Validate every step before submitting (in case the user jumps around).
    for (let i = 0; i < total; i++) {
      if (!validateStep(i)) {
        current = i;
        render();
        return;
      }
    }

    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Submitting…';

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
        form.classList.add('hidden');
        if (successPanel) {
          successPanel.classList.remove('hidden');
          successPanel.setAttribute('tabindex', '-1');
          successPanel.focus();
        }
      } else if (status) {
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
      if (submitLabel) submitLabel.textContent = 'Submit application';
      (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset();
    }
  });

  render();
}
