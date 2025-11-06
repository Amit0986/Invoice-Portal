const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');
const authenticateToken = require('../middleware/authenticateToken');

// All invoice routes require authentication
router.use(authenticateToken);

router.post('/', invoiceController.createInvoice);
router.get('/', invoiceController.getInvoices);
router.get('/next-number', invoiceController.getNextInvoiceNumber);
router.get('/:id', invoiceController.getInvoiceById);
router.get('/:id/download', invoiceController.downloadInvoicePDF);
router.put('/:id', invoiceController.updateInvoice);
router.delete('/:id', invoiceController.deleteInvoice);


module.exports = router;
