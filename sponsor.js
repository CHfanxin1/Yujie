(() => {
  const dialog = document.getElementById('sponsor-dialog');
  const opener = document.getElementById('sponsor-open');
  const form = document.getElementById('sponsor-form');
  const code = document.getElementById('sponsor-code');
  const submit = document.getElementById('sponsor-submit');
  const link = document.getElementById('save-again');
  const status = document.getElementById('code-status');
  let composing = false;

  function verify(reportError = false) {
    if (composing || !dialog.open || !link.hidden) return;

    const matches = code.value === '联机';
    const invalid = !matches && reportError;
    code.setAttribute('aria-invalid', String(invalid));
    status.classList.toggle('error', invalid);
    if (!matches) {
      status.textContent = invalid ? (code.value ? '口令不匹配，请核对后重试。' : '请输入赞助口令。') : '';
      return;
    }

    // Keep the native link available for browsers that require an explicit tap.
    link.href = link.dataset.apk;
    link.hidden = false;
    submit.hidden = true;
    code.readOnly = true;
    status.textContent = '口令正确。如果下载没有自动开始，请点下方按钮。';
    link.click();
  }

  opener.addEventListener('click', () => {
    form.reset();
    composing = false;
    code.readOnly = false;
    code.removeAttribute('aria-invalid');
    status.textContent = '';
    status.classList.remove('error');
    submit.hidden = false;
    link.hidden = true;
    link.removeAttribute('href');
    dialog.showModal();
    code.focus();
  });
  dialog.addEventListener('close', () => opener.focus({preventScroll:true}));
  code.addEventListener('compositionstart', () => { composing = true; });
  code.addEventListener('compositionend', () => { composing = false; verify(); });
  code.addEventListener('input', event => { if (!event.isComposing) verify(); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    verify(true);
  });
})();
