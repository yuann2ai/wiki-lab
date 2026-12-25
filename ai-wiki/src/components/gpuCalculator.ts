/** Keep the static worked example visible without JavaScript. */
export function calculator(id: string) {
  const panel = document.getElementById(id)!;
  const field = (name: string) => panel.querySelector<HTMLInputElement>('input[name="' + name + '"]')!;
  const fields = Array.from(panel.querySelectorAll('input'));
  const results = panel.querySelector<HTMLElement>('[data-results]')!;
  const error = panel.querySelector<HTMLElement>('[data-error]')!;
  const show = (key: string, value: string) => {
    panel.querySelector<HTMLElement>('[data-value="' + key + '"]')!.textContent = value;
  };

  function update(draw: () => void, prepare?: () => void) {
    function refresh() {
      prepare?.();
      let message = '';
      for (const input of fields) {
        const invalid = !input.validity.valid;
        input.setAttribute('aria-invalid', String(invalid));
        if (invalid && !message) message = input.dataset.message!;
      }
      error.textContent = message;
      error.hidden = !message;
      results.hidden = Boolean(message);
      if (!message) draw();
    }
    panel.addEventListener('input', refresh);
    panel.querySelector('[data-reset]')!.addEventListener('click', () => {
      for (const input of fields) input.value = input.defaultValue;
      refresh();
    });
    refresh();
  }

  return { panel, field, show, update };
}
