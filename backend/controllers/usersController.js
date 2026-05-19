const pool = require('../config/db');
const bcrypt = require('bcryptjs');

const getAll = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, username, role, is_active, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const create = async (req, res) => {
  const { name, username, password, role } = req.body;
  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (name, username, password, role) VALUES ($1,$2,$3,$4) RETURNING id, name, username, role, is_active, created_at',
      [name, username, hash, role]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ message: 'Username already exists' });
    res.status(500).json({ message: err.message });
  }
};

const update = async (req, res) => {
  const { name, role, is_active, password } = req.body;
  try {
    let query, params;
    if (password) {
      const hash = await bcrypt.hash(password, 10);
      query = 'UPDATE users SET name=$1, role=$2, is_active=$3, password=$4 WHERE id=$5 RETURNING id, name, username, role, is_active';
      params = [name, role, is_active, hash, req.params.id];
    } else {
      query = 'UPDATE users SET name=$1, role=$2, is_active=$3 WHERE id=$4 RETURNING id, name, username, role, is_active';
      params = [name, role, is_active, req.params.id];
    }
    const result = await pool.query(query, params);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAll, create, update, remove };
