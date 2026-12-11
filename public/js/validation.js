/* StockWise field-level validation: errors only, never green/valid messages. */
(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const getError = (input) => {
    const name = (input.name || '').toLowerCase();
    const label = input.closest('label')?.childNodes?.[0]?.textContent?.trim().replace('*','') || name.replace(/_/g,' ');
    const value = String(input.value ?? '').trim();
    if (input.disabled || input.type === 'hidden') return '';
    if (input.required && !value) return `${label} is required.`;
    if (!value) return '';
    if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address.';
    if (input.type === 'url' && value) { try { const u = new URL(value); if (!['http:','https:'].includes(u.protocol)) throw 0; } catch { return 'Enter a valid URL starting with http:// or https://.'; } }
    if (input.type === 'number') {
      const n = Number(value);
      if (!Number.isFinite(n)) return `${label} must be a valid number.`;
      if (input.min !== '' && n < Number(input.min)) return `${label} must be at least ${input.min}.`;
      if (input.max !== '' && n > Number(input.max)) return `${label} cannot exceed ${input.max}.`;
      if (input.step && input.step !== 'any') { const step=Number(input.step), min=input.min===''?0:Number(input.min); if (step>0 && Math.abs((n-min)/step-Math.round((n-min)/step))>1e-8) return `${label} must use increments of ${step}.`; }
      if (/quantity|stock|reorder|change/.test(name) && !Number.isInteger(n)) return `${label} must be a whole number.`;
      if (/price|cost|amount/.test(name) && n < 0) return `${label} cannot be negative.`;
      if (/price|cost|amount/.test(name) && n === 0 && input.required) return `${label} must be greater than zero.`;
    }
    if (input.minLength && value.length < input.minLength) return `${label} must contain at least ${input.minLength} characters.`;
    if (input.maxLength >= 0 && value.length > input.maxLength) return `${label} cannot exceed ${input.maxLength} characters.`;
    if (name === 'phone' && value && !/^[+\d][\d\s().-]{6,19}$/.test(value)) return 'Enter a valid phone number.';
    if (name === 'password' && value.length < 8) return 'Password must contain at least 8 characters.';
    if (name === 'confirm_password' || name === 'confirmPassword') { const p=$('input[name="password"]',input.form); if (p && value !== p.value) return 'Passwords do not match.'; }
    return '';
  };
  function paint(input, force=false) {
    if (!input.matches('input,select,textarea')) return true;
    const msg=getError(input); const wrap=input.closest('label') || input.parentElement;
    let note=wrap.querySelector(':scope > .field-error');
    if (msg) {
      input.classList.add('field-invalid'); input.setAttribute('aria-invalid','true');
      if (!note) { note=document.createElement('small'); note.className='field-error'; note.setAttribute('role','alert'); wrap.appendChild(note); }
      note.textContent=msg; return false;
    }
    input.classList.remove('field-invalid'); input.removeAttribute('aria-invalid');
    if (note) note.remove(); return true;
  }
  document.addEventListener('input', e => { if (e.target.matches('input,select,textarea')) paint(e.target); });
  document.addEventListener('change', e => { if (e.target.matches('input,select,textarea')) paint(e.target); });
  document.addEventListener('focusout', e => { if (e.target.matches('input,select,textarea')) paint(e.target,true); });
  document.addEventListener('submit', e => {
    const form=e.target; if (!(form instanceof HTMLFormElement)) return;
    let first=null, ok=true;
    [...form.querySelectorAll('input,select,textarea')].forEach(input=>{ if(!paint(input,true)){ok=false;first ||= input;} });
    if (!ok) { e.preventDefault(); e.stopImmediatePropagation(); first?.focus(); }
  }, true);
  // Close/cancel controls must never submit or trigger required-field validation.
  document.addEventListener('click', e => {
    const close=e.target.closest('#entityDialog [value="cancel"], #entityDialog [data-modal-close]');
    if (!close) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const dialog=$('#entityDialog'); if (dialog?.open) dialog.close('cancel');
    if (window.stockWiseCloseModal) window.stockWiseCloseModal();
  }, true);
  document.addEventListener('close', e => { if(e.target.id==='entityDialog') { const f=$('#entityForm'); f?.reset(); f?.querySelectorAll('.field-error').forEach(n=>n.remove()); f?.querySelectorAll('.field-invalid').forEach(n=>n.classList.remove('field-invalid')); } }, true);
  // Prevent browser-native validation popups; our inline messages are the only field errors.
  document.querySelectorAll('form').forEach(f=>f.setAttribute('novalidate','novalidate'));
  new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(n=>{ if(n.nodeType===1){ if(n.matches?.('form')) n.setAttribute('novalidate','novalidate'); n.querySelectorAll?.('form').forEach(f=>f.setAttribute('novalidate','novalidate')); }}))).observe(document.documentElement,{childList:true,subtree:true});
})();
