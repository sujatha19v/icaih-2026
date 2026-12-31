const pool = require('../config/db');

// Essay and poster PDFs. The file is kept in the database because the server's own disk is temporary.
const EntryModel = {
  async findRegistration(refId, email) {
    const [rows] = await pool.query(
      'SELECT ref_id, name, email, form_data FROM registrations WHERE ref_id = ? AND LOWER(TRIM(email)) = ? LIMIT 1',
      [refId, email]
    );
    return rows[0] || null;
  },

  async storedBytes() {
    const [rows] = await pool.query('SELECT COALESCE(SUM(file_size), 0) AS total FROM competition_entries');
    return Number(rows[0]?.total || 0);
  },

  // One file for each registration and competition: a new upload replaces the old one.
  async save({ refId, entryType, fileName, originalName, buffer, token }) {
    await pool.execute(
      `INSERT INTO competition_entries (ref_id, entry_type, file_name, original_name, file_size, file_data, download_token, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 330 MINUTE))
       ON DUPLICATE KEY UPDATE file_name = VALUES(file_name), original_name = VALUES(original_name), file_size = VALUES(file_size),
         file_data = VALUES(file_data), download_token = VALUES(download_token), created_at = VALUES(created_at)`,
      [refId, entryType, fileName, originalName, buffer.length, buffer, token]
    );
  },

  async findByToken(token) {
    const [rows] = await pool.query('SELECT file_name, file_data FROM competition_entries WHERE download_token = ? LIMIT 1', [token]);
    return rows[0] || null;
  }
};

module.exports = EntryModel;
