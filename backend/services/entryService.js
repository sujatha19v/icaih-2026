const crypto = require('crypto');
const EntryModel = require('../models/entryModel');
const { sendEntryEmails } = require('./emailService');

const ENTRY_DEADLINE = new Date('2027-01-15T23:59:59+05:30'); // essay and poster files; end of day, Asia/Kolkata
const MAX_FILE_BYTES = 15 * 1024 * 1024;
const MAX_STORED_BYTES = 1024 * 1024 * 1024; // keeps room in the database for registrations
const PUBLIC_API_URL = String(process.env.PUBLIC_API_URL || 'https://icaih-2026-production.up.railway.app').replace(/\/+$/, '');

const ENTRY_TYPES = {
  M01: { label: 'Essay', filePrefix: 'MED_Essay' },
  M05: { label: 'Poster', filePrefix: 'MED_Poster' }
};

const fail = (status, message) => Object.assign(new Error(message), { status });
const text = value => (typeof value === 'string' ? value.trim() : '');

function hasEntered(formData, entryType) {
  let answers = formData;
  if (typeof answers === 'string') {
    try { answers = JSON.parse(answers); } catch (_) { return false; }
  }
  if (!Array.isArray(answers)) return false;
  return answers.some(item => /Competitions$/.test(item?.label || '')
    && String(item.value || '').split(' | ').some(choice => choice.startsWith(entryType)));
}

const EntryService = {
  MAX_FILE_BYTES,

  async upload(body, file) {
    if (Date.now() > ENTRY_DEADLINE.getTime()) {
      throw fail(400, 'Essay and poster upload is closed. The last date was 15 January 2027.');
    }
    const entryType = text(body.entryType).toUpperCase();
    const refId = text(body.registrationId).toUpperCase();
    const email = text(body.email).toLowerCase();
    const type = Object.prototype.hasOwnProperty.call(ENTRY_TYPES, entryType) ? ENTRY_TYPES[entryType] : null;
    if (!type) throw fail(400, 'Please choose Essay (M01) or Poster (M05).');
    if (!refId || !email) throw fail(400, 'Please enter your Registration ID and email.');
    if (!file) throw fail(400, 'Please choose your PDF file.');
    if (file.buffer.subarray(0, 1024).indexOf('%PDF-') === -1) throw fail(400, 'This file is not a PDF. Please upload a PDF file.');

    const registration = await EntryModel.findRegistration(refId, email);
    if (!registration) throw fail(404, 'We could not find this Registration ID with this email. Please check both and try again.');
    if (!hasEntered(registration.form_data, entryType)) {
      throw fail(400, `This registration does not include ${entryType}. Please write to Info@icaih.in to add it.`);
    }
    if (await EntryModel.storedBytes() + file.buffer.length > MAX_STORED_BYTES) {
      throw fail(503, 'Upload is not available now. Please email your PDF to Info@icaih.in with your Registration ID.');
    }

    const token = crypto.randomBytes(32).toString('hex');
    const fileName = `${type.filePrefix}_${registration.ref_id}.pdf`;
    await EntryModel.save({
      refId: registration.ref_id,
      entryType,
      fileName,
      originalName: String(file.originalname || 'file.pdf').slice(-200),
      buffer: file.buffer,
      token
    });

    // The file is already saved, so a mail problem must not fail the upload.
    sendEntryEmails({
      refId: registration.ref_id,
      name: registration.name,
      email: registration.email,
      competition: `${entryType} ${type.label}`,
      fileName,
      sizeMb: (file.buffer.length / 1024 / 1024).toFixed(1),
      downloadUrl: `${PUBLIC_API_URL}/api/entries/file/${token}`
    }).catch(err => console.error('Entry email failed (file saved):', err.message));

    return { message: `Your ${type.label.toLowerCase()} has been uploaded.`, fileName };
  },

  async getFile(token) {
    if (!/^[a-f0-9]{64}$/.test(token)) return null;
    return EntryModel.findByToken(token);
  }
};

module.exports = EntryService;
