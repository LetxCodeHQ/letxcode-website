/**
 * LetxCode Enquiries 2.1.0: the post office for LetxCode's forms. It does three things, from your own Gmail:
 *   1. A new request arrives: it emails you.
 *   2. You accept or decline on the desk (join-letxcode): it sends your answer to the person who asked.
 *   3. You start the maintenance checks in the Engine Room (or their day comes): Care.gs, beside this file, looks at every app and
 *      website and emails you the report as a PDF.
 *
 * For 2 the database sends only a one-time code. The script asks the database for the email that belongs to it, sends it, and
 * reports back. So nobody can use this address to send mail of their own, and there is no key to keep here.
 *
 * To put this version live: paste it over the old code, Save, choose testEmail and press Run (Google asks once to let it reach the
 * database), then Deploy > Manage deployments > pencil > Version: New version > Deploy. The address stays the same.
 *
 * Google's limit on a free account: 100 emails a day.
 */
var TO = 'asantefelix53@gmail.com';
var MAX_PER_HOUR = 30;
var DB = 'https://vzxizzehiqqtnurjqzoj.supabase.co';
var KEY = 'sb_publishable_SCdMt23EPCTyw6e_gjQIVQ_VWuiPhIP';   // public by design: it can only call what the database allows
var DESK = 'https://join-letxcode.netlify.app/desk/';

function doPost(e) {
  var d = {};
  try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return out_('bad'); }
  if (d.mail) return out_(answer_(String(d.mail)));
  if (d.care) return out_(care_(String(d.care)));   // the maintenance checks, in Care.gs
  if (!d.ref || !d.name || !d.problem) return out_('bad');
  var cache = CacheService.getScriptCache(), hour = 'n' + Utilities.formatDate(new Date(), 'Africa/Accra', 'yyyyMMddHH');
  var n = Number(cache.get(hour) || 0);
  if (n >= MAX_PER_HOUR) return out_('later');
  cache.put(hour, String(n + 1), 3700);
  send_(d);
  return out_('sent');
}

/* ── Your answer to somebody ── */
function answer_(code) {
  if (!/^[0-9a-f]{48}$/.test(code)) return 'bad';
  var m = ask_('lx_mail_take', { p_code: code });
  if (!m || !m.to) return 'nothing';
  var ok = false, why = '';
  try {
    if (MailApp.getRemainingDailyQuota() < 1) throw new Error('Gmail has sent its 100 emails for today. Try again tomorrow.');
    MailApp.sendEmail({ to: m.to, subject: m.subject, body: m.body, htmlBody: page_(m.body), name: 'Felix, LetxCode', replyTo: TO });
    ok = true;
  } catch (err) { why = String((err && err.message) || err).slice(0, 180); }
  // said twice if the first word is lost: an email that went must not look as if it didn't
  for (var i = 0; i < 3; i++) { try { ask_('lx_mail_done', { p_code: code, p_ok: ok, p_problem: why }); break; } catch (e2) { Utilities.sleep(1500); } }
  return ok ? 'sent' : 'failed';
}
function ask_(fn, args) {
  var r = UrlFetchApp.fetch(DB + '/rest/v1/rpc/' + fn, { method: 'post', contentType: 'application/json', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }, payload: JSON.stringify(args), muteHttpExceptions: true });
  if (r.getResponseCode() >= 300) throw new Error('The database answered ' + r.getResponseCode());
  return JSON.parse(r.getContentText() || 'null');
}
function esc_(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function page_(text) {
  var paras = String(text).split(/\n{2,}/).map(function (p) {
    return '<p style="margin:0 0 16px">' + esc_(p).replace(/https:\/\/[^\s<]+[^\s<.,)]/g, function (u) { return '<a href="' + u + '" style="color:#155149">' + u + '</a>'; }).replace(/\n/g, '<br>') + '</p>';
  }).join('');
  return '<div style="background:#f5f7f4;padding:24px 12px;font-family:Segoe UI,Helvetica,Arial,sans-serif"><div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #dbe3de;border-radius:10px;overflow:hidden">' +
    '<div style="background:#0e3b35;padding:16px 28px;color:#ffffff;font-size:20px;font-weight:700">LetxCode</div><div style="padding:28px 28px 12px;color:#0f1d1a;font-size:16px;line-height:1.6">' + paras + '</div></div></div>';
}

/* ── A new request, to you ── */
function send_(d) {
  var reach = [d.phone ? 'WhatsApp or phone: ' + d.phone : '', d.email ? 'Email: ' + d.email : ''].filter(String).join('\n');
  var wa = d.phone ? 'https://wa.me/' + String(d.phone).replace(/[^0-9]/g, '').replace(/^0/, '233') : '';
  var join = d.topic === 'Join the team';
  var body = [
    'New request #' + d.ref + ' from the LetxCode website.', '',
    'They want to: ' + d.topic, 'Name: ' + d.name + (d.organisation ? ' (' + d.organisation + ')' : ''), reach,
    d.deadline ? 'When: ' + d.deadline : '', d.budget ? 'Budget: ' + d.budget : '', '',
    join ? 'About them:' : 'The problem:', d.problem, '',
    'Accept or decline: ' + DESK + '#' + d.ref,
    wa ? 'Reply on WhatsApp: ' + wa : '',
  ].join('\n').replace(/\n{3,}/g, '\n\n').trim();
  var opts = { to: TO, subject: (join ? 'Wants to join LetxCode: ' : 'New LetxCode request: ' + d.topic + ' from ') + d.name, body: body, name: 'LetxCode website' };
  if (d.email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) opts.replyTo = d.email;
  MailApp.sendEmail(opts);
}

function out_(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT); }

/** Sends you both kinds of email, and checks the database can be reached. */
function testEmail() {
  send_({ ref: 0, topic: 'Join the team', name: 'Test sender', problem: 'This is a test. Nothing to do.', phone: '0594860601', email: '' });
  MailApp.sendEmail({ to: TO, subject: 'Test: how an answer looks', body: 'Dear Test,\n\nThis is how your answers look.', htmlBody: page_('Dear Test,\n\nThis is how your answers look. The link of the website: https://letxcode.netlify.app\n\nWarm regards,\nFelix'), name: 'Felix, LetxCode' });
  Logger.log('Two test emails were sent to ' + TO + '. The database says: ' + JSON.stringify(ask_('lx_mail_take', { p_code: new Array(49).join('0') })) + ' (null is right).');
}
