// The drawings: each comes alive for four seconds the first time it is on screen, and again when a mouse passes over it. Then it rests.
(() => {
  const all = [...document.querySelectorAll('.sk')]; if (!all.length || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const play = e => e.classList.add('on');
  const eye = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { eye.unobserve(x.target); play(x.target); } }), { threshold: .5 });
  all.forEach(e => { eye.observe(e); e.addEventListener('animationend', () => e.classList.remove('on')); (e.closest('li, .hero-art') || e).addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') play(e); }); });
})();
// LetxCode: "Join the team" buttons pick that topic, and the form saves to Supabase (lx_submit_enquiry).
(() => {
  const form = document.querySelector('form[name=project]');
  if (!form) return;
  document.querySelectorAll('[data-topic=join]').forEach(a => a.addEventListener('click', () => {
    const r = form.querySelector('input[name=topic][value="Join the team"]'); if (r) r.checked = true;
  }));
  const hint = document.getElementById('reach-hint');
  const msg = document.getElementById('form-msg');
  const btn = form.querySelector('button[type=submit]');
  const say = (text, bad) => { msg.hidden = false; msg.textContent = text; msg.className = 'form-msg' + (bad ? ' bad' : ''); };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    if (!f.name.trim()) { say('Please write your name.', true); form.name.focus(); return; }
    if (f.problem.trim().length < 5) { say('Please tell us a little about the problem.', true); form.problem.focus(); return; }
    if (!f.phone.trim() && !f.email.trim()) {
      hint.classList.add('bad'); hint.textContent = 'Add a WhatsApp number or an email so we can reply to you.'; form.phone.focus(); return;
    }
    btn.disabled = true; say('Sending…');
    const send = () => fetch(`${form.dataset.url}/rest/v1/rpc/lx_submit_enquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: form.dataset.key, Authorization: `Bearer ${form.dataset.key}` },
      body: JSON.stringify({ p: f }),
    });
    try {
      let r;
      try { r = await send(); } catch { await new Promise(t => setTimeout(t, 1500)); r = await send(); }
      if (r.ok) { location.href = '/thanks/'; return; }
      const err = await r.json().catch(() => ({}));
      say(err.message || 'Your message was not saved. Please try again, or WhatsApp us.', true);
    } catch {
      say('The connection was cut off before your message was saved. Please try again, or WhatsApp us.', true);
    } finally { btn.disabled = false; }
  });
})();
