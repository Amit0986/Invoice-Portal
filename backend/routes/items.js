//routes for items

const express = require('express');

const router = express.Router();
const itemController = require('../controllers/itemController');
const authenticateToken = require('../middleware/authenticateToken');


// Item routes

router.post('/', authenticateToken, itemController.createItem);
router.get('/', authenticateToken, itemController.getItems);
router.get('/:id', authenticateToken, itemController.getItemById);
router.put('/:id', authenticateToken, itemController.updateItem);
router.delete('/:id', authenticateToken, itemController.deleteItem);

module.exports = router;



