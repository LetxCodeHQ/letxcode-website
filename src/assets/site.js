// LextCode: "Join the team" buttons pick that topic, and the form asks for one way to reply.
(() => {
  const form = document.querySelector('form[name=project]');
  if (!form) return;
  document.querySelectorAll('[data-topic=join]').forEach(a => a.addEventListener('click', () => {
    const r = form.querySelector('input[name=topic][value="Join the team"]'); if (r) r.checked = true;
  }));
  const hint = document.getElementById('reach-hint');
  form.addEventListener('submit', e => {
    if (!form.phone.value.trim() && !form.email.value.trim()) {
      e.preventDefault(); hint.classList.add('bad'); hint.textContent = 'Add a WhatsApp number or an email so we can reply to you.'; form.phone.focus();
    }
  });
})();
