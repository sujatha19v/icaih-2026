const crypto = require('crypto');

// Mobile OTP through Fast2SMS (DLT Manual route).
// All values come from the server's environment variables. Never write them in code: this repository is public.
//   FAST2SMS_API_KEY, FAST2SMS_SENDER_ID, FAST2SMS_TEMPLATE_ID, FAST2SMS_ENTITY_ID
//   FAST2SMS_MESSAGE  the exact DLT approved text, with {#var#} where the OTP goes
// Until all five are set, OTP is off and registration works without it.
const API_URL = 'https://www.fast2sms.com/dev/bulkV2';
const PLACEHOLDER = /\{#[a-z]+#\}/gi; // {#var#}, or a tagged form such as {#numeric#}
const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_WAIT_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;
const HOUR_MS = 60 * 60 * 1000;
const MAX_PER_PHONE_PER_HOUR = 5;
const MAX_PER_IP_PER_HOUR = 60; // many students can share one college connection
const TOKEN_TTL_MS = 6 * HOUR_MS;

const pending = new Map(); // phone -> { hash, expiresAt, attempts }
const sendLog = new Map(); // "phone:..." / "ip:..." / "all" -> timestamps

function env(name) {
  return String(process.env[name] || '').trim();
}

function getConfig() {
  return {
    apiKey: env('FAST2SMS_API_KEY'),
    senderId: env('FAST2SMS_SENDER_ID'),
    templateId: env('FAST2SMS_TEMPLATE_ID'),
    entityId: env('FAST2SMS_ENTITY_ID'),
    message: env('FAST2SMS_MESSAGE')
  };
}

// Names of settings that still need attention. Values are never returned.
function getProblems() {
  const problems = ['FAST2SMS_API_KEY', 'FAST2SMS_SENDER_ID', 'FAST2SMS_TEMPLATE_ID', 'FAST2SMS_ENTITY_ID', 'FAST2SMS_MESSAGE']
    .filter(name => !env(name))
    .map(name => `${name} is missing`);
  const message = getConfig().message;
  const count = (message.match(PLACEHOLDER) || []).length;
  if (message && count !== 1) problems.push(`FAST2SMS_MESSAGE must have {#var#} exactly once (found ${count})`);
  return problems;
}

function isEnabled() {
  return getProblems().length === 0;
}

function fail(status, message, extra = {}) {
  return Object.assign(new Error(message), { status, ...extra });
}

function normalizePhone(value) {
  let digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  return digits;
}

function sign(text) {
  return crypto.createHmac('sha256', `otp:${getConfig().apiKey}`).update(text).digest('hex');
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function recent(key, windowMs) {
  const since = Date.now() - windowMs;
  const list = (sendLog.get(key) || []).filter(time => time > since);
  if (list.length) sendLog.set(key, list);
  else sendLog.delete(key);
  return list;
}

function prune() {
  const now = Date.now();
  for (const [phone, item] of pending) if (item.expiresAt < now) pending.delete(phone);
  for (const key of [...sendLog.keys()]) recent(key, key === 'all' ? 24 * HOUR_MS : HOUR_MS);
}

async function sendSms(phone, code) {
  const c = getConfig();
  let response;
  let result = {};
  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers: { Authorization: c.apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        route: 'dlt_manual',
        sender_id: c.senderId,
        template_id: c.templateId,
        entity_id: c.entityId,
        message: c.message.replace(PLACEHOLDER, code),
        numbers: phone
      }),
      signal: AbortSignal.timeout(15000)
    });
    result = await response.json().catch(() => ({}));
  } catch (error) {
    console.error('Fast2SMS request failed:', error.message);
    throw fail(502, 'We could not send the OTP right now. Please try again in a minute.');
  }
  if (!response.ok || result.return !== true) {
    console.error('Fast2SMS rejected the SMS:', response.status, result.status_code || '', result.message || '');
    throw fail(502, 'We could not send the OTP right now. Please try again in a minute.');
  }
}

