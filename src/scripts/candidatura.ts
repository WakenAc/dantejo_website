/** Formulário de candidatura: validação, envio para o Google Apps Script e estados. */

const form = document.querySelector<HTMLFormElement>('#form-candidatura');

if (form) {
  // A validação é nossa; sem JavaScript fica a validação nativa do navegador.
  form.noValidate = true;
  const startedAt = Date.now();
  const status = form.querySelector<HTMLElement>('[role="status"]')!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const success = form.parentElement!.querySelector<HTMLElement>('.candidatura__success')!;
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
  const { endpoint = '', msgValidation = '', msgSend = '', msgNotConfigured = '', labelSubmit = '', labelSubmitting = '' } =
    form.dataset;

  // Campos de contexto
  const query = new URLSearchParams(location.search);
  field('origem').value = location.origin + location.pathname;
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) field(key).value = (query.get(key) ?? '').slice(0, 100);
  field('referrer').value = document.referrer.slice(0, 300);
  field('ajax').value = '1';

  const checks: Record<string, (value: string, el: HTMLInputElement) => boolean> = {
    nome: (v) => v.length >= 2,
    telemovel: (v) => {
      const digits = v.replace(/\D/g, '').length;
      return digits >= 9 && digits <= 15;
    },
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
    experiencia: (v) => v.length > 0,
    consentimento: (_v, el) => el.checked,
  };

  const errorOf = (name: string) => form.querySelector<HTMLElement>(`#e-${name}`)!;

  // O parágrafo de erro só entra em aria-describedby enquanto está visível.
  function setInvalid(name: string, invalid: boolean) {
    const el = field(name);
    const err = errorOf(name);
    const ids = (el.getAttribute('aria-describedby') ?? '').split(' ').filter((id) => id && id !== err.id);
    if (invalid) ids.push(err.id);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
    if (invalid) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
    err.hidden = !invalid;
  }

  for (const name of Object.keys(checks)) {
    const el = field(name);
    const clear = () => {
      if (el.getAttribute('aria-invalid') === 'true') setInvalid(name, false);
    };
    el.addEventListener('input', clear);
    el.addEventListener('change', clear);
  }

  // Limpa e volta a escrever no frame seguinte para o leitor de ecrã repetir a mesma mensagem.
  function say(text: string) {
    status.textContent = '';
    if (!text) return;
    requestAnimationFrame(() => {
      status.textContent = text;
    });
  }

  function validate(): boolean {
    let first: HTMLInputElement | null = null;
    for (const [name, test] of Object.entries(checks)) {
      const el = field(name);
      const bad = !test(el.value.trim(), el);
      setInvalid(name, bad);
      if (bad && !first) first = el;
    }
    if (first) {
      say(msgValidation);
      first.focus();
    }
    return !first;
  }

  let sending = false;

  function setBusy(busy: boolean) {
    // aria-disabled (e não disabled) para o foco não cair no <body>.
    sending = busy;
    if (busy) button.setAttribute('aria-disabled', 'true');
    else button.removeAttribute('aria-disabled');
    button.textContent = busy ? labelSubmitting : labelSubmit;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    say('');
    if (!validate()) return;
    if (!endpoint) {
      say(msgNotConfigured);
      return;
    }

    field('tempo').value = String(Date.now() - startedAt);
    setBusy(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new URLSearchParams(new FormData(form) as unknown as Record<string, string>),
        signal: controller.signal,
      });
      const result = await response.json();
      if (result?.ok !== true) throw new Error('rejected');
      form.hidden = true;
      success.hidden = false;
      success.focus();
      const layer = (window as unknown as { dataLayer?: unknown }).dataLayer;
      if (Array.isArray(layer)) layer.push({ event: 'generate_lead' });
    } catch {
      say(msgSend);
      setBusy(false);
      if (!form.contains(document.activeElement)) button.focus();
    } finally {
      clearTimeout(timer);
    }
  });
}
