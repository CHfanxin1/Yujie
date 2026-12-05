(() => {
  const dialog = document.getElementById('sponsor-dialog');
  const opener = document.getElementById('sponsor-open');
  const form = document.getElementById('sponsor-form');
  const code = document.getElementById('sponsor-code');
  const submit = document.getElementById('sponsor-submit');
  const save = document.getElementById('save-again');
  const status = document.getElementById('code-status');
  let attempt = 0;
  let autoCheck;
  let composing = false;
  let busy = false;
  let objectUrl;
  let partsRequest;

  function feedback(message, error = false) {
    status.textContent = message;
    status.classList.toggle('error', error);
  }
  function reset() {
    attempt++;
    clearTimeout(autoCheck);
    composing = busy = false;
    code.readOnly = submit.disabled = submit.hidden = false;
    code.removeAttribute('aria-invalid');
    form.reset();
    save.hidden = true;
    save.removeAttribute('href');
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
    feedback('');
  }
  function decode(value) {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }
  function nonceFor(index) {
    const nonce = new Uint8Array(24);
    nonce.set(decode(window.yujieRelease.prefix));
    new DataView(nonce.buffer).setUint32(20, index);
    return nonce;
  }
  function unlock(value) {
    const release = window.yujieRelease;
    const salt = decode(release.salt);
    const input = new TextEncoder().encode(value);
    const salted = new Uint8Array(salt.length + input.length);
    salted.set(salt);
    salted.set(input, salt.length);
    const key = nacl.hash(salted).slice(0, 32);
    return nacl.secretbox.open(decode(release.check), nonceFor(0), key) ? key : null;
  }
  function loadParts() {
    if (window.yujieParts) return Promise.resolve(window.yujieParts);
    if (partsRequest) return partsRequest;
    partsRequest = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = form.dataset.partsUrl;
      script.onload = () => {
        script.remove();
        if (Array.isArray(window.yujieParts)) resolve(window.yujieParts);
        else reject(new Error('Missing release data'));
      };
      script.onerror = () => {
        script.remove();
        reject(new Error('Release data unavailable'));
      };
      document.head.appendChild(script);
    }).finally(() => { partsRequest = null; });
    return partsRequest;
  }
  async function verify(explicit) {
    clearTimeout(autoCheck);
    if (busy || composing || !dialog.open) return;
    const current = ++attempt;
    if (!window.yujieRelease || !window.nacl) {
      feedback('赞助版验证组件未加载，请刷新页面；如问题持续，请联系站点维护者。', true);
      return;
    }
    try {
      const key = unlock(code.value);
      if (!key) {
        if (explicit) {
          code.setAttribute('aria-invalid', 'true');
          feedback(code.value ? '口令不匹配，请核对后重试。' : '请输入赞助口令。', true);
          code.focus();
        }
        return;
      }
      busy = true;
      code.readOnly = submit.disabled = true;
      code.removeAttribute('aria-invalid');
      feedback('口令正确，正在读取安装包…');
      const release = window.yujieRelease;
      const parts = await loadParts();
      if (parts.length !== release.parts) throw new Error('Incomplete release');
      const blobParts = [];
      for (let i = 0; i < parts.length; i++) {
        if (attempt !== current || !dialog.open) return;
        const plain = nacl.secretbox.open(decode(parts[i]), nonceFor(i + 1), key);
        if (!plain) throw new Error('Release integrity check failed');
        blobParts.push(plain);
        if (i % 4 === 0) {
          feedback('正在准备安装包 ' + Math.round((i + 1) / parts.length * 100) + '%');
          await new Promise(resolve => setTimeout(resolve, 0));
        }
      }
      const apk = new Blob(blobParts, {type:'application/vnd.android.package-archive'});
      if (apk.size !== release.bytes) throw new Error('Unexpected release size');
      objectUrl = URL.createObjectURL(apk);
      save.href = objectUrl;
      save.download = release.file;
      save.hidden = false;
      submit.hidden = true;
      feedback('已请求下载。可在浏览器的下载记录中查看。');
      save.click();
    } catch {
      if (current !== attempt || !dialog.open) return;
      delete window.yujieParts;
      busy = code.readOnly = submit.disabled = false;
      feedback('3.8 安装包未能完整加载。请重试；如问题持续，请联系站点维护者核对发布文件。', true);
    }
  }
  function onEdit() {
    clearTimeout(autoCheck);
    if (busy || composing) return;
    code.removeAttribute('aria-invalid');
    feedback('');
    if (code.value) autoCheck = setTimeout(() => verify(false), 280);
  }
  opener.addEventListener('click', () => {
    reset();
    dialog.showModal();
    code.focus();
  });
  dialog.addEventListener('close', () => {
    reset();
    opener.focus({preventScroll:true});
  });
  code.addEventListener('compositionstart', () => { composing = true; clearTimeout(autoCheck); });
  code.addEventListener('compositionend', () => { composing = false; onEdit(); });
  code.addEventListener('input', event => { if (!event.isComposing) onEdit(); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    verify(true);
  });
})();
