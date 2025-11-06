const pool = require('../db');

const create = async ({
    userId,
    invoiceNumber,
    invoiceDate,
    dueDate,
    paymentTerms,
    clientId,
    bankAccountId,
    invoiceItems,
    terms,
    amountReceived,
    balanceAmount,
    signature,
    totalAmount,
    subtotal,
    totalGst,
    totalDiscount,
    paymentMethod,
    amountInWords,
    selectedTheme,
    customColors,
    customFont
}) => {
  const res = await pool.query(
    `INSERT INTO invoices (
        user_id,
        invoice_number,
        invoice_date,
        due_date,
        payment_terms,
        client_id,
        bank_account_id,
        invoice_items,
        terms,
        amount_received,
        balance_amount,
        signature,
        total_amount,
        subtotal,
        total_gst,
        total_discount,
        payment_method,
        amount_in_words,
        selected_theme,
        custom_colors,
        custom_font
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21) RETURNING *`,
    [
        userId,
        invoiceNumber,
        invoiceDate,
        dueDate,
        paymentTerms,
        clientId,
        bankAccountId,
        JSON.stringify(invoiceItems),
        terms,
        amountReceived,
        balanceAmount,
        signature,
        totalAmount,
        subtotal,
        totalGst,
        totalDiscount,
        paymentMethod,
        amountInWords,
        selectedTheme,
        JSON.stringify(customColors),
        customFont
    ]
  );
  return res.rows[0];
};

const findByUserId = async (userId) => {
  const res = await pool.query(
    `SELECT i.*, c.party_name FROM invoices i
     LEFT JOIN clients c ON i.client_id = c.id
     WHERE i.user_id = $1 ORDER BY i.created_at DESC`,
    [userId]
  );
  return res.rows;
};

const findById = async (id) => {
  const res = await pool.query('SELECT * FROM invoices WHERE id = $1', [id]);
  return res.rows[0];
};

const updateAmountInWords = async (id, amountInWords) => {
  const res = await pool.query(
    'UPDATE invoices SET amount_in_words = $1 WHERE id = $2 RETURNING *',
    [amountInWords, id]
  );
  return res.rows[0];
};

const updateById = async (id, {
    invoiceNumber,
    invoiceDate,
    dueDate,
    paymentTerms,
    clientId,
    bankAccountId,
    invoiceItems,
    terms,
    amountReceived,
    balanceAmount,
    signature,
    totalAmount,
    subtotal,
    totalGst,
    totalDiscount,
    paymentMethod,
    amountInWords
}) => {
  const res = await pool.query(
    `UPDATE invoices SET
        invoice_number = $1,
        invoice_date = $2,
        due_date = $3,
        payment_terms = $4,
        client_id = $5,
        bank_account_id = $6,
        invoice_items = $7,
        terms = $8,
        amount_received = $9,
        balance_amount = $10,
        signature = $11,
        total_amount = $12,
        subtotal = $13,
        total_gst = $14,
        total_discount = $15,
        payment_method = $16,
        amount_in_words = $17
    WHERE id = $18 RETURNING *`,
    [
        invoiceNumber,
        invoiceDate,
        dueDate,
        paymentTerms,
        clientId,
        bankAccountId,
        JSON.stringify(invoiceItems),
        terms,
        amountReceived,
        balanceAmount,
        signature,
        totalAmount,
        subtotal,
        totalGst,
        totalDiscount,
        paymentMethod,
        amountInWords,
        id
    ]
  );
  return res.rows[0];
};

const deleteById = async (id) => {
  const res = await pool.query('DELETE FROM invoices WHERE id = $1 RETURNING *', [id]);
  return res.rows[0];
};

const findByInvoiceNumberAndUserId = async (invoiceNumber, userId) => {
  const res = await pool.query(
    'SELECT * FROM invoices WHERE invoice_number = $1 AND user_id = $2',
    [invoiceNumber, userId]
  );
  return res.rows[0];
};

const getNextInvoiceNumber = async (userId) => {
  const res = await pool.query(
    'SELECT MAX(CAST(invoice_number AS INTEGER)) AS max_number FROM invoices WHERE user_id = $1',
    [userId]
  );
  const maxNumber = res.rows[0].max_number;
  return maxNumber ? maxNumber + 1 : 1;
};

module.exports = { create, findByUserId, findById, updateById, deleteById, updateAmountInWords, findByInvoiceNumberAndUserId, getNextInvoiceNumber };
