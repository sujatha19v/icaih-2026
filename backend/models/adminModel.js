const pool = require('../config/db');

const IST_NOW = 'DATE_ADD(UTC_TIMESTAMP(), INTERVAL 330 MINUTE)';
const COLUMNS = 'ref_id, name, email, phone, organization, fee_amount, payment_status, utr_number, pass_token, form_data';

const AdminModel = {
  async findByRef(refId) {
    const [rows] = await pool.query(`SELECT ${COLUMNS} FROM registrations WHERE ref_id = ? LIMIT 1`, [refId]);
    return rows[0] || null;
  },

  async findByToken(token) {
    const [rows] = await pool.query('SELECT ref_id FROM registrations WHERE pass_token = ? LIMIT 1', [token]);
    return rows[0] || null;
  },

  async search(text) {
    const like = `%${text.replace(/[\\%_]/g, '\\$&')}%`;
    const [rows] = await pool.query(
      `SELECT ref_id, name, organization, phone FROM registrations
       WHERE ref_id LIKE ? OR name LIKE ? OR email LIKE ? OR phone LIKE ? ORDER BY name LIMIT 15`,
      [like, like, like, like]
    );
    return rows;
  },

  // First scan of the day saves the entry time; later scans on the same day return that first time.
  async recordEntry(refId) {
    const [result] = await pool.query(
      `INSERT IGNORE INTO pass_entries (ref_id, entry_date, entered_at) VALUES (?, DATE(${IST_NOW}), ${IST_NOW})`, [refId]);
    const [rows] = await pool.query(
      `SELECT DATE_FORMAT(entered_at, '%h:%i %p') AS entered_time FROM pass_entries WHERE ref_id = ? AND entry_date = DATE(${IST_NOW})`, [refId]);
    return { first: result.affectedRows === 1, time: rows[0]?.entered_time || '' };
  },

  async counts() {
    const [rows] = await pool.query(
      `SELECT (SELECT COUNT(*) FROM registrations) AS registrations,
              (SELECT COUNT(*) FROM pass_entries WHERE entry_date = DATE(${IST_NOW})) AS entered_today`);
    return { registrations: Number(rows[0].registrations), enteredToday: Number(rows[0].entered_today) };
  },

  async exportRows() {
    const [registrations] = await pool.query(
      `SELECT ref_id, name, email, phone, organization, category, fee_amount, registration_fee, workshop_fee, payment_status, utr_number, form_data,
              DATE_FORMAT(created_at, '%d-%m-%Y %h:%i %p') AS created_text
       FROM registrations ORDER BY id`);
    const [entries] = await pool.query(
      `SELECT ref_id, DATE_FORMAT(entry_date, '%d %b %Y') AS day, DATE_FORMAT(entered_at, '%h:%i %p') AS time FROM pass_entries ORDER BY entry_date`);
    const [files] = await pool.query('SELECT ref_id, entry_type, file_name FROM competition_entries');
    return { registrations, entries, files };
  }
};

module.exports = AdminModel;
