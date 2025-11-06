const pool = require('../db'); 

const create = async ({
    userId,
    serviceName,
    duration,
    price,
    priceType,
    gstRate,
    basePrice,
    discount,           // numeric (e.g., 8)
    discountAmount,     // numeric
    priceAfterDiscount,
    gstAmount,
    finalPriceWithGst,
    sacCode,
    description
}) => {
  const res = await pool.query(
    `INSERT INTO items (
        user_id,
        service_name,
        duration,
        price,
        price_type,
        gst_rate,
        base_price,
        discount,
        discount_amount,
        price_after_discount,
        gst_amount,
        final_price_with_gst,
        sac_code,
        description
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING *`,
    [
        userId,
        serviceName,
        duration,
        price,
        priceType,
        gstRate,
        basePrice,
        discount,            // numeric value (e.g., 8)
        discountAmount,
        priceAfterDiscount,
        gstAmount,
        finalPriceWithGst,
        sacCode,
        description
    ]
  );
  return res.rows[0];
};

const findByUserId = async (userId) => {
  const res = await pool.query(
    'SELECT * FROM items WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return res.rows;
};

const findById = async (id) => {
  const res = await pool.query('SELECT * FROM items WHERE id = $1', [id]);
  return res.rows[0];
};

const updateById = async (id, {
    serviceName,
    duration,
    price,
    priceType,
    gstRate,
    basePrice,
    discount,
    discountAmount,
    priceAfterDiscount,
    gstAmount,
    finalPriceWithGst,
    sacCode,
    description
}) => {
  const res = await pool.query(
    `UPDATE items SET
        service_name = $1,
        duration = $2,
        price = $3,
        price_type = $4,
        gst_rate = $5,
        base_price = $6,
        discount = $7,
        discount_amount = $8,
        price_after_discount = $9,
        gst_amount = $10,
        final_price_with_gst = $11,
        sac_code = $12,
        description = $13
    WHERE id = $14 RETURNING *`,
    [
        serviceName,
        duration,
        price,
        priceType,
        gstRate,
        basePrice,
        discount,
        discountAmount,
        priceAfterDiscount,
        gstAmount,
        finalPriceWithGst,
        sacCode,
        description,
        id
    ]
  );
  return res.rows[0];
};

const deleteById = async (id) => {
  const res = await pool.query('DELETE FROM items WHERE id = $1 RETURNING *', [id]);
  return res.rows[0];
};

module.exports = { create, findByUserId, findById, updateById, deleteById };
