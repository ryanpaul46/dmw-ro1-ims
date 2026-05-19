const pool = require('../config/db');

const getAll = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT t.*, c.first_name, c.last_name, c.reference_no,
              u.name AS processed_by_name
       FROM transactions t
       JOIN clients c ON t.client_id = c.id
       LEFT JOIN users u ON t.processed_by = u.id
       ORDER BY t.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getByClient = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT t.*, u.name AS processed_by_name FROM transactions t
       LEFT JOIN users u ON t.processed_by = u.id
       WHERE t.client_id = $1 ORDER BY t.created_at DESC`,
      [req.params.clientId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  const { client_id, service_type, remarks } = req.body;
  if (!client_id || !service_type) return res.status(400).json({ message: 'client_id and service_type are required' });
  try {
    const result = await pool.query(
      `INSERT INTO transactions (client_id, service_type, remarks, processed_by)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [client_id, service_type, remarks || null, req.user.id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateStatus = async (req, res) => {
  const { status, remarks } = req.body;
  const validStatuses = ['pending', 'processing', 'completed', 'cancelled'];
  if (!validStatuses.includes(status)) return res.status(400).json({ message: 'Invalid status' });
  try {
    const result = await pool.query(
      `UPDATE transactions SET status=$1, remarks=COALESCE($2, remarks), updated_at=NOW()
       WHERE id=$3 RETURNING *`,
      [status, remarks ?? null, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'Transaction not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getStats = async (req, res) => {
  try {
    const [clients, transactions, pending, completed, recent, genderStats, provinceStats] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM clients'),
      pool.query('SELECT COUNT(*) FROM transactions'),
      pool.query("SELECT COUNT(*) FROM transactions WHERE status='pending'"),
      pool.query("SELECT COUNT(*) FROM transactions WHERE status='completed'"),
      pool.query(
        `SELECT c.first_name, c.last_name, c.reference_no, t.service_type, t.status, t.created_at
         FROM transactions t JOIN clients c ON t.client_id = c.id
         ORDER BY t.created_at DESC LIMIT 5`
      ),
      pool.query(
        `SELECT gender, COUNT(*) as count FROM clients
         WHERE gender IS NOT NULL AND gender != ''
         GROUP BY gender ORDER BY count DESC`
      ),
      pool.query(
        `SELECT province, COUNT(*) as count FROM clients
         WHERE employment_status ILIKE '%OFW%'
           AND province IS NOT NULL AND province != ''
         GROUP BY province ORDER BY count DESC`
      ),
    ]);

    res.json({
      totalClients: parseInt(clients.rows[0].count),
      totalTransactions: parseInt(transactions.rows[0].count),
      pendingTransactions: parseInt(pending.rows[0].count),
      completedTransactions: parseInt(completed.rows[0].count),
      recentTransactions: recent.rows,
      genderStats: genderStats.rows,
      provinceStats: provinceStats.rows,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, getByClient, create, updateStatus, getStats };
