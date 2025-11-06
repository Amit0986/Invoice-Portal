const itemModel = require('../models/itemModel');
const asyncHandler = require('express-async-handler');

/**
 * @desc Create a new item
 * @route POST /api/items
 * @access Private
 */
const createItem = asyncHandler(async (req, res) => {
    const {
        serviceName, duration, price, priceType, gstRate, basePrice, discount,
        priceAfterDiscount, gstAmount, finalPriceWithGst, discountAmount, sacCode, description
    } = req.body;

    const userId = req.user.id;

    if (
        !serviceName || serviceName.trim() === '' ||
        !duration || duration.trim() === '' ||
        !price || isNaN(parseFloat(price)) ||
        !basePrice || isNaN(parseFloat(basePrice))
    ) {
        res.status(400);
        throw new Error('Please provide valid values for serviceName, duration, price, and basePrice.');
    }

    // 🧠 Handle discount with or without "%"
    let cleanDiscount = discount;
    if (typeof discount === "string" && discount.includes("%")) {
        cleanDiscount = parseFloat(discount.replace("%", ""));
    }

    // Validate discount percentage does not exceed 999.99%
    if (parseFloat(cleanDiscount) > 999.99) {
        res.status(400);
        throw new Error('Discount percentage exceeds maximum allowed value (999.99%).');
    }

    const newItem = await itemModel.create({
        userId,
        serviceName,
        duration,
        price: parseFloat(price),
        priceType,
        gstRate: parseFloat(gstRate),
        basePrice: parseFloat(basePrice),
        discount: parseFloat(cleanDiscount),           // numeric only
        discountAmount: parseFloat(discountAmount),
        priceAfterDiscount: parseFloat(priceAfterDiscount),
        gstAmount: parseFloat(gstAmount),
        finalPriceWithGst: parseFloat(finalPriceWithGst),
        sacCode: sacCode || null,
        description: description || null
    });

    res.status(201).json({
        ...newItem,
        discount: `${newItem.discount}%` // ✅ send back formatted value
    });
});

/**
 * @desc Get all items for the authenticated user
 * @route GET /api/items
 * @access Private
 */
const getItems = asyncHandler(async (req, res) => {
    if (!req.user || !req.user.id) {
        res.status(401);
        throw new Error('Not authorized, missing user token.');
    }

    const userId = req.user.id;
    const items = await itemModel.findByUserId(userId);

    // Format discount for display (add "%")
    const formattedItems = items.map(item => ({
        ...item,
        discount: item.discount ? `${item.discount}%` : "0%"
    }));

    res.json(formattedItems);
});

/**
 * @desc Get a single item by ID
 * @route GET /api/items/:id
 * @access Private
 */
const getItemById = asyncHandler(async (req, res) => {
    if (!req.user || !req.user.id) {
        res.status(401);
        throw new Error('Not authorized, missing user token.');
    }
    
    const userId = req.user.id;
    const itemId = parseInt(req.params.id); 
    
    const item = await itemModel.findById(itemId);
    
    if (!item) {
        res.status(404);
        throw new Error('Item not found');
    }

    if (item.user_id !== userId) {
        res.status(403); 
        throw new Error('Not authorized to view this item.');
    }
    
    res.json({
        ...item,
        discount: item.discount ? `${item.discount}%` : "0%"
    });
});

/**
 * @desc Update an existing item
 * @route PUT /api/items/:id
 * @access Private
 */
const updateItem = asyncHandler(async (req, res) => {
    if (!req.user || !req.user.id) {
        res.status(401);
        throw new Error('Not authorized, missing user token.');
    }
    const userId = req.user.id;
    const itemId = parseInt(req.params.id); 
    
    const {
        serviceName, duration, price, priceType, gstRate, basePrice, discount,
        priceAfterDiscount, gstAmount, finalPriceWithGst, discountAmount, sacCode, description
    } = req.body;

    const item = await itemModel.findById(itemId);

    if (!item) {
        res.status(404);
        throw new Error('Item not found');
    }

    if (item.user_id !== userId) {
        res.status(403);
        throw new Error('Not authorized to update this item.');
    }

    // 🧠 Clean discount if contains "%"
    let cleanDiscount = discount;
    if (typeof discount === "string" && discount.includes("%")) {
        cleanDiscount = parseFloat(discount.replace("%", ""));
    }

    // Validate discount percentage does not exceed 999.99%
    if (parseFloat(cleanDiscount) > 999.99) {
        res.status(400);
        throw new Error('Discount percentage exceeds maximum allowed value (999.99%).');
    }

    const updatedItem = await itemModel.updateById(itemId, {
        serviceName,
        duration,
        price: parseFloat(price),
        priceType,
        gstRate: parseFloat(gstRate),
        basePrice: parseFloat(basePrice),
        discount: parseFloat(cleanDiscount),
        discountAmount: parseFloat(discountAmount),
        priceAfterDiscount: parseFloat(priceAfterDiscount),
        gstAmount: parseFloat(gstAmount),
        finalPriceWithGst: parseFloat(finalPriceWithGst),
        sacCode: sacCode || null,
        description: description || null
    });
    
    res.json({
        ...updatedItem,
        discount: `${updatedItem.discount}%`
    });
});

/**
 * @desc Delete an item
 * @route DELETE /api/items/:id
 * @access Private
 */
const deleteItem = asyncHandler(async (req, res) => {
    if (!req.user || !req.user.id) {
        res.status(401);
        throw new Error('Not authorized, missing user token.');
    }
    const userId = req.user.id;
    const itemId = parseInt(req.params.id); 
    
    const item = await itemModel.findById(itemId);
    
    if (!item) {
        res.status(404);
        throw new Error('Item not found');
    }
    
    if (item.user_id !== userId) {
        res.status(403); 
        throw new Error('Not authorized to delete this item.');
    }
    
    await itemModel.deleteById(itemId);
    res.json({ id: itemId, message: 'Item deleted successfully' });
});

module.exports = { createItem, getItems, getItemById, updateItem, deleteItem };
