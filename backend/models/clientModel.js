const pool = require('../db');

const create = async ({ userId, partyName, partyEmail, phone, address, pan, gst }) => {
  const res = await pool.query(
    `INSERT INTO clients (user_id, party_name, party_email, phone, address, pan, gst)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [userId, partyName, partyEmail, phone, address, pan, gst]
  );
  return res.rows[0];
};

const findByUserId = async (userId) => {
  const res = await pool.query('SELECT * FROM clients WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
  return res.rows;
};

const findById = async (id) => {
  const res = await pool.query('SELECT * FROM clients WHERE id = $1', [id]);
  return res.rows[0];
};

const updateById = async (id, { partyName, partyEmail, phone, address, pan, gst }) => {
  const res = await pool.query(
    `UPDATE clients SET party_name = $1, party_email = $2, phone = $3, address = $4, pan = $5, gst = $6 WHERE id = $7 RETURNING *`,
    [partyName, partyEmail, phone, address, pan, gst, id]
  );
  return res.rows[0];
};

const deleteById = async (id) => {
  await pool.query('DELETE FROM clients WHERE id = $1', [id]);
};

module.exports = { create, findByUserId, findById, updateById, deleteById };
