const pool = require('../db');

const create = async ({
    userId,
    accountName,
    accountNumber,
    reEnterAccountNumber,
    ifscCode,
    bankBranchName
}) => {
  // Check if account number already exists for this user
  const existingAccount = await pool.query(
    'SELECT id FROM bank_accounts WHERE user_id = $1 AND account_number = $2',
    [userId, accountNumber]
  );

  if (existingAccount.rows.length > 0) {
    throw new Error('Bank account with this account number already exists.');
  }

  const res = await pool.query(
    `INSERT INTO bank_accounts (
        user_id,
        account_name,
        account_number,
        re_enter_account_number,
        ifsc_code,
        bank_branch_name
    )
    VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [
        userId,
        accountName,
        accountNumber,
        reEnterAccountNumber,
        ifscCode,
        bankBranchName
    ]
  );
  return res.rows[0];
};

const findByUserId = async (userId) => {
  const res = await pool.query(
    'SELECT * FROM bank_accounts WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return res.rows;
};

const findById = async (id) => {
  const res = await pool.query('SELECT * FROM bank_accounts WHERE id = $1', [id]);
  return res.rows[0];
};

const updateById = async (id, {
    accountName,
    accountNumber,
    reEnterAccountNumber,
    ifscCode,
    bankBranchName
}) => {
  const res = await pool.query(
    `UPDATE bank_accounts SET
        account_name = $1,
        account_number = $2,
        re_enter_account_number = $3,
        ifsc_code = $4,
        bank_branch_name = $5
    WHERE id = $6 RETURNING *`,
    [
        accountName,
        accountNumber,
        reEnterAccountNumber,
        ifscCode,
        bankBranchName,
        id
    ]
  );
  return res.rows[0];
};

const deleteById = async (id) => {
  const res = await pool.query('DELETE FROM bank_accounts WHERE id = $1 RETURNING *', [id]);
  return res.rows[0];
};

module.exports = { create, findByUserId, findById, updateById, deleteById };
