/**
 * LetxCode Enquiries: emails each new "Start a project" enquiry from letxcode.netlify.app to Felix.
 *
 * The website saves every enquiry in Supabase (table lx_enquiries). Supabase then sends it here, and this script
 * emails it from your own Gmail, so nothing else needs an account or a key.
 *
 * Set up once:
 *   1. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Deploy, and allow it to send email.
 *   2. Copy the Web app URL (it ends in /exec) into the Supabase SQL editor:
 *        select lx_notify_to('https://script.google.com/macros/s/.../exec');
 *   3. Run testEmail() once to see what an alert looks like.
 *
 * Google's limit on a free account: 100 emails a day. This script sends at most 30 an hour; the rest are still in
 * Supabase (Table Editor > lx_enquiries).
 */
var TO = 'asantefelix53@gmail.com';
var MAX_PER_HOUR = 30;

function doPost(e) {
  var d = {};
  try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return out_('bad'); }
  if (!d.ref || !d.name || !d.problem) return out_('bad');
  var cache = CacheService.getScriptCache(), hour = 'n' + Utilities.formatDate(new Date(), 'Africa/Accra', 'yyyyMMddHH');
  var n = Number(cache.get(hour) || 0);
  if (n >= MAX_PER_HOUR) return out_('later');
  cache.put(hour, String(n + 1), 3700);
  send_(d);
  return out_('sent');
}

function send_(d) {
  var reach = [d.phone ? 'WhatsApp or phone: ' + d.phone : '', d.email ? 'Email: ' + d.email : ''].filter(String).join('\n');
  var wa = d.phone ? 'https://wa.me/' + String(d.phone).replace(/[^0-9]/g, '').replace(/^0/, '233') : '';
  var body = [
    'New enquiry #' + d.ref + ' from the LetxCode website.',
    '',
    'They want to: ' + d.topic,
    'Name: ' + d.name + (d.organisation ? ' (' + d.organisation + ')' : ''),
    reach,
    d.deadline ? 'When: ' + d.deadline : '',
    d.budget ? 'Budget: ' + d.budget : '',
    '',
    'The problem:',
    d.problem,
    '',
    wa ? 'Reply on WhatsApp: ' + wa : '',
    'All enquiries: Supabase > TimeMaster project > Table Editor > lx_enquiries (set status as you go: replied, quoted, won, lost).',
  ].join('\n').replace(/\n{3,}/g, '\n\n').trim();
  var opts = { to: TO, subject: 'New LetxCode enquiry #' + d.ref + ': ' + d.topic + ' from ' + d.name, body: body, name: 'LetxCode website' };
  if (d.email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) opts.replyTo = d.email;
  MailApp.sendEmail(opts);
}

function out_(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT); }

/** Sends a sample alert to you, to check the email arrives and reads well. */
function testEmail() {
  send_({ ref: 0, topic: 'New software', name: 'Test sender', organisation: 'Example School', problem: 'This is a test of the LetxCode enquiry alert. Nothing to do.', deadline: 'Next term', budget: 'Not sure yet', phone: '0594860601', email: '' });
  Logger.log('A test alert was sent to ' + TO + '.');
}
