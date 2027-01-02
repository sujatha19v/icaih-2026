const ExcelJS = require('exceljs');
const AdminModel = require('../models/adminModel');
const PassService = require('./passService');

const fail = (status, message) => Object.assign(new Error(message), { status });

function answersOf(formData) {
  let answers = formData;
  if (typeof answers === 'string') {
    try { answers = JSON.parse(answers); } catch (_) { return []; }
  }
  return Array.isArray(answers) ? answers.filter(item => item && item.label) : [];
}

function answer(answers, label) {
  const value = String(answers.find(item => item.label === label)?.value || '').trim();
  return value === '-' ? '' : value;
}

function passDetails(row) {
  const answers = answersOf(row.form_data);
  const attending = answer(answers, 'Will you attend the conference?');
  return {
    refId: row.ref_id,
    name: row.name,
    organization: row.organization,
    category: answer(answers, 'Participant Category'),
    attending: attending ? attending.startsWith('Yes') : null,
    workshops: [answer(answers, 'Workshops'), answer(answers, 'CCARE ECG & ABG Workshop')].filter(Boolean).join(' | '),
    workshopCategory: answer(answers, 'Workshop – Fee category'),
    ccarePayment: answer(answers, 'CCARE workshop – Fee category')
      ? [
        answer(answers, 'CCARE workshop – Fee') || answer(answers, 'CCARE workshop – Fee (paid to ZHAGARAM)'),
        answer(answers, 'CCARE workshop – Fee category'),
        // Only the first registrations of this workshop had a UTR number of their own.
        answer(answers, 'CCARE workshop – UTR number') && `UTR ${answer(answers, 'CCARE workshop – UTR number')}`
      ].filter(Boolean).join(' – ')
      : '',
    competitions: [
      answer(answers, 'MEDUSYNAPSE 2027 – Mother Tongue Competitions'),
      answer(answers, 'ICAIH 2027 – AI in Healthcare Competitions'),
      answer(answers, 'Research paper presentation')
    ].filter(Boolean).join(' | '),
    feeAmount: Number(row.fee_amount || 0),
    utrNumber: row.utr_number || '',
    paymentStatus: row.payment_status || ''
  };
}

const AdminService = {
  counts: () => AdminModel.counts(),

  async search(text) {
    const query = String(text || '').trim();
    if (query.length < 3) throw fail(400, 'Please type at least 3 letters or numbers.');
    return AdminModel.search(query.slice(0, 100));
  },

  // `code` comes from the QR pass; `refId` is used when staff pick a person from the search list.
  async enter({ code, refId }) {
    let row;
    if (code) {
      const pass = PassService.parse(code);
      if (!pass) throw fail(400, 'This is not an ICAIH 2027 pass.');
      row = await AdminModel.findByRef(pass.refId);
      if (!row || row.pass_token !== pass.token) throw fail(404, 'This pass is not valid.');
    } else {
      row = await AdminModel.findByRef(String(refId || '').trim().toUpperCase());
      if (!row) throw fail(404, 'Registration not found.');
    }
    const entry = await AdminModel.recordEntry(row.ref_id);
    return { person: passDetails(row), firstToday: entry.first, enteredAt: entry.time };
  },

  async excel() {
    const { registrations, entries, files } = await AdminModel.exportRows();
    const parsed = registrations.map(row => ({ row, answers: answersOf(row.form_data) }));
    const days = [...new Set(entries.map(item => item.day))];
    const base = [
      ['Registration ID', r => r.ref_id, 18], ['Registered on', r => r.created_text, 21], ['Name', r => r.name, 26],
      ['Email', r => r.email, 30], ['Phone', r => String(r.phone || ''), 15], ['Organization', r => r.organization, 32],
      ['Total fee (₹)', r => Number(r.fee_amount || 0), 13], ['Conference + paper fee (₹)', r => Number(r.registration_fee || 0), 17],
      ['Workshop fee (₹)', r => Number(r.workshop_fee || 0), 13], ['UTR number', r => String(r.utr_number || ''), 17],
      ['Payment status', r => r.payment_status || '', 19]
    ];
    const skip = new Set(['Full Name', 'Email Address', 'Mobile / WhatsApp Number']);
    const labels = [...new Set(parsed.flatMap(item => item.answers.map(a => a.label)))].filter(label => !skip.has(label));

    const book = new ExcelJS.Workbook();
    const sheet = book.addWorksheet('Registrations', { views: [{ state: 'frozen', xSplit: 1, ySplit: 1 }] });
    const headers = [...base.map(b => b[0]), 'Essay file', 'Poster file', ...days.map(day => `Entered ${day}`), ...labels];
    sheet.addRow(headers);
    const fileOf = (refId, type) => files.find(f => f.ref_id === refId && f.entry_type === type)?.file_name || '';
    parsed.forEach(({ row, answers }) => sheet.addRow([
      ...base.map(b => b[1](row)), fileOf(row.ref_id, 'M01'), fileOf(row.ref_id, 'M05'),
      ...days.map(day => entries.find(e => e.ref_id === row.ref_id && e.day === day)?.time || ''),
      ...labels.map(label => answer(answers, label))
    ]));
    headers.forEach((_, i) => { sheet.getColumn(i + 1).width = base[i] ? base[i][2] : 26; });
    const head = sheet.getRow(1);
    head.height = 34;
    head.eachCell(cell => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0D4745' } };
      cell.alignment = { vertical: 'middle', wrapText: true };
    });
    sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: headers.length } };
    return Buffer.from(await book.xlsx.writeBuffer());
  }
};

module.exports = AdminService;
