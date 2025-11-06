import React from 'react';

// Default value for optional/missing fields
const defaultString = 'N/A';

const BillbookTheme = ({
  invoice,
  customColors = { primary: 'rgba(0, 123, 255, 1)' },
  customFont = 'Arial, sans-serif'
}) => {
  const { primary } = customColors;
  const text = '#333333';

  /**
   * Calculates a contrasting text color (black or white) for a given background color.
   * Supports both hex and rgba formats.
   */
  const getContrastColor = (color) => {
    let r, g, b;
    if (color.startsWith('#')) {
      r = parseInt(color.slice(1, 3), 16);
      g = parseInt(color.slice(3, 5), 16);
      b = parseInt(color.slice(5, 7), 16);
    } else if (color.startsWith('rgba(')) {
      const match = color.match(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*[\d.]+\)/);
      if (match) {
        r = parseInt(match[1]);
        g = parseInt(match[2]);
        b = parseInt(match[3]);
      } else {
        return '#ffffff';
      }
    } else {
      return '#ffffff';
    }
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.55 ? '#000000' : '#ffffff';
  };

  const headerTextColor = getContrastColor(primary);

  return (
    // Increased max-width slightly for better desktop presentation, applied main text color
    <div className="bg-white p-6 max-w-5xl mx-auto shadow-2xl border border-black-200" style={{ fontFamily: customFont, color: text }}>

      {/* --- Header Section (Logo & Title) --- */}
      <div className="flex justify-between items-start mb-8 pb-4 border-b border-gray-300">
        <div className="flex flex-col">
          <h1 className="text-4xl font-extrabold mb-1 uppercase" style={{ color: primary }}>
            {invoice.type || 'INVOICE'}
          </h1>

          <p className="font-bold text-lg" style={{ color: primary }}><strong>INV - #{invoice.invoiceNumber}</strong></p>
          
        </div>
        
        {/* Logo Section - Aligned to the right/top */}
        {invoice.logo && (
          <img
            src={invoice.logo}
            alt="Business Logo"
            className="w-20 h-20 object-contain"
          />
        )}
      </div>
      
      {/* --- Invoice Details (Moved to top right for prominence) --- */}
      <div className="grid grid-cols-3 gap-0 mb-6 border border-gray-400">
        <div className="p-3 text-center border-r border-gray-400">
          <p className="text-sm font-semibold uppercase text-gray-600">Invoice No:</p>
          <p className="font-bold text-lg" style={{ color: primary }}><strong> {invoice.invoiceNumber}</strong></p>
        </div>
        <div className="p-3 text-center border-r border-gray-400">
          <p className="text-sm font-semibold uppercase text-gray-600">Date:</p>
          <p className="font-medium">{invoice.invoiceDate}</p>
        </div>
        <div className="p-3 text-center">
          <p className="text-sm font-semibold uppercase text-gray-600">Due Date:</p>
          <p className="font-medium" style={{ color: invoice.balanceAmount > 0 ? 'red' : primary }}>{invoice.dueDate}</p>
        </div>
      </div>

      {/* --- From and Bill To in one row --- */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        {/* Seller (FROM) Details */}
        <div className="p-4 border-l-4 shadow-sm" style={{ borderLeftColor: primary, border: '1px solid #ddd' }}>
          <h2 className="text-sm font-bold uppercase mb-2" style={{ color: primary }}>FROM:</h2>
          <p className="font-semibold text-base mb-1">{invoice.businessName}</p>
          <p className="text-sm text-gray-600">{invoice.businessAddress || defaultString}</p>
          <div className="space-y-0.5 text-xs mt-2">
            <p><strong>GSTIN:</strong> {invoice.businessGST || defaultString}</p>
            <p><strong>PAN:</strong> {invoice.businessPAN || defaultString}</p>
            <p><strong>Email:</strong> {invoice.businessEmail || defaultString}</p>
            <p><strong>Phone:</strong> {invoice.businessPhone || defaultString}</p>
          </div>
        </div>

        {/* Buyer (BILL TO) Details */}
        <div className="p-4 border-l-4 shadow-sm" style={{ borderLeftColor: primary, border: '1px solid #ddd' }}>
          <h2 className="text-sm font-bold uppercase mb-2" style={{ color: primary }}>BILL TO:</h2>
          <p className="font-semibold text-base mb-1">{invoice.partyName}</p>
          <p className="text-sm text-gray-600">{invoice.partyAddress || defaultString}</p>
          <div className="space-y-0.5 text-xs mt-2">
            <p><strong>GSTIN:</strong> {invoice.partyGST || defaultString}</p>
            <p><strong>PAN:</strong> {invoice.partyPAN || defaultString}</p>
            <p><strong>Email:</strong> {invoice.partyEmail || defaultString}</p>
            <p><strong>Phone:</strong> {invoice.partyPhone || defaultString}</p>
          </div>
        </div>
      </div>

      {/* --- Items Table (Structure Preserved) --- */}
      <h2 className="text-lg font-bold mb-3" style={{ color: primary }}>Service/Product Details</h2>
      <table className="w-full mb-8 border-collapse border border-gray-400">
        <thead style={{ backgroundColor: `${primary}10` }}>
          {/* Header Row - Used Primary Color */}
          <tr>
            {/* Added text-right alignment for numerical data for professionalism */}
            <th className="border border-gray-400 p-2 text-left text-sm" style={{ color: primary }}>Service Name</th>
            <th className="border border-gray-400 p-2 text-left text-sm" style={{ color: primary }}>Duration</th>
            <th className="border border-gray-400 p-2 text-left text-sm" style={{ color: primary }}>HSN/SAC</th>
            <th className="border border-gray-400 p-2 text-right text-sm" style={{ color: primary }}>Price</th>
            <th className="border border-gray-400 p-2 text-right text-sm" style={{ color: primary }}>GST</th>
            <th className="border border-gray-400 p-2 text-right text-sm" style={{ color: primary }}>Discount</th>
            <th className="border border-gray-400 p-2 text-right text-sm" style={{ color: primary }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => (
            <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
              <td className="border border-gray-300 p-2 text-sm">{item.serviceType}</td>
              <td className="border border-gray-300 p-2 text-sm">{item.duration}</td>
              <td className="border border-gray-300 p-2 text-sm">{item.sac_code || 'N/A'}</td>
              <td className="border border-gray-300 p-2 text-sm text-right">₹{item.basePrice}</td>
              <td className="border border-gray-300 p-2 text-sm text-right">{item.gstRate}%</td>
              <td className="border border-gray-300 p-2 text-sm text-right">{item.discountDisplay}</td>
              <td className="border border-gray-300 p-2 font-bold text-sm text-right">₹{item.finalPriceWithGst}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          {/* Footer Rows - Improved readability and structure */}
          <tr>
            <td colSpan="6" className="border border-gray-300 p-2 text-right font-semibold text-sm bg-gray-100">Net Taxable Value (Base Price):</td>
            <td className="border border-gray-300 p-2 font-semibold text-sm text-right bg-gray-100">₹{invoice.subtotal}</td>
          </tr>
          <tr>
            <td colSpan="6" className="border border-gray-300 p-2 text-right font-semibold text-sm bg-gray-100 text-red-600">Total GST:</td>
            <td className="border border-gray-300 p-2 font-semibold text-sm text-right bg-gray-100 text-red-600">₹{invoice.totalGST}</td>
          </tr>
          <tr>
            <td colSpan="6" className="border border-gray-300 p-2 text-right font-semibold text-sm bg-gray-100 text-green-600">Total Discount:</td>
            <td className="border border-gray-300 p-2 font-semibold text-sm text-right bg-gray-100 text-green-600">₹{invoice.totalDiscount}</td>
          </tr>
          <tr className="bg-gray-200">
            <td colSpan="6" className="border border-gray-300 p-2 text-right font-extrabold text-lg" style={{ color: primary }}>GRAND TOTAL:</td>
            <td className="border border-gray-300 p-2 font-extrabold text-lg text-right" style={{ color: primary }}>₹{invoice.totalAmount}</td>
          </tr>
        </tfoot>
      </table>
      
      {/* --- Footer Details (Terms, Bank, Signature) - Organized into a 2/3 and 1/3 split --- */}
      <div className="grid grid-cols-3 gap-8 mb-6">
        
        {/* Left Column (2/3 width) - Amount in Words, Terms & Bank Details */}
        <div className="col-span-2">
            {/* Amount in Words */}
            {/* <div className="border border-gray-400 p-4 mb-4">
              <h3 className="font-bold uppercase text-sm mb-2" style={{ color: primary }}>Amount in Words</h3>
              <p className="font-serif italic text-base">{invoice.amountInWords || 'Amount not calculated'}</p>
            </div> */}

            {/* Terms & Conditions */}
            <div className="border border-gray-400 p-4 mb-4">
              <h3 className="font-bold uppercase text-sm mb-2" style={{ color: primary }}>Terms & Conditions</h3>
              <p className="text-xs text-gray-700 leading-relaxed">{invoice.terms || 'Payment due in 30 days. Late payments subject to interest charges. Thank you for your business.'}</p>
            </div>

            {/* Bank Details */}
            {invoice.bankAccountNumber && (
              <div className="border border-gray-400 p-4">
                <h3 className="font-bold uppercase text-sm mb-2" style={{ color: primary }}>Bank Details for Transfer</h3>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <p><strong>A/C No:</strong> {invoice.bankAccountNumber}</p>
                    <p><strong>IFSC:</strong> {invoice.bankIFSC}</p>
                  </div>
                  <div>
                    <p><strong>Bank & Branch:</strong> {invoice.bankName}</p>
                    <p><strong>A/C Holder:</strong> {invoice.accountHolderName}</p>
                  </div>
                </div>
              </div>
            )}
        </div>

        {/* Right Column (1/3 width) - Payment Summary & Signature */}
        <div className="col-span-1 flex flex-col justify-between">
            {/* Payment Summary */}
            <div className="border border-gray-400 p-4 mb-4">
                <h3 className="font-bold uppercase text-sm mb-2" style={{ color: primary }}>Payment Summary</h3>
                <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Amount Received:</span>
                      <span className="font-semibold text-green-700">₹{invoice.amountReceived || 0}</span>
                    </div>
                    {invoice.amountReceived > 0 && (
                        <div className="flex justify-between">
                          <span>Payment Method:</span>
                          <span className="font-semibold">{invoice.paymentMethod || 'N/A'}</span>
                        </div>
                    )}
                    <div className="flex justify-between font-bold text-md pt-1 border-t border-gray-300">
                      <span>BALANCE DUE:</span>
                      <span className="text-red-700">₹{invoice.balanceAmount}</span>
                    </div>
                </div>
            </div>

            {/* Signature Block */}
            <div className="text-center p-4  self-end w-full">
                <p className="text-sm font-semibold uppercase mb-1">Authorized Signatory</p>
          {invoice.signature === 'empty' ? (
            <div className="empty-signature-box" style={{ width: '170px', height: '90px', border: '1px solid #ccc', margin: '0 auto', backgroundColor: '#f9f9f9' }}></div>
          ) : invoice.signature ? (
                    <img
                        src={invoice.signature}
                        alt="Signature"
                        className="w-full h-16 object-contain border-b border-gray-400 mx-auto"
                        style={{ maxWidth: '100px' }}
                    />
                ) : null}
            </div>
        </div>
      </div>
      
      {/* Footer Note */}

    </div>
  );
};

export default BillbookTheme;




