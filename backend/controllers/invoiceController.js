const invoiceModel = require('../models/invoiceModel');
const clientModel = require('../models/clientModel');
const bankAccountModel = require('../models/bankAccountModel');
const userModel = require('../models/userModel');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');



const createInvoice = async (req, res) => {
  try {
    const {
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
    } = req.body;

    const userId = req.user.id; // From auth middleware

    // Validate totalAmount
    if (isNaN(totalAmount) || totalAmount === null || totalAmount === undefined || totalAmount < 0) {
      return res.status(400).json({ message: 'Invalid totalAmount provided' });
    }

    // Fetch current theme settings if not provided
    let themeSettings = { selectedTheme: 'simple-elegant-bw', customColors: { primary: 'rgba(0, 123, 255, 1)' }, customFont: 'Arial, sans-serif' };
    if (!selectedTheme || !customColors || !customFont) {
      themeSettings = await userModel.getThemeSettings(userId);
    }

    // Use amount in words as provided, default to empty string to avoid null
    const calculatedAmountInWords = amountInWords || '';

    const invoice = await invoiceModel.create({
      userId,
      invoiceNumber,
      invoiceDate,
      dueDate,
      paymentTerms,
      clientId,
      bankAccountId,
      invoiceItems,
      terms,
      amountReceived: amountReceived || 0,
      balanceAmount: balanceAmount || 0,
      signature,
      totalAmount,
      subtotal,
      totalGst,
      totalDiscount,
      paymentMethod: paymentMethod || 'cash',
      amountInWords: calculatedAmountInWords,
      selectedTheme: selectedTheme || themeSettings.selectedTheme,
      customColors: customColors || themeSettings.customColors,
      customFont: customFont || themeSettings.customFont
    });

    res.status(201).json({ message: 'Invoice created successfully', invoice });
  } catch (error) {
    console.error('Error creating invoice:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getInvoices = async (req, res) => {
  try {
    const userId = req.user.id;
    const invoices = await invoiceModel.findByUserId(userId);
    res.json({ invoices });
  } catch (error) {
    console.error('Error fetching invoices:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await invoiceModel.findById(id);

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    // Check if invoice belongs to user
    if (invoice.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Fetch related data
    const client = await clientModel.findById(invoice.client_id);
    const bankAccount = invoice.bank_account_id ? await bankAccountModel.findById(invoice.bank_account_id) : null;
    const user = await userModel.findById(invoice.user_id);

    res.json({ invoice, client, bankAccount, user });
  } catch (error) {
    console.error('Error fetching invoice:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const updateInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const {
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
    } = req.body;

    const invoice = await invoiceModel.findById(id);

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    // Check if invoice belongs to user
    if (invoice.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedInvoice = await invoiceModel.updateById(id, {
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
      amountInWords: amountInWords || ''
    });

    res.json({ message: 'Invoice updated successfully', invoice: updatedInvoice });
  } catch (error) {
    console.error('Error updating invoice:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const deleteInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await invoiceModel.findById(id);

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    // Check if invoice belongs to user
    if (invoice.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await invoiceModel.deleteById(id);
    res.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    console.error('Error deleting invoice:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getNextInvoiceNumber = async (req, res) => {
  try {
    const userId = req.user.id;
    const nextNumber = await invoiceModel.getNextInvoiceNumber(userId);
    res.json({ nextInvoiceNumber: nextNumber });
  } catch (error) {
    console.error('Error fetching next invoice number:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const downloadInvoicePDF = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await invoiceModel.findById(id);

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    // Check if invoice belongs to user
    if (invoice.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Fetch related data
    const client = await clientModel.findById(invoice.client_id);
    const bankAccount = invoice.bank_account_id ? await bankAccountModel.findById(invoice.bank_account_id) : null;
    const user = await userModel.findById(invoice.user_id);

    // Generate PDF
    const doc = new PDFDocument({ margin: 50 });

    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="invoice_${invoice.invoice_number}.pdf"`);

    // Pipe the PDF to the response
    doc.pipe(res);

    // Add content to PDF
    doc.fontSize(20).text('INVOICE', { align: 'center' });
    doc.moveDown();

    doc.fontSize(12).text(`Invoice Number: ${invoice.invoice_number}`);
    doc.text(`Date: ${new Date(invoice.invoice_date).toLocaleDateString()}`);
    doc.text(`Due Date: ${new Date(invoice.due_date).toLocaleDateString()}`);
    doc.moveDown();

    if (client) {
      doc.text(`Client: ${client.name}`);
      doc.text(`Address: ${client.address || 'N/A'}`);
    }
    doc.moveDown();

    // Invoice items table
    doc.fontSize(14).text('Items:', { underline: true });
    doc.moveDown();

    if (invoice.invoice_items && invoice.invoice_items.length > 0) {
      invoice.invoice_items.forEach((item, index) => {
        doc.fontSize(10).text(`${index + 1}. ${item.service_name || item.description}`);
        doc.text(`   Quantity: ${item.quantity || 1}, Price: ₹${item.price}, GST: ${item.gst_rate}%`);
        doc.text(`   Total: ₹${item.final_price_with_gst}`);
        doc.moveDown(0.5);
      });
    }

    doc.moveDown();
    doc.fontSize(12).text(`Subtotal: ₹${invoice.subtotal}`);
    doc.text(`Total GST: ₹${invoice.total_gst}`);
    doc.text(`Total Discount: ₹${invoice.total_discount}`);
    doc.text(`Total Amount: ₹${invoice.total_amount}`, { bold: true });

    // Finalize the PDF
    doc.end();

  } catch (error) {
    console.error('Error downloading invoice PDF:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};






module.exports = { createInvoice, getInvoices, getInvoiceById, updateInvoice, deleteInvoice, getNextInvoiceNumber, downloadInvoicePDF };