const OtpService = {
  isEnabled,
  getProblems,

  async send(rawPhone, ip) {
    if (!isEnabled()) throw fail(503, 'Mobile verification is not available.');
    const phone = normalizePhone(rawPhone);
    if (!/^[6-9]\d{9}$/.test(phone)) throw fail(400, 'Enter a valid 10-digit Indian mobile number.');
    prune();

    const phoneKey = `phone:${phone}`;
    const ipKey = `ip:${ip}`;
    const phoneSends = recent(phoneKey, HOUR_MS);
    const waitMs = phoneSends.length ? phoneSends[phoneSends.length - 1] + RESEND_WAIT_MS - Date.now() : 0;
    if (waitMs > 0) {
      const seconds = Math.ceil(waitMs / 1000);
      throw fail(429, `Please wait ${seconds} seconds before asking for another OTP.`, { retryAfter: seconds });
    }
    if (phoneSends.length >= MAX_PER_PHONE_PER_HOUR || recent(ipKey, HOUR_MS).length >= MAX_PER_IP_PER_HOUR) {
      throw fail(429, 'Too many OTP requests. Please try again after one hour.');
    }
    const dailyLimit = Number(env('OTP_DAILY_LIMIT')) || 2000;
    if (recent('all', 24 * HOUR_MS).length >= dailyLimit) {
      console.error('OTP daily limit reached:', dailyLimit);
      throw fail(429, 'OTP service is busy. Please try again later or contact Info@icaih.in.');
    }

    // Count before sending, so parallel requests cannot pass the limits.
    const now = Date.now();
    for (const key of [phoneKey, ipKey, 'all']) sendLog.set(key, [...(sendLog.get(key) || []), now]);

    const code = String(crypto.randomInt(100000, 1000000));
    try {
      await sendSms(phone, code);
    } catch (error) {
      // A failed SMS should not make the person wait or use up their limit.
      for (const key of [phoneKey, ipKey]) {
        const list = sendLog.get(key) || [];
        const index = list.indexOf(now);
        if (index !== -1) list.splice(index, 1);
      }
      throw error;
    }
    pending.set(phone, { hash: sign(`${phone}:${code}`), expiresAt: Date.now() + OTP_TTL_MS, attempts: 0 });
    return { retryAfter: RESEND_WAIT_MS / 1000, message: `OTP sent to ${phone.slice(0, 2)}XXXXXX${phone.slice(-2)}. It is valid for 10 minutes.` };
  },

  verify(rawPhone, rawCode) {
    if (!isEnabled()) throw fail(503, 'Mobile verification is not available.');
    const phone = normalizePhone(rawPhone);
    const code = String(rawCode || '').trim();
    const item = pending.get(phone);
    if (!item || item.expiresAt < Date.now()) {
      pending.delete(phone);
      throw fail(400, 'This OTP has expired. Please ask for a new one.');
    }
    if (item.attempts >= MAX_ATTEMPTS) {
      throw fail(429, 'Too many wrong attempts. Please ask for a new OTP.');
    }
    item.attempts += 1;
    if (!/^\d{6}$/.test(code) || !safeEqual(item.hash, sign(`${phone}:${code}`))) {
      throw fail(400, 'Wrong OTP. Please check the SMS and try again.');
    }
    pending.delete(phone);
    const expires = Date.now() + TOKEN_TTL_MS;
    return { token: `${expires}.${sign(`verified:${phone}:${expires}`)}`, message: 'Mobile number verified.' };
  },

  // Called when a registration is saved.
  isVerified(rawPhone, token) {
    const [expires, signature] = String(token || '').split('.');
    if (!/^\d+$/.test(expires || '') || Number(expires) < Date.now() || !signature) return false;
    return safeEqual(signature, sign(`verified:${normalizePhone(rawPhone)}:${expires}`));
  }
};

module.exports = OtpService;
