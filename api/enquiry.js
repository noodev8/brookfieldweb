/* Enquiry form: emails each enquiry to us through Resend. Runs as a Vercel function at /api/enquiry.

   Set these in the Vercel project's environment variables (never in this repo, never in the page):
     RESEND_API_KEY  a Resend key that is allowed to send
     ENQUIRY_FROM    sender on a domain verified in Resend, e.g. Brookfield Web <enquiries@example.co.uk>
     ENQUIRY_TO      the inbox enquiries should arrive in

   Anything but a 200 makes the page offer the visitor a ready-filled email instead. */
'use strict';

// Longest value we accept for each field.
const LIMITS = { name: 100, business: 150, email: 254, phone: 40, type: 60, website: 60, message: 5000 };

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let input;
  try { input = req.body; } catch { input = null; } // Vercel throws here on broken JSON
  if (!input || typeof input !== 'object') return res.status(400).json({ error: 'Invalid enquiry' });

  // Hidden field that people never see. Bots fill it in.
  if (input.leave_blank) return res.status(400).json({ error: 'Invalid enquiry' });

  const data = {};
  for (const [field, max] of Object.entries(LIMITS)) {
    const value = typeof input[field] === 'string' ? input[field].trim() : '';
    if (value.length > max) return res.status(400).json({ error: 'Too long: ' + field });
    data[field] = field === 'message' ? value : value.replace(/\s+/g, ' ');
  }
  if (!data.name || !data.business || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(data.email)) {
    return res.status(400).json({ error: 'Name, business and a valid email are needed' });
  }

  const { RESEND_API_KEY, ENQUIRY_FROM, ENQUIRY_TO } = process.env;
  if (!RESEND_API_KEY || !ENQUIRY_FROM || !ENQUIRY_TO) {
    console.error('Enquiry not sent: RESEND_API_KEY, ENQUIRY_FROM or ENQUIRY_TO is not set');
    return res.status(500).json({ error: 'Not sent' });
  }

  try {
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + RESEND_API_KEY, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        from: ENQUIRY_FROM,
        to: [ENQUIRY_TO],
        reply_to: data.email, // so pressing Reply goes to the customer
        subject: 'Website enquiry: ' + data.business,
        text: [
          'Name: ' + data.name,
          'Business: ' + data.business,
          'Type of business: ' + (data.type || '-'),
          'Current website: ' + (data.website || '-'),
          'Email: ' + data.email,
          'Phone: ' + (data.phone || '-'),
          '',
          data.message || '(no message)'
        ].join('\n')
      })
    });
    if (!sent.ok) {
      console.error('Enquiry not sent: Resend answered', sent.status, await sent.text());
      return res.status(502).json({ error: 'Not sent' });
    }
  } catch (err) {
    console.error('Enquiry not sent:', err.message);
    return res.status(502).json({ error: 'Not sent' });
  }
  return res.status(200).json({ ok: true });
};
