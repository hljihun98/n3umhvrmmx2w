/* Password gate. The app code+data are AES-GCM encrypted (PBKDF2-SHA256); nothing readable ships without the password. */
(function () {
  const ENC = /*APP_ENC*/;
  const KEY = 'mjt-pass';
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function open(pw) {
    const salt = b64(ENC.s), iv = b64(ENC.i), data = b64(ENC.c);
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ENC.n, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
    const txt = await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    return JSON.parse(txt);
  }
  function run(files) {
    for (const f of ['data.js', 'core.js', 'pages.js', 'app.js']) { const s = document.createElement('script'); s.textContent = files[f]; document.body.appendChild(s); }
    document.getElementById('lock').remove();
    if (typeof boot === 'function') boot();
  }
  async function attempt(pw, remember, quiet) {
    const box = document.getElementById('lock');
    box.classList.add('busy');
    try {
      const files = await open(pw);
      try { remember ? localStorage.setItem(KEY, pw) : localStorage.removeItem(KEY); } catch (e) {}
      run(files);
    } catch (e) {
      box.classList.remove('busy');
      if (!quiet) { box.classList.add('err'); setTimeout(() => box.classList.remove('err'), 600); document.getElementById('lk-msg').textContent = '비밀번호가 맞지 않아요'; }
      const i = document.getElementById('lk-pw'); i.value = ''; i.focus();
    }
  }
  document.addEventListener('DOMContentLoaded', () => {
    const f = document.getElementById('lk-form'), i = document.getElementById('lk-pw');
    f.addEventListener('submit', (e) => { e.preventDefault(); if (i.value) attempt(i.value, document.getElementById('lk-rem').checked); });
    i.addEventListener('input', () => { if (i.value.length === 4) f.requestSubmit(); });
    let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved) attempt(saved, true, true); else i.focus();
  });
})();
