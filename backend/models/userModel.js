const pool = require('../db');

const findByPhone = async (phone) => {
  const res = await pool.query('SELECT * FROM users WHERE phone = $1', [phone]);
  return res.rows[0];
};

const findByEmail = async (email) => {
  const res = await pool.query('SELECT * FROM users WHERE business_email = $1', [email]);
  return res.rows[0];
};

const findById = async (id) => {
  const res = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return res.rows[0];
};

const create = async ({ businessName, businessEmail, phone, password, gst, pan, address, logo }) => {
  const res = await pool.query(
    `INSERT INTO users (business_name, business_email, phone, password, gst, pan, address, logo)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [businessName, businessEmail, phone, password, gst, pan, address, logo]
  );
  return res.rows[0];
};

const updateInvoiceSettings = async (userId, settings) => {
  const res = await pool.query(
    `UPDATE users SET invoice_settings = $1 WHERE id = $2 RETURNING *`,
    [JSON.stringify(settings), userId]
  );
  return res.rows[0];
};

const getInvoiceSettings = async (userId) => {
  const res = await pool.query('SELECT invoice_settings FROM users WHERE id = $1', [userId]);
  return res.rows[0]?.invoice_settings || {};
};

const updateSelectedTheme = async (userId, themeId) => {
  const res = await pool.query(
    `UPDATE users SET selected_theme = $1 WHERE id = $2 RETURNING *`,
    [themeId, userId]
  );
  return res.rows[0];
};

const getSelectedTheme = async (userId) => {
  const res = await pool.query('SELECT selected_theme FROM users WHERE id = $1', [userId]);
  return res.rows[0]?.selected_theme || 'modern';
};

const updateCustomColors = async (userId, customColors) => {
  const res = await pool.query(
    `UPDATE users SET custom_colors = $1 WHERE id = $2 RETURNING *`,
    [JSON.stringify(customColors), userId]
  );
  return res.rows[0];
};

const getCustomColors = async (userId) => {
  const res = await pool.query('SELECT custom_colors FROM users WHERE id = $1', [userId]);
  return res.rows[0]?.custom_colors || { primary: '#007bff', accent: '#28a745', text: '#333333' };
};

const updateThemeSettings = async (userId, themeSettings) => {
  const res = await pool.query(
    `UPDATE users SET theme_settings = $1 WHERE id = $2 RETURNING *`,
    [JSON.stringify(themeSettings), userId]
  );
  return res.rows[0];
};

const getThemeSettings = async (userId) => {
  const res = await pool.query('SELECT theme_settings FROM users WHERE id = $1', [userId]);
  return res.rows[0]?.theme_settings || { selectedTheme: 'simple-elegant-bw', customColors: { primary: '#000000ff', accent: '#28a745', text: '#333333' }, customFont: 'Arial, sans-serif' };
};

module.exports = { findByPhone, findByEmail, findById, create, updateInvoiceSettings, getInvoiceSettings, updateSelectedTheme, getSelectedTheme, updateCustomColors, getCustomColors, updateThemeSettings, getThemeSettings };
