import React from 'react';

// Default value for optional/missing fields
const defaultString = 'N/A';

const ProfessionalTheme = ({
  invoice,
  customColors = { primary: '#000000' }, // Default to black for professional look
  customFont = 'Times New Roman, serif'
}) => {
  const { primary } = customColors;
  const textColor = '#333333';
  const lightGray = '#f5f5f5';

  return (
    <div className="bg-white p-8 max-w-4xl mx-auto" style={{ fontFamily: customFont, color: textColor }}>

      {/* Header Section */}
      <div className="flex justify-between items-start mb-8">
        <div className="flex items-center">
          {invoice.logo && (
            <img
              src={invoice.logo}
              alt="Business Logo"
              className="w-16 h-16 object-contain mr-4"
            />
          )}
          <div>
            <h1 className="text-3xl font-bold" style={{ color: primary }}>INVOICE</h1>
            <p className="text-lg">#{invoice.invoiceNumber || defaultString}</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-semibold mb-2">{invoice.businessName}</h2>
          <p className="text-sm">{invoice.businessAddress || defaultString}</p>
          <p className="text-sm">{invoice.businessEmail || defaultString} | {invoice.businessPhone || defaultString}</p>
          <p className="text-sm">GST: {invoice.businessGST || defaultString} | PAN: {invoice.businessPAN || defaultString}</p>
        </div>
      </div>

      {/* Bill To and Dates */}
      <div className="flex justify-between mb-8">
        <div className="w-1/2">
          <h3 className="font-semibold text-lg mb-2" style={{ color: primary }}>Bill To</h3>
          <p className="font-medium">{invoice.partyName}</p>
          <p className="text-sm">{invoice.partyAddress || defaultString}</p>
          <p className="text-sm">{invoice.partyEmail || defaultString}</p>
          <p className="text-sm">{invoice.partyPhone || defaultString}</p>
          <p className="text-sm">GST: {invoice.partyGST || defaultString} | PAN: {invoice.partyPAN || defaultString}</p>
        </div>
        <div className="w-1/2 text-right">
          <p className="text-sm"><strong>Invoice Date:</strong> {invoice.invoiceDate || defaultString}</p>
          <p className="text-sm"><strong>Due Date:</strong> {invoice.dueDate || defaultString}</p>
        </div>
      </div>

      {/* Items Table */}
      <table className="w-full mb-8 border-collapse border border-gray-300">
        <thead style={{ backgroundColor: lightGray }}>
          <tr>
            <th className="p-3 text-left border border-gray-300" style={{ color: primary }}>Service Name</th>
            <th className="p-3 text-left border border-gray-300" style={{ color: primary }}>Duration</th>
            <th className="p-3 text-left border border-gray-300" style={{ color: primary }}>HSN/SAC</th>
            <th className="p-3 text-right border border-gray-300" style={{ color: primary }}>Price</th>
            <th className="p-3 text-right border border-gray-300" style={{ color: primary }}>GST</th>
            <th className="p-3 text-right border border-gray-300" style={{ color: primary }}>Discount</th>
            <th className="p-3 text-right border border-gray-300" style={{ color: primary }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => (
            <tr key={index}>
              <td className="p-3 border border-gray-300">{item.serviceType}</td>
              <td className="p-3 border border-gray-300">{item.duration}</td>
              <td className="p-3 border border-gray-300">{item.sac_code || 'N/A'}</td>
              <td className="p-3 text-right border border-gray-300">₹{item.basePrice}</td>
              <td className="p-3 text-right border border-gray-300">{item.gstRate}%</td>
              <td className="p-3 text-right border border-gray-300">{item.discountDisplay}</td>
              <td className="p-3 text-right font-semibold border border-gray-300">₹{item.finalPriceWithGst}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals and Notes */}
      <div className="flex justify-between">
        <div className="w-1/2 pr-4">
          <h3 className="font-semibold mb-2" style={{ color: primary }}>Notes</h3>
          <p className="text-sm mb-4">{invoice.terms || 'Payment due in 30 days. Thank you for your business.'}</p>
          {invoice.bankAccountNumber && (
            <div>
              <h4 className="font-semibold text-sm mb-2" style={{ color: primary }}>Bank Details</h4>
              <p className="text-sm"><strong>A/C Name:</strong> {invoice.accountHolderName || defaultString}</p>
              <p className="text-sm"><strong>A/C No.:</strong> {invoice.bankAccountNumber}</p>
              <p className="text-sm"><strong>IFSC:</strong> {invoice.bankIFSC}</p>
              <p className="text-sm"><strong>Bank:</strong> {invoice.bankName || defaultString}</p>
            </div>
          )}
          {/* <div className="mt-4">
            <h4 className="font-semibold text-sm mb-1" style={{ color: primary }}>Amount in Words</h4>
            <p className="italic">{invoice.amountInWords || 'Amount not calculated'}</p>
          </div> */}
        </div>
        <div className="w-1/2 pl-4 text-right">
          <div className="mb-2">
            <p className="text-sm"><strong>Subtotal:</strong> ₹{invoice.subtotal}</p>
            <p className="text-sm"><strong>Total GST:</strong> ₹{invoice.totalGST}</p>
            <p className="text-sm"><strong>Total Discount:</strong> -₹{invoice.totalDiscount}</p>
            <p className="text-lg font-bold" style={{ color: primary }}><strong>Total Amount:</strong> ₹{invoice.totalAmount}</p>
            {invoice.amountReceived > 0 && (
              <>
                <p className="text-sm"><strong>Amount Received:</strong> -₹{invoice.amountReceived}</p>
                <p className="text-sm"><strong>Payment Method:</strong> {invoice.paymentMethod || 'N/A'}</p>
              </>
            )}
            <p className="text-lg font-bold" style={{ color: primary }}><strong>Balance Due:</strong> ₹{invoice.balanceAmount}</p>
          </div>
        </div>
      </div>

      {/* Signature */}
      <div className="mt-12 text-center">
        {invoice.signature === 'empty' ? (
          <div className="inline-block border border-gray-300" style={{ width: '200px', height: '60px', backgroundColor: '#fafafa' }}></div>
        ) : invoice.signature ? (
          <img
            src={invoice.signature}
            alt="Signature"
            className="w-32 h-16 object-contain mx-auto"
          />
        ) : null}
        <div className="border-t border-gray-500 mx-auto w-1/2 mt-2"></div>
        <p className="font-semibold text-sm mt-1" style={{ color: primary }}>Authorized Signature</p>
      </div>

    </div>
  );
};

export default ProfessionalTheme;
