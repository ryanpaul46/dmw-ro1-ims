const pool = require('../config/db');

const getAll = async (req, res) => {
  try {
    const { search = '', page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const q = `%${search}%`;
    const result = await pool.query(
      `SELECT c.*, u.name AS created_by_name FROM clients c
       LEFT JOIN users u ON c.created_by = u.id
       WHERE c.first_name ILIKE $1 OR c.last_name ILIKE $1 OR c.reference_no ILIKE $1
       ORDER BY c.created_at DESC LIMIT $2 OFFSET $3`,
      [q, limit, offset]
    );
    const count = await pool.query(
      `SELECT COUNT(*) FROM clients WHERE first_name ILIKE $1 OR last_name ILIKE $1 OR reference_no ILIKE $1`,
      [q]
    );
    res.json({ data: result.rows, total: parseInt(count.rows[0].count) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, u.name AS created_by_name FROM clients c
       LEFT JOIN users u ON c.created_by = u.id WHERE c.id = $1`,
      [req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'Client not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  const {
    first_name, last_name, middle_name, birthdate, gender, civil_status,
    nationality, barangay, municipality, province, contact_no, email, passport_no,
    destination_country, employment_status, employer_name, notes
  } = req.body;
  try {
    const year = new Date().getFullYear();
    const countRes = await pool.query('SELECT COUNT(*) FROM clients WHERE EXTRACT(YEAR FROM created_at) = $1', [year]);
    const seq = String(parseInt(countRes.rows[0].count) + 1).padStart(4, '0');
    const reference_no = `DMW-RO1-${year}-${seq}`;
    const address = [barangay, municipality, province].filter(Boolean).join(', ');

    const result = await pool.query(
      `INSERT INTO clients (reference_no, first_name, last_name, middle_name, birthdate, gender,
        civil_status, nationality, barangay, municipality, province, address, contact_no, email, passport_no,
        destination_country, employment_status, employer_name, notes, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20) RETURNING *`,
      [reference_no, first_name, last_name, middle_name, birthdate, gender,
       civil_status, nationality, barangay, municipality, province, address, contact_no, email, passport_no,
       destination_country, employment_status, employer_name, notes, req.user.id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  const fields = ['first_name','last_name','middle_name','birthdate','gender','civil_status',
    'nationality','barangay','municipality','province','contact_no','email','passport_no',
    'destination_country','employment_status','employer_name','notes'];
  const values = fields.map(f => req.body[f]);
  const address = [req.body.barangay, req.body.municipality, req.body.province].filter(Boolean).join(', ');
  try {
    const result = await pool.query(
      `UPDATE clients SET ${fields.map((f, i) => `${f}=$${i + 1}`).join(',')}, address=$${fields.length + 1}, updated_at=NOW()
       WHERE id=$${fields.length + 2} RETURNING *`,
      [...values, address, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'Client not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    await pool.query('DELETE FROM clients WHERE id = $1', [req.params.id]);
    res.json({ message: 'Client deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, getOne, create, update, remove };
