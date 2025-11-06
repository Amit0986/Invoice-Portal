
const { Pool } = require('pg');
require('dotenv').config();

console.log("DB_PASSWORD type:", typeof process.env.DB_PASSWORD);

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: String(process.env.DB_PASSWORD),
  port: process.env.DB_PORT,
});

pool.on('connect', () => {
  console.log('Connected to PostgreSQL');
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Schema
const createTables = async () => {
  const createUserQuery = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      business_name VARCHAR(255) NOT NULL,
      business_email VARCHAR(255) UNIQUE NOT NULL,
      phone VARCHAR(15) UNIQUE NOT NULL,
      password TEXT,
      gst VARCHAR(15),
      pan VARCHAR(10),
      address TEXT,
      logo TEXT,
      website TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  const alterUserQuery = `
    ALTER TABLE users ADD COLUMN IF NOT EXISTS logo TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS invoice_settings JSONB;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS selected_theme VARCHAR(50) DEFAULT 'modern';
    -- 🎨 FIX: Add the missing 'custom_colors' column as JSONB
    ALTER TABLE users ADD COLUMN IF NOT EXISTS custom_colors JSONB DEFAULT '{"primary": "#007bff"}'; 
  `;
  const createOtpQuery = `
    CREATE TABLE IF NOT EXISTS otps (
      id SERIAL PRIMARY KEY,
      phone VARCHAR(15) UNIQUE NOT NULL,
      otp VARCHAR(6) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  const createClientsQuery = `
    CREATE TABLE IF NOT EXISTS clients (
      id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id),
      party_name TEXT NOT NULL,
      party_email TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT,
      pan TEXT NOT NULL,
      gst TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const alterClientsQuery = `
    ALTER TABLE clients ADD COLUMN IF NOT EXISTS address TEXT;
  `;

  const createItemsQuery = `
    CREATE TABLE IF NOT EXISTS items (
      id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id),
      service_name TEXT NOT NULL,
      duration TEXT NOT NULL,
      price NUMERIC(15, 2) NOT NULL,
      price_type VARCHAR(10) NOT NULL,
      gst_rate NUMERIC(5, 2) NOT NULL,
      base_price NUMERIC(15, 2) NOT NULL,
      discount TEXT,

      discount_amount NUMERIC(15, 2),
      price_after_discount NUMERIC(15, 2),
      gst_amount NUMERIC(15, 2),
      final_price_with_gst NUMERIC(15, 2),

      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  // CRITICAL: ALTER TABLE command to add missing columns to existing databases
  const alterItemsQuery = `
    ALTER TABLE items
    ALTER COLUMN price TYPE NUMERIC(15, 2),
    ALTER COLUMN base_price TYPE NUMERIC(15, 2),
    ALTER COLUMN discount_amount TYPE NUMERIC(15, 2),
    ALTER COLUMN price_after_discount TYPE NUMERIC(15, 2),
    ALTER COLUMN gst_amount TYPE NUMERIC(15, 2),
    ALTER COLUMN final_price_with_gst TYPE NUMERIC(15, 2);
    ALTER TABLE items
    ADD COLUMN IF NOT EXISTS base_price NUMERIC(15, 2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS discount TEXT,
    ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(15, 2),
    ADD COLUMN IF NOT EXISTS price_after_discount NUMERIC(15, 2),
    ADD COLUMN IF NOT EXISTS gst_amount NUMERIC(15, 2),
    ADD COLUMN IF NOT EXISTS final_price_with_gst NUMERIC(15, 2),
    ADD COLUMN IF NOT EXISTS service_name TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS duration TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS price_type VARCHAR(10) NOT NULL DEFAULT 'without',
    ADD COLUMN IF NOT EXISTS gst_rate NUMERIC(5, 2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS sac_code TEXT,
    ADD COLUMN IF NOT EXISTS description TEXT;
    ALTER TABLE items DROP COLUMN IF EXISTS service_type;
  `;

  const createBankAccountsQuery = `
    CREATE TABLE IF NOT EXISTS bank_accounts (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      account_name VARCHAR(255) NOT NULL,
      account_number VARCHAR(255) NOT NULL,
      re_enter_account_number VARCHAR(255) NOT NULL,
      ifsc_code VARCHAR(255) NOT NULL,
      bank_branch_name VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const createInvoicesQuery = `
    CREATE TABLE IF NOT EXISTS invoices (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      invoice_number VARCHAR(255) NOT NULL,
      invoice_date DATE NOT NULL,
      due_date DATE,
      payment_terms INTEGER DEFAULT 0,
      client_id INTEGER REFERENCES clients(id),
      bank_account_id INTEGER REFERENCES bank_accounts(id),
      invoice_items JSONB NOT NULL,
      terms TEXT,
      amount_received NUMERIC(10, 2) DEFAULT 0,
      balance_amount NUMERIC(10, 2) DEFAULT 0,
      signature TEXT,
      total_amount NUMERIC(10, 2) NOT NULL,
      subtotal NUMERIC(10, 2) NOT NULL,
      total_gst NUMERIC(10, 2) NOT NULL,
      total_discount NUMERIC(10, 2) NOT NULL,
      payment_method VARCHAR(50) DEFAULT 'cash',
      amount_in_words TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const alterInvoicesQuery = `
    ALTER TABLE invoices ADD COLUMN IF NOT EXISTS amount_in_words TEXT;
    ALTER TABLE invoices ADD COLUMN IF NOT EXISTS selected_theme TEXT DEFAULT 'simple-elegant-bw';
    ALTER TABLE invoices ADD COLUMN IF NOT EXISTS custom_colors JSONB;
    ALTER TABLE invoices ADD COLUMN IF NOT EXISTS custom_font TEXT DEFAULT 'Arial, sans-serif';
  `;


  try {
    await pool.query(createUserQuery);
    await pool.query(alterUserQuery);
    await pool.query(createOtpQuery);
    await pool.query(createClientsQuery);
    await pool.query(alterClientsQuery);
    await pool.query(createItemsQuery);
    await pool.query(alterItemsQuery); // <-- Run the ALTER query
    await pool.query(createBankAccountsQuery);
    await pool.query(createInvoicesQuery);
    await pool.query(alterInvoicesQuery); // Add amount_in_words column
    console.log('Tables created/updated successfully');
  } catch (err) {
    console.error('Error creating/updating tables', err);
  }
};

createTables();

module.exports = pool