const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

function formatINR(amount) {
  return '₹' + Number(amount || 0).toLocaleString('en-IN');
}

const EVENT_INFO = {
  title: 'International Conference on Artificial Intelligence in Healthcare',
  date: '29 & 30 January 2027',
  time: '9:30 AM – 5:30 PM',
  venue: 'Vellore Institute of Technology (VIT), Chennai Campus, Vandalur – Kelambakkam Road, Chennai – 600 127, Tamil Nadu, India',
  email: 'Info@icaih.in',
  competitionEmail: 'Info@icaih.in'
};

// Pre-conference competitions: another day and place than the conference.
const PRE_CONFERENCE_INFO = {
  date: '20 January 2027',
  venue: 'Government Medical College and Hospital, Omandurar Government Estate, Chennai'
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function clean(value) {
  return String(value || '').trim();
}


function getAdminEmail() {
  // ADMIN_EMAIL is the single source of truth for every hosted website form.
  // Keeping it first prevents an old form-specific environment variable from
  // silently redirecting application notifications to another address.
  return clean(process.env.ADMIN_EMAIL)
    || clean(process.env.APPLICATION_ADMIN_EMAIL)
    || clean(process.env.REGISTRATION_ADMIN_EMAIL)
    || clean(process.env.SPONSOR_ADMIN_EMAIL)
    || clean(process.env.STALL_ADMIN_EMAIL)
    || 'Info@icaih.in';
}

function mailConfigured() {
  return Boolean(
    process.env.SMTP_USER &&
    process.env.SMTP_PASS &&
    process.env.ADMIN_EMAIL
  );
}

function getMissingMailFields() {
  return ['SMTP_USER', 'SMTP_PASS', 'ADMIN_EMAIL']
    .filter((key) => !clean(process.env[key]));
}


function brevoConfigured() {
  return Boolean(
    clean(process.env.BREVO_API_KEY) &&
    clean(process.env.ADMIN_EMAIL) &&
    clean(process.env.MAIL_FROM_EMAIL)
  );
}

function getMissingBrevoFields() {
  return ['BREVO_API_KEY', 'ADMIN_EMAIL', 'MAIL_FROM_EMAIL']
    .filter((key) => !clean(process.env[key]));
}

function emailConfigured() {
  return brevoConfigured() || mailConfigured();
}

function getMissingEmailFields() {
  if (brevoConfigured()) return [];
  const brevoMissing = getMissingBrevoFields();
  const smtpMissing = getMissingMailFields();
  return [`Brevo API missing: ${brevoMissing.join(', ') || 'none'}`, `SMTP missing: ${smtpMissing.join(', ') || 'none'}`];
}

function getBrevoSender() {
  return {
    name: clean(process.env.MAIL_FROM_NAME) || 'ICAIH 2027',
    email: clean(process.env.MAIL_FROM_EMAIL) || 'Info@icaih.in'
  };
}

async function sendWithBrevoApi(mailOptions) {
  const apiKey = clean(process.env.BREVO_API_KEY);
  const sender = getBrevoSender();
  const results = [];

  for (const item of mailOptions) {
    try {
      const payload = {
        sender,
        to: [{ email: clean(item.message.to) }],
        replyTo: clean(item.message.replyTo) ? { email: clean(item.message.replyTo) } : { email: sender.email },
        subject: item.message.subject,
        htmlContent: item.message.html
      };

      if (Array.isArray(item.message.attachments) && item.message.attachments.length > 0) {
        payload.attachment = item.message.attachments
          .map((attachment) => {
            if (attachment?.content) {
              return {
                name: attachment.filename || 'attachment',
                content: Buffer.from(attachment.content).toString('base64')
              };
            }
            if (attachment?.path && fs.existsSync(attachment.path)) {
              return {
                name: attachment.filename || path.basename(attachment.path),
                content: fs.readFileSync(attachment.path).toString('base64')
              };
            }
            return null;
          })
          .filter(Boolean);
      }

      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'api-key': apiKey,
          'content-type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const responseText = await response.text();
      let responseBody = responseText;
      try { responseBody = responseText ? JSON.parse(responseText) : {}; } catch (_) {}
      results.push({
        type: item.type,
        to: clean(item.message.to),
        ok: response.ok,
        messageId: responseBody?.messageId || null,
        response: responseBody,
        status: response.status
      });
    } catch (error) {
      results.push({ type: item.type, ok: false, error: error.message || String(error) });
    }
  }

  const successful = results.filter((item) => item.ok);
  const failed = results.filter((item) => !item.ok);
  console.log('Brevo API email results:', results);
  return {
    ok: successful.length > 0,
    complete: failed.length === 0,
    used: 'Brevo Email API',
    results,
    error: failed.map((item) => `${item.type}: ${item.error || item.response || item.status}`).join(' | ')
  };
}

async function sendEmailMessages(mailOptions) {
  if (brevoConfigured()) {
    return sendWithBrevoApi(mailOptions);
  }

  return sendWithFallback(mailOptions);
}

function getBooleanEnv(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  return String(value).toLowerCase() === 'true';
}

function getSmtpAttempts() {
  const smtpUser = clean(process.env.SMTP_USER);
  const smtpPass = clean(process.env.SMTP_PASS);
  const envHost = clean(process.env.SMTP_HOST);
  const envPort = Number(process.env.SMTP_PORT || 0);
  const envSecure = getBooleanEnv(process.env.SMTP_SECURE, envPort === 465);

  const attempts = [];

  if (envHost && envPort) {
    attempts.push({
      label: `backend .env SMTP ${envHost}:${envPort}`,
      host: envHost,
      port: envPort,
      secure: envSecure
    });
  }

  // GoDaddy Professional Mail / Workspace Email outgoing SMTP fallbacks.
  attempts.push(
    { label: 'GoDaddy SSL SMTP smtpout.secureserver.net:465', host: 'smtpout.secureserver.net', port: 465, secure: true },
    { label: 'GoDaddy STARTTLS SMTP smtpout.secureserver.net:587', host: 'smtpout.secureserver.net', port: 587, secure: false }
  );

  // Remove duplicate host-port-secure combinations while keeping order.
  const seen = new Set();
  return attempts
    .filter((item) => {
      const key = `${item.host}:${item.port}:${item.secure}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((item) => ({
      ...item,
      auth: {
        user: smtpUser,
        pass: smtpPass
      }
    }));
}

function createTransporter(config) {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.auth,
    connectionTimeout: Number(process.env.SMTP_TIMEOUT_MS || 5000),
    greetingTimeout: Number(process.env.SMTP_TIMEOUT_MS || 5000),
    socketTimeout: Number(process.env.SMTP_TIMEOUT_MS || 5000),
    requireTLS: config.port === 587,
    tls: {
      minVersion: 'TLSv1.2',
      ciphers: 'TLSv1.2',
      rejectUnauthorized: false
    }
  });
}

function getRegistrationEventTitle(data) {
  return Array.isArray(data.formData) ? 'ICAIH 2027 • MEDUSYNAPSE 2027' : 'ICAIH 2027';
}

function registrationRows(data) {
  const rows = [
    ['Registration ID', data.refId],
    ['Name', data.name],
    ['Email', data.email],
    ['Phone', data.phone],
    ['Organization', data.organization],
    ['Role', data.role],
  ];

  const formAnswers = Array.isArray(data.formData) ? data.formData : [];
  const answer = (label) => formAnswers.find((item) => item.label === label)?.value || '-';

  if (formAnswers.length) {
    rows.push(
      ['Conferences', answer('Which conference(s) are you registering for?')],
      ['Conference Roles', answer('Your role at the conference')],
      ['Workshops', answer('Workshops')],
      ['Attending the Conference', answer('Will you attend the conference?')],
      ['Conference Fee', formatINR(data.conferenceFee || 0)],
      ['Research Paper Fee', formatINR(data.paperFee || 0)],
      ['Workshop Fee', formatINR(data.workshopFee || 0)],
      ['Total Payable', formatINR(data.feeAmount || 0)],
      ['UTR Number', data.utrNumber || '-'],
      ['Payment Status', data.paymentStatus || 'not-required']
    );
    if (data.ccare) {
      rows.push(
        ['CCARE ECG & CCARE ABG Workshop', '29 January 2027, 9.00 am to 3.00 pm, VIT Chennai Campus'],
        ['CCARE Workshop Fee', `${formatINR(data.ccare.fee)} – ${data.ccare.category}`]
      );
    }
  } else {
    rows.push(
      ['Category', data.category],
      ['Paid Amount', formatINR(data.feeAmount)],
      ['Payment Status', data.paymentStatus || 'pending-verification'],
      ['Bulk Offer', data.bulkOffer || '-'],
      ['Student Count', data.studentCount || '-']
    );
  }

  return `
    <table style="width:100%;border-collapse:collapse;margin-top:16px;">
      ${rows.map(([label, value]) => `
        <tr>
          <td style="padding:10px;border:1px solid #dbe5f5;background:#f6f9ff;font-weight:700;width:38%;">${escapeHtml(label)}</td>
          <td style="padding:10px;border:1px solid #dbe5f5;">${escapeHtml(value || '-')}</td>
        </tr>`).join('')}
    </table>`;
}

function getEventBlock(applicationType) {
  if (applicationType === 'pre-conference-competition') {
    return `
    <div style="margin-top:18px;padding:14px;background:#0b2d6b;color:#ffffff;border-radius:10px;">
      <p style="margin:4px 0;"><strong>Competition date:</strong> ${escapeHtml(PRE_CONFERENCE_INFO.date)}</p>
      <p style="margin:4px 0;"><strong>Venue:</strong> ${escapeHtml(PRE_CONFERENCE_INFO.venue)}</p>
      <p style="margin:4px 0;"><strong>Contact:</strong> ${escapeHtml(EVENT_INFO.email)}</p>
    </div>`;
  }
  const competitionLine = applicationType === 'registration'
    ? `<p style="margin:12px 0 4px;"><strong>Pre-conference competitions:</strong> ${escapeHtml(PRE_CONFERENCE_INFO.date)}, ${escapeHtml(PRE_CONFERENCE_INFO.venue)}</p>`
    : '';
  return `
    <div style="margin-top:18px;padding:14px;background:#0b2d6b;color:#ffffff;border-radius:10px;">
      <p style="margin:4px 0;"><strong>Date:</strong> ${escapeHtml(EVENT_INFO.date)}</p>
      <p style="margin:4px 0;"><strong>Time:</strong> ${escapeHtml(EVENT_INFO.time)}</p>
      <p style="margin:4px 0;"><strong>Venue:</strong> ${escapeHtml(EVENT_INFO.venue)}</p>
      <p style="margin:4px 0;"><strong>Contact:</strong> ${escapeHtml(EVENT_INFO.email)}</p>
      ${competitionLine}
    </div>`;
}

function buildUserHtml(data) {
  const eventTitle = getRegistrationEventTitle(data);
  return `
    <div style="font-family:Arial,sans-serif;color:#12213f;line-height:1.6;max-width:680px;margin:auto;padding:20px;">
      <div style="text-align:center;margin-bottom:24px;">
        <h1 style="color:#0a2a5a;margin:0;">ICAIH 2027 • MEDUSYNAPSE 2027</h1>
        <p style="color:#4a6fa5;margin:8px 0 0;">International Conference on Artificial Intelligence in Healthcare</p>
      </div>
      <h2 style="color:#0a2a5a;">Registration Successful</h2>
      <p>Dear ${escapeHtml(data.name)},</p>
      <p>Thank you for registering for <strong>ICAIH 2027 • MEDUSYNAPSE 2027</strong>.</p>
      <p>Your Registration ID is <strong>${escapeHtml(data.refId)}</strong>.</p>
      ${data.passQrUrl ? `
      <div style="margin:18px 0;padding:18px;border:2px solid #0d4745;border-radius:12px;text-align:center;">
        <p style="margin:0 0 4px;font-size:18px;font-weight:700;color:#0d4745;">Your Entry Pass</p>
        <p style="margin:0 0 10px;">Show this QR code at the entrance.</p>
        <img src="${escapeHtml(data.passQrUrl)}" width="220" height="220" alt="Entry pass QR code for ${escapeHtml(data.refId)}">
        <p style="margin:8px 0 0;font-size:18px;"><strong>${escapeHtml(data.refId)}</strong><br>${escapeHtml(data.name)}</p>
        <p style="margin:8px 0 0;font-size:13px;color:#4a5568;">If you cannot see the QR code, open the attached picture. Do not share it with others.</p>
      </div>` : ''}
      ${registrationRows(data)}
      ${data.feeAmount > 0 ? `
      <div style="margin-top:20px;padding:16px;background:#f8fbff;border:1px solid #b9cbe4;border-radius:10px;">
        <h3 style="margin:0 0 12px 0;color:#0b2347;">Fee Breakdown</h3>
        <p style="margin:8px 0;"><strong>Conference Fee:</strong> ${formatINR(data.conferenceFee || 0)}</p>
        <p style="margin:8px 0;"><strong>Research Paper Fee:</strong> ${formatINR(data.paperFee || 0)}</p>
        <p style="margin:8px 0;"><strong>Workshop Fee (${data.workshopCount || 0} × ₹750):</strong> ${formatINR(data.workshopFee || 0)}</p>
        ${data.ccare ? `<p style="margin:8px 0;"><strong>CCARE Workshop Fee:</strong> ${formatINR(data.ccare.fee)}</p>` : ''}
        <p style="margin:12px 0 0 0;"><strong>Total Payable:</strong> ${formatINR(data.feeAmount || 0)}</p>
        <p style="margin:4px 0 0 0;color:#dc2626;">Payment Status: ${escapeHtml(data.paymentStatus || 'pending')}</p>
        ${data.utrNumber ? `<p style="margin:4px 0 0 0;"><strong>UTR Number:</strong> ${escapeHtml(data.utrNumber)}</p>` : ''}
      </div>` : ''}
      ${data.feeAmount > 0 ? `<p style="margin-top:16px;color:#4a5568;">Your payment will be verified and confirmed by the ICAIH team.</p>` : ''}
      ${getEventBlock('registration')}
      <p style="margin-top:18px;">Please keep this email. You need the QR code or your Registration ID at the entrance.</p>
      <p>Regards,<br><strong>ICAIH 2027 Team</strong></p>
    </div>`;
}

function buildAdminHtml(data) {
  const eventTitle = getRegistrationEventTitle(data);
  return `
    <div style="font-family:Arial,sans-serif;color:#12213f;line-height:1.6;max-width:760px;margin:auto;padding:20px;">
      <div style="text-align:center;margin-bottom:24px;">
        <h1 style="color:#0a2a5a;margin:0;">ICAIH 2027 • MEDUSYNAPSE 2027</h1>
        <p style="color:#4a6fa5;margin:8px 0 0;">International Conference on Artificial Intelligence in Healthcare</p>
      </div>
      <h2 style="color:#0a2a5a;">New ICAIH 2027 Registration – ${escapeHtml(data.name)}</h2>
      <p><strong>${escapeHtml(data.name)}</strong> has registered successfully for ${escapeHtml(eventTitle)}.</p>
      <p>Registration ID: <strong>${escapeHtml(data.refId)}</strong></p>
      ${registrationRows(data)}
      ${data.feeAmount > 0 ? `
      <div style="margin-top:20px;padding:16px;background:#f8fbff;border:1px solid #b9cbe4;border-radius:10px;">
        <h3 style="margin:0 0 12px 0;color:#0b2347;">Fee Breakdown</h3>
        <p style="margin:8px 0;"><strong>Conference Fee:</strong> ${formatINR(data.conferenceFee || 0)}</p>
        <p style="margin:8px 0;"><strong>Research Paper Fee:</strong> ${formatINR(data.paperFee || 0)}</p>
        <p style="margin:8px 0;"><strong>Workshop Fee (${data.workshopCount || 0} × ₹750):</strong> ${formatINR(data.workshopFee || 0)}</p>
        ${data.ccare ? `<p style="margin:8px 0;"><strong>CCARE Workshop Fee:</strong> ${formatINR(data.ccare.fee)}</p>` : ''}
        <p style="margin:12px 0 0 0;"><strong>Total Payable:</strong> ${formatINR(data.feeAmount || 0)}</p>
        <p style="margin:4px 0 0 0;color:#dc2626;">Payment Status: ${escapeHtml(data.paymentStatus || 'pending')}</p>
        ${data.utrNumber ? `<p style="margin:4px 0 0 0;"><strong>UTR Number:</strong> ${escapeHtml(data.utrNumber)}</p>` : ''}
      </div>` : ''}
      ${getEventBlock('registration')}
    </div>`;
}

function createMailOptions(data) {
  const sender = getBrevoSender();
  const adminEmail = getAdminEmail();
  const eventTitle = getRegistrationEventTitle(data);

  return [
    {
      type: 'user',
      message: {
        from: `${sender.name} <${sender.email}>`,
        to: data.email,
        replyTo: 'Info@icaih.in',
        subject: `ICAIH 2027 Registration Successful – ${data.refId}`,
        html: buildUserHtml(data),
        ...(data.passQr ? { attachments: [{ filename: `Entry_Pass_${data.refId}.png`, content: data.passQr }] } : {})
      }
    },
    {
      type: 'admin',
      message: {
        from: `${sender.name} <${sender.email}>`,
        to: adminEmail,
        replyTo: data.email,
        subject: `New ICAIH 2027 Registration – ${data.name} - ${data.refId}`,
        html: buildAdminHtml(data)
      }
    }
  ];
}


function isExhibitorInquiry(data) {
  return data.inquiryType === 'exhibitor';
}

function isStallInquiry(data) {
  return isExhibitorInquiry(data) || data.inquiryType === 'stall' || /Exhibitor|Pavilion/i.test(String(data.sponsorTier || ''));
}

function sponsorRows(data) {
  const isExhibitor = isExhibitorInquiry(data);
  const isStall = isStallInquiry(data);
  const rows = [
    ['Registration ID', data.refId],
    ['Company Name', data.companyName],
    ['Contact Person', data.contactPerson],
    ...(isExhibitor ? [['Designation', data.designation || '-']] : []),
    ['Email', data.email],
    ['Phone', data.phone],
    [isStall ? (isExhibitor ? 'Stall Package' : 'Stall / Exhibitor Tier') : 'Sponsorship Tier', data.sponsorTier],
    ['Paid Amount', formatINR(data.feeAmount)],
    ...(data.utrNumber ? [['UPI Transaction ID / UTR', data.utrNumber]] : []),
    ['Payment Status', String(data.paymentStatus || 'pending-verification').replace(/-/g, ' ')],
    ...(isExhibitor ? [['Products / Services to Exhibit', data.productsServices || '-'], ['Website', data.website || '-']] : []),
    ['Message', data.message || '-']
  ];

  return `
    <table style="width:100%;border-collapse:collapse;margin-top:16px;">
      ${rows.map(([label, value]) => `
        <tr>
          <td style="padding:10px;border:1px solid #dbe5f5;background:#f6f9ff;font-weight:700;width:38%;">${escapeHtml(label)}</td>
          <td style="padding:10px;border:1px solid #dbe5f5;">${escapeHtml(value || '-')}</td>
        </tr>`).join('')}
    </table>`;
}

function buildSponsorUserHtml(data) {
  return `
    <div style="font-family:Arial,sans-serif;color:#12213f;line-height:1.6;max-width:680px;margin:auto;padding:20px;">
      <div style="text-align:center;margin-bottom:24px;">
        <h1 style="color:#0a2a5a;margin:0;">ICAIH 2027 • MEDUSYNAPSE 2027</h1>
        <p style="color:#4a6fa5;margin:8px 0 0;">International Conference on Artificial Intelligence in Healthcare</p>
      </div>
      <h2 style="color:#0a2a5a;">${isExhibitorInquiry(data) ? 'Exhibitor Request' : data.inquiryType === 'stall' ? 'Stall / Exhibitor Booking' : 'Sponsorship Inquiry'} Received</h2>
      <p>Dear ${escapeHtml(data.contactPerson)},</p>
      <p>Your ${isExhibitorInquiry(data) ? 'exhibitor request' : data.inquiryType === 'stall' ? 'stall / exhibitor booking' : 'sponsorship inquiry'} for <strong>ICAIH 2027</strong> has been received successfully.</p>
      <p>Your Registration ID is <strong>${escapeHtml(data.refId)}</strong>.</p>
      ${sponsorRows(data)}
      ${getEventBlock()}
      <p style="margin-top:18px;">Our team will verify your payment and contact you for the next steps.</p>
      <p>Regards,<br><strong>ICAIH 2027 Team</strong></p>
    </div>`;
}

function buildSponsorAdminHtml(data) {
  return `
    <div style="font-family:Arial,sans-serif;color:#12213f;line-height:1.6;max-width:760px;margin:auto;padding:20px;">
      <div style="text-align:center;margin-bottom:24px;">
        <h1 style="color:#0a2a5a;margin:0;">ICAIH 2027 • MEDUSYNAPSE 2027</h1>
        <p style="color:#4a6fa5;margin:8px 0 0;">International Conference on Artificial Intelligence in Healthcare</p>
      </div>
      <h2 style="color:#0a2a5a;">New ICAIH 2027 ${isExhibitorInquiry(data) ? 'Exhibitor Request' : data.inquiryType === 'stall' ? 'Stall / Exhibitor Booking' : 'Sponsor Inquiry'} – ${escapeHtml(data.companyName)}</h2>
      <p><strong>${escapeHtml(data.companyName)}</strong> has submitted a ${isExhibitorInquiry(data) ? 'exhibitor request' : data.inquiryType === 'stall' ? 'stall / exhibitor booking' : 'sponsorship inquiry'}.</p>
      <p>Registration ID: <strong>${escapeHtml(data.refId)}</strong></p>
      ${sponsorRows(data)}
      ${getEventBlock()}
    </div>`;
}

function createSponsorMailOptions(data) {
  const sender = getBrevoSender();
  const adminEmail = getAdminEmail();

  return [
    {
      type: 'sponsor-user',
      message: {
        from: `${sender.name} <${sender.email}>`,
        to: data.email,
        replyTo: 'Info@icaih.in',
        subject: isExhibitorInquiry(data)
          ? `ICAIH 2027 Exhibitor Request Received – ${data.refId}`
          : `ICAIH 2027 ${data.inquiryType === 'stall' ? 'Stall / Exhibitor Booking' : 'Sponsorship Inquiry'} Received – ${data.refId}`,
        html: buildSponsorUserHtml(data)
      }
    },
    {
      type: 'sponsor-admin',
      message: {
        from: `${sender.name} <${sender.email}>`,
        to: adminEmail,
        replyTo: data.email,
        subject: isExhibitorInquiry(data)
          ? `New ICAIH 2027 Exhibitor Request – ${data.companyName} – ${data.refId}`
          : `New ICAIH 2027 Sponsor Inquiry – ${data.companyName} - ${data.refId}`,
        html: buildSponsorAdminHtml(data)
      }
    }
  ];
}


function getApplicationLabel(applicationType) {
  if (applicationType === 'research-paper') return 'Research Paper Submission';
  if (applicationType === 'award-nomination') return 'ICAIH 2027 International Awards Nomination';
  return 'Pre-Conference Competitions Application';
}

function applicationRows(data) {
  const isResearch = data.applicationType === 'research-paper';
  const isAward = data.applicationType === 'award-nomination';
  const rows = [
    ['Registration ID', data.refId],
    ['Application Type', getApplicationLabel(data.applicationType)],
    ['Full Name', data.fullName],
    ['Email', data.email],
    ['Mobile', data.mobile],
    ['WhatsApp', data.whatsapp || '-'],
    ['Country', data.country || '-'],
    ['LinkedIn / Website', data.linkedinProfile || '-'],
    ['City / State', data.cityState || '-'],
    ['Institution / Organization', data.institutionName],
    ['Department', data.department || '-'],
    ...(!isResearch ? [['Designation / Year of Study', data.designation || '-']] : []),
    ['Category', data.participantCategory || '-'],
    [isAward ? 'Award Category' : isResearch ? 'Research Paper Theme' : 'Competition Category', isAward ? (data.awardCategory || data.competitionCategory || '-') : isResearch ? (data.topicTheme || '-') : (data.competitionCategory || '-')],
    ['Title', data.submissionTitle],
    ['Topic / Theme Area', data.topicTheme || '-'],
    ...(!isResearch ? [['Keywords', data.keywords || '-']] : []),
    ...(!isResearch ? [['Primary / Corresponding Author', data.correspondingAuthor || '-']] : []),
    ...(!isResearch ? [['Co-author Name(s)', data.coAuthorNames || '-']] : []),
    ...(!isResearch ? [['Guide / Mentor', data.guideName || '-']] : []),
    ...(!isResearch ? [['Preferred Presentation Mode', data.preferredPresentationMode || '-']] : []),
    ['Attend In Person', data.attendInPerson || '-'],
    ...(isResearch ? [
      ['Submission Type', data.submissionType || '-'],
      ...(data.teamMemberNames ? [['Team Members', data.teamMemberNames]] : []),
      ['Submission Fee', data.feeAmount ? formatINR(data.feeAmount) : '-'],
      ['UPI UTR Number', data.utrNumber || '-'],
      ['Payment Status', data.paymentStatus || '-'],
      ['Uploaded Research Paper', (data.paperFiles && data.paperFiles.length ? data.paperFiles.map(f => f.originalName).join('\n') : data.fileUploadOriginalName) || '-']
    ] : [['Supporting Documents', 'To be sent directly by email to Info@icaih.in if required.']]),
    ...(data.applicantConfirmName ? [['Applicant Confirmation Name', data.applicantConfirmName]] : []),
    ...(data.applicantConfirmDate ? [['Applicant Confirmation Date', data.applicantConfirmDate]] : []),
    ...(data.applicantSignature ? [['Signature', data.applicantSignature]] : [])
  ];

  if (!isResearch && !isAward) {
    rows.splice(14, 0,
      ['Participation Type', data.participationType || '-'],
      ['Team Name', data.teamName || '-'],
      ['Team Members Count', data.teamMembersCount || '-'],
      ['Team Member Names', data.teamMemberNames || '-']
    );
  }

  if (isAward) {
    rows.splice(16, 0,
      ['Key Achievements and Contributions', data.keyAchievements || '-'],
      ['Research Publications', data.researchPublications || '-'],
      ['Patents / Intellectual Property', data.patents || '-'],
      ['Previous Awards and Recognitions', data.previousAwards || '-'],
      ['Supporting Documents Included', data.supportingDocuments || '-']
    );
  }

  return `
    <table style="width:100%;border-collapse:collapse;margin-top:16px;">
      ${rows.map(([label, value]) => `
        <tr>
          <td style="padding:10px;border:1px solid #dbe5f5;background:#f6f9ff;font-weight:700;width:38%;">${escapeHtml(label)}</td>
          <td style="padding:10px;border:1px solid #dbe5f5;white-space:pre-line;">${escapeHtml(value || '-')}</td>
        </tr>`).join('')}
    </table>`;
}

function buildApplicationUserHtml(data) {
  const label = getApplicationLabel(data.applicationType);
  const isResearch = data.applicationType === 'research-paper';
  return `
    <div style="font-family:Arial,sans-serif;color:#12213f;line-height:1.6;max-width:680px;margin:auto;padding:20px;">
      <div style="text-align:center;margin-bottom:24px;">
        <h1 style="color:#0a2a5a;margin:0;">ICAIH 2027 • MEDUSYNAPSE 2027</h1>
        <p style="color:#4a6fa5;margin:8px 0 0;">International Conference on Artificial Intelligence in Healthcare</p>
      </div>
      <h2 style="color:#0a2a5a;">${escapeHtml(label)} Received</h2>
      <p>Dear ${escapeHtml(data.fullName)},</p>
      <p>Your <strong>${escapeHtml(label)}</strong> for <strong>ICAIH 2027</strong> has been received successfully.</p>
      <p>Your Registration ID is <strong>${escapeHtml(data.refId)}</strong>.</p>
      ${applicationRows(data)}
      ${isResearch ? `
      <div style="background:#fff9e6;padding:16px;border-left:4px solid #ffcf40;margin-top:18px;">
        <p style="margin:0;"><strong>Payment received:</strong> ${formatINR(data.feeAmount || 0)} (UTR: ${escapeHtml(data.utrNumber || '-')}). Your payment will be verified by the ICAIH team.</p>
      </div>` : ''}
      ${getEventBlock(data.applicationType)}
      <p style="margin-top:18px;">Our team will review your submission and contact you for the next steps.</p>
      <p>Regards,<br><strong>ICAIH 2027 Team</strong></p>
    </div>`;
}

function buildApplicationAdminHtml(data) {
  const label = getApplicationLabel(data.applicationType);
  return `
    <div style="font-family:Arial,sans-serif;color:#12213f;line-height:1.6;max-width:760px;margin:auto;padding:20px;">
      <div style="text-align:center;margin-bottom:24px;">
        <h1 style="color:#0a2a5a;margin:0;">ICAIH 2027 • MEDUSYNAPSE 2027</h1>
        <p style="color:#4a6fa5;margin:8px 0 0;">International Conference on Artificial Intelligence in Healthcare</p>
      </div>
      <h2 style="color:#0a2a5a;">New ICAIH 2027 ${escapeHtml(label)} – ${escapeHtml(data.fullName)}</h2>
      <p><strong>${escapeHtml(data.fullName)}</strong> has submitted an application.</p>
      <p>Registration ID: <strong>${escapeHtml(data.refId)}</strong></p>
      ${applicationRows(data)}
      <h3 style="margin-top:18px;">Description / Abstract</h3>
      <p style="white-space:pre-line;">${escapeHtml(data.shortDescription || data.abstractText || '-')}</p>
      ${data.expectedImpact ? `<h3 style="margin-top:18px;">${data.applicationType === 'award-nomination' ? 'Award Justification' : 'Expected Impact'}</h3><p style="white-space:pre-line;">${escapeHtml(data.expectedImpact)}</p>` : ''}
      ${getEventBlock(data.applicationType)}
    </div>`;
}

function getApplicationAttachments(data) {
  const attachments = [];
  const backendRoot = path.join(__dirname, '..');

  const pushFile = (file) => {
    if (!file) return;
    if (file.buffer) {
      attachments.push({
        filename: file.originalName || 'attachment',
        content: file.buffer
      });
    } else if (file.path) {
      attachments.push({
        filename: file.originalName || path.basename(file.path),
        path: path.join(backendRoot, file.path.replace(/^\/+/, ''))
      });
    }
  };

  pushFile(data.mainFile);
  pushFile(data.idFile);
  (data.paperFiles || []).forEach(pushFile);

  return attachments;
}

function createApplicationMailOptions(data) {
  const sender = getBrevoSender();
  const adminEmail = getAdminEmail();
  const label = getApplicationLabel(data.applicationType);
  const attachments = getApplicationAttachments(data);

  return [
    {
      type: 'application-user',
      message: {
        from: `${sender.name} <${sender.email}>`,
        to: data.email,
        replyTo: 'Info@icaih.in',
        subject: `ICAIH 2027 ${label} Received – ${data.refId}`,
        html: buildApplicationUserHtml(data)
      }
    },
    {
      type: 'application-admin',
      message: {
        from: `${sender.name} <${sender.email}>`,
        to: adminEmail,
        replyTo: data.email,
        subject: `New ICAIH 2027 ${label} – ${data.fullName} - ${data.refId}`,
        html: buildApplicationAdminHtml(data),
        attachments
      }
    }
  ];
}

function simplifySmtpError(error) {
  const code = error.code || error.command || '';
  const message = error.message || 'Unknown SMTP error';

  if (String(code).includes('EAUTH') || /auth|login|username|password/i.test(message)) {
    return 'SMTP login failed. Please check SMTP_USER and SMTP_PASS. Use the mailbox password for info@mrtech.co.in, not the GoDaddy account password.';
  }

  if (String(code).includes('ECONNRESET') || /ECONNRESET|socket|connection/i.test(message)) {
    return 'SMTP connection was reset. Use GoDaddy SMTP_HOST=smtpout.secureserver.net with SMTP_PORT=465 and SMTP_SECURE=true. If 465 fails, use SMTP_PORT=587 and SMTP_SECURE=false. Then restart the backend.';
  }

  if (String(code).includes('ETIMEDOUT') || /timeout/i.test(message)) {
    return 'SMTP connection timed out. Check internet connection, firewall, antivirus, and SMTP port 465/587 access.';
  }

  return message;
}

async function sendWithFallback(mailOptions) {
  const attempts = getSmtpAttempts();
  const errors = [];

  for (const config of attempts) {
    try {
      const transporter = createTransporter(config);

      const results = [];
      for (const item of mailOptions) {
        try {
          const info = await transporter.sendMail(item.message);
          results.push({ type: item.type, ok: true, messageId: info.messageId });
        } catch (error) {
          results.push({ type: item.type, ok: false, error: error.message || String(error) });
        }
      }

      const successful = results.filter((item) => item.ok);
      const failed = results.filter((item) => !item.ok);
      if (successful.length > 0) {
        console.log(`SMTP email sent using ${config.label}`);
        console.log('Email results:', results);
        return {
          ok: true,
          complete: failed.length === 0,
          used: config.label,
          results,
          error: failed.map((item) => `${item.type}: ${item.error}`).join(' | ')
        };
      }
      throw new Error(failed.map((item) => `${item.type}: ${item.error}`).join(' | '));
    } catch (error) {
      const reason = `${config.label}: ${error.code || ''} ${error.message || error}`.trim();
      console.error('SMTP attempt failed:', reason);
      errors.push(reason);
    }
  }

  return {
    ok: false,
    error: errors.join(' | ')
  };
}

function runEmailJob(label, task) {
  setImmediate(async () => {
    try {
      const result = await task();
      if (result?.sent || result?.ok) {
        console.log(`${label} completed successfully.`);
      } else {
        console.warn(`${label} completed with warning:`, result?.message || result?.error || result);
      }
    } catch (error) {
      console.error(`${label} failed:`, error.message || error);
    }
  });
}

function queueRegistrationEmails(data) {
  if (!emailConfigured()) {
    const missing = getMissingEmailFields();
    const message = `Registration saved. Email service is not configured. Missing values: ${missing.join(', ')}.`;
    console.warn(message);
    return { sent: false, queued: false, message };
  }

  runEmailJob(`Registration email job ${data.refId}`, () => sendRegistrationEmails(data));

  return {
    sent: false,
    queued: true,
    message: 'Registration saved. Confirmation email is being sent to the user and admin.'
  };
}

function queueSponsorEmails(data) {
  if (!emailConfigured()) {
    const missing = getMissingEmailFields();
    const message = `Sponsor inquiry saved. Email service is not configured. Missing values: ${missing.join(', ')}.`;
    console.warn(message);
    return { sent: false, queued: false, message };
  }

  runEmailJob(`Sponsor email job ${data.refId}`, () => sendSponsorEmails(data));

  return {
    sent: false,
    queued: true,
    message: 'Sponsor inquiry saved. Confirmation email is being sent to the sponsor and admin.'
  };
}

async function sendRegistrationEmails(data) {
  if (!emailConfigured()) {
    const missing = getMissingEmailFields();
    const message = `Registration saved. Email not sent because these backend .env values are missing: ${missing.join(', ')}.`;
    console.warn(message);
    return { sent: false, message };
  }

  try {
    const mailOptions = createMailOptions(data);
    const result = await sendEmailMessages(mailOptions);

    if (!result.ok) {
      throw new Error(result.error);
    }

    const adminSent = result.results?.some((item) => item.type === 'admin' && item.ok !== false);
    const userSent = result.results?.some((item) => item.type === 'user' && item.ok !== false);
    return {
      sent: Boolean(adminSent || userSent),
      adminSent,
      userSent,
      message: adminSent && userSent
        ? `Registration saved. Confirmation emails sent to user and admin using ${result.used}.`
        : `Registration saved. Admin notification: ${adminSent ? 'sent' : 'failed'}. User confirmation: ${userSent ? 'sent' : 'failed'}.`
    };
  } catch (error) {
    console.error('Registration email error:', error);
    return {
      sent: false,
      message: `Registration saved, but email failed. ${simplifySmtpError(error)} Actual error: ${error.message}`
    };
  }
}


async function sendSponsorEmails(data) {
  if (!emailConfigured()) {
    const missing = getMissingEmailFields();
    const message = `Sponsor inquiry saved. Email not sent because these backend .env values are missing: ${missing.join(', ')}.`;
    console.warn(message);
    return { sent: false, message };
  }

  try {
    const mailOptions = createSponsorMailOptions(data);
    const result = await sendEmailMessages(mailOptions);

    if (!result.ok) {
      throw new Error(result.error);
    }

    return {
      sent: true,
      message: `Sponsor inquiry saved. Confirmation emails sent to sponsor and admin using ${result.used}.`
    };
  } catch (error) {
    console.error('Sponsor inquiry email error:', error);
    return {
      sent: false,
      message: `Sponsor inquiry saved, but email failed. ${simplifySmtpError(error)} Actual error: ${error.message}`
    };
  }
}


function queueApplicationEmails(data) {
  if (!emailConfigured()) {
    const missing = getMissingEmailFields();
    const message = `Application saved. Email service is not configured. Missing values: ${missing.join(', ')}.`;
    console.warn(message);
    return { sent: false, queued: false, message };
  }

  runEmailJob(`Application email job ${data.refId}`, () => sendApplicationEmails(data));

  return {
    sent: false,
    queued: true,
    message: 'Application saved. Confirmation email is being sent to the applicant and admin.'
  };
}

async function sendApplicationEmails(data) {
  if (!emailConfigured()) {
    const missing = getMissingEmailFields();
    const message = `Application saved. Email not sent because these backend .env values are missing: ${missing.join(', ')}.`;
    console.warn(message);
    return { sent: false, message };
  }

  try {
    const mailOptions = createApplicationMailOptions(data);
    const result = await sendEmailMessages(mailOptions);

    if (!result.ok) {
      throw new Error(result.error);
    }

    return {
      sent: true,
      message: `Application saved. Confirmation emails sent to applicant and admin using ${result.used}.`
    };
  } catch (error) {
    console.error('Application email error:', error);
    return {
      sent: false,
      message: `Application saved, but email failed. ${simplifySmtpError(error)} Actual error: ${error.message}`
    };
  }
}

async function sendSmtpTestEmail(toEmail) {
  if (!emailConfigured()) {
    const missing = getMissingEmailFields();
    throw new Error(`Missing backend .env values: ${missing.join(', ')}`);
  }

  const sender = getBrevoSender();
  const testData = {
    refId: 'ICAIH-2027TEST',
    name: 'SMTP Test',
    email: clean(toEmail) || clean(process.env.ADMIN_EMAIL),
    phone: '-',
    organization: 'ICAIH 2027',
    role: 'SMTP Test',
    category: 'SMTP Test',
    feeAmount: 0,
    bulkOffer: '',
    studentCount: ''
  };

  const mailOptions = [
    {
      type: 'test',
      message: {
        from: `${sender.name} <${sender.email}>`,
        to: testData.email,
        subject: 'ICAIH 2027 Email Test',
        html: buildUserHtml(testData)
      }
    }
  ];

  const result = await sendEmailMessages(mailOptions);
  if (!result.ok) {
    throw new Error(result.error);
  }
  return result;
}

async function sendEntryEmails(data) {
  if (!emailConfigured()) throw new Error('Email is not configured.');
  const sender = getBrevoSender();
  const from = `${sender.name} <${sender.email}>`;
  const wrap = body => `<div style="font-family:Arial,sans-serif;color:#12213f;line-height:1.6;max-width:680px;margin:auto;padding:20px;">
      <h1 style="color:#0a2a5a;font-size:22px;text-align:center;">ICAIH 2027 • MEDUSYNAPSE 2027</h1>${body}</div>`;
  const details = `<p><strong>Registration ID:</strong> ${escapeHtml(data.refId)}<br><strong>Competition:</strong> ${escapeHtml(data.competition)}<br><strong>File:</strong> ${escapeHtml(data.fileName)} (${escapeHtml(data.sizeMb)} MB)</p>`;
  return sendEmailMessages([
    { type: 'entry-user', message: {
      from, to: data.email, replyTo: 'Info@icaih.in',
      subject: `ICAIH 2027 ${data.competition} Received – ${data.refId}`,
      html: wrap(`<p>Dear ${escapeHtml(data.name)},</p><p>We have received your file.</p>${details}<p>You can upload again until 15 January 2027. A new file replaces the old one.</p><p>Regards,<br><strong>ICAIH 2027 Team</strong></p>`)
    } },
    { type: 'entry-admin', message: {
      from, to: getAdminEmail(), replyTo: data.email,
      subject: `New ${data.competition} file – ${data.refId}`,
      html: wrap(`<p>${escapeHtml(data.name)} (${escapeHtml(data.email)}) has uploaded a competition file.</p>${details}<p><a href="${escapeHtml(data.downloadUrl)}">Download the PDF</a></p><p>Anyone with this link can open the file, so please share it only with the judges. If the participant uploads again, you will get a new email and this link will stop working.</p>`)
    } }
  ]);
}

module.exports = {
  sendEntryEmails,
  sendRegistrationEmails,
  sendSponsorEmails,
  sendApplicationEmails,
  queueRegistrationEmails,
  queueSponsorEmails,
  queueApplicationEmails,
  sendSmtpTestEmail,
  EVENT_INFO
};
