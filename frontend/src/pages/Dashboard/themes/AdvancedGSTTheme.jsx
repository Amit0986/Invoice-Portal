import React from 'react';

// Default value for optional/missing fields
const defaultString = 'N/A';

const AdvancedGSTTheme = ({
  invoice,
  customColors = { primary: 'rgba(0, 123, 255, 1)' },
  customFont = 'Arial, sans-serif'
}) => {
  const { primary } = customColors;
  const text = '#333333';

  /**
   * Calculates a contrasting text color (black or white) for a given background color.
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

  // --- Utility to Safely Render Rupee Amounts ---
  const formatCurrency = (amount) => {
    return `₹${Number(amount || 0).toFixed(2)}`;
  };
  
  // NOTE: Using Total GST from your object as a line item for the totals block
  const gstBreakupPlaceholder = [
    { name: 'Total GST (CGST+SGST)', amount: invoice.totalGST }
  ];

  return (
    // Max width and base styles (Image layout style)
    <div className="bg-white p-6 max-w-4xl mx-auto shadow-xl border border-gray-400" data-theme="advanced-gst" style={{ fontFamily: customFont, color: text }}>

      {/* --- Business Header (Name, Mobile, Logo) --- */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-3xl font-extrabold uppercase" style={{ color: primary }}>
            {invoice.businessName || 'INVOICE FROM'}
          </h1>
          <p className="text-sm">Mobile: {invoice.businessPhone || defaultString}</p>
        </div>
        {invoice.logo && (
          <img src={invoice.logo} alt="Business Logo" className="w-16 h-16 object-contain" />
        )}
      </div>

      {/* --- Invoice Detail Strip (Invoice No, Date, Due Date) - Mimicking the image's dark bar structure --- */}
      <div className="flex p-2 mb-6 border-t-8 border-black-500"  style={{ backgroundColor: `${primary}10` }}>
        <div className="w-1/3 pr-2 border-r border-gray-300">
          <p className="text-xs uppercase font-light" style={{ color: primary }}>Invoice No:</p>
          <p className="font-bold" style={{ color: primary }}><strong>{invoice.invoiceNumber || defaultString}</strong></p>
        </div>
        <div className="w-1/3 px-2 border-r border-gray-300">
          <p className="text-xs uppercase font-light" style={{ color: primary }}>Invoice Date:</p>
          <p className="font-bold" style={{ color: primary }}>{invoice.invoiceDate || defaultString}</p>
        </div>
        <div className="w-1/3 pl-2">
          <p className="text-xs uppercase font-light" style={{ color: primary }}>Due Date:</p>
          <p className="font-bold" style={{ color: primary }}>{invoice.dueDate || defaultString}</p>
        </div>
      </div>

      {/* --- BILL TO and SHIP TO (Image layout style) --- */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        {/* BILL TO */}
        <div>
          <h2 className="text-xs font-bold uppercase mb-1 p-1" style={{ borderBottom: `2px solid ${primary}` }}>BILL TO</h2>
          <p className="font-bold text-base">{invoice.partyName || defaultString}</p>
          <p className="text-sm text-gray-700">{invoice.partyAddress || defaultString}</p>
          <div className="space-y-0.5 text-xs mt-2">
            <p>Mobile: {invoice.partyPhone || defaultString}</p>
            <p>GSTIN: {invoice.partyGST || defaultString}</p>
          </div>
        </div>

        {/* SHIP TO - Using same party details for the layout symmetry */}
        <div>
          <h2 className="text-xs font-bold uppercase mb-1 p-1" style={{ borderBottom: `2px solid ${primary}` }}>SHIP TO</h2>
          <p className="font-bold text-base">{invoice.partyName || defaultString}</p> 
          <p className="text-sm text-gray-700">{invoice.partyAddress || defaultString}</p>
        </div>
      </div>
      
      {/* --- Items Table (USING YOUR EXISTING HEADERS) --- */}
      <table className="w-full mb-8 border-collapse ">
        <thead style={{ backgroundColor: `${primary}10` }}>
          <tr className=" font-bold" style={{borderTop:'3px solid black',borderBottom:'3px solid black'}}>
            {/* MATCHING YOUR EXISTING HEADERS EXACTLY */}
            <th className="p-2 text-left text-sm w-[25%]" style={{ color: primary }}>Service Name</th>
            <th className="p-2 text-left text-sm w-[15%]" style={{ color: primary }}>Duration</th>
            <th className="p-2 text-left text-sm w-[15%]" style={{ color: primary }}>HSN/SAC</th>
            <th className="p-2 text-right text-sm w-[15%]" style={{ color: primary }}>Price</th>
            <th className="p-2 text-right text-sm w-[10%]" style={{ color: primary }}>GST</th>
            <th className="p-2 text-right text-sm w-[10%]" style={{ color: primary }}>Discount</th>
            <th className="p-2 text-right text-sm w-[10%]" style={{ color: primary }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => (
            <tr key={index} className="border-b border-gray-300">
              <td className="p-2 text-left text-sm">
                <p className="font-semibold">{item.serviceType}</p>
              </td>
              <td className="p-2 text-left text-sm">{item.duration || defaultString}</td>
              <td className="p-2 text-left text-sm">{item.sac_code || 'N/A'}</td>
              <td className="p-2 text-right text-sm">{formatCurrency(item.basePrice)}</td>
              <td className="p-2 text-right text-sm text-red-600">
                {item.gstRate}%
              </td>
              <td className="p-2 text-right text-sm text-green-600">
                {item.discountDisplay}
              </td>
              <td className="p-2 font-bold text-sm text-right">{formatCurrency(item.finalPriceWithGst)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {/* --- Footer Details (Bank, Terms, Totals, Signature) - Image Layout Style --- */}
      <div className="grid grid-cols-5 gap-6">
        
        {/* Left Columns (3/5 width for Bank, Terms, Notes) */}
        <div className="col-span-3 space-y-4">
            
            {/* BANK DETAILS & NOTES Block */}
            <div className=" p-3">
                <h3 className="font-bold uppercase text-sm mb-2" style={{ color: primary }}>BANK DETAILS</h3>
                <div className="grid grid-cols-2 gap-4 text-xs mb-3">
                    <div>
                        <p><strong>Name:</strong> {invoice.accountHolderName || defaultString}</p>
                        <p><strong>IFSC Code:</strong> {invoice.bankIFSC || defaultString}</p>
                        <p><strong>Account No:</strong> {invoice.bankAccountNumber || defaultString}</p>
                        <p><strong>Bank:</strong> {invoice.bankName || defaultString}</p>
                    </div>
                </div>

                {/* NOTES - Using the Notes field from your original code */}
                <h3 className="font-bold uppercase text-sm mb-1" style={{ color: primary }}>NOTES</h3>
                <p className="text-xs text-gray-700 italic border-t pt-1 border-gray-300">{invoice.notes || 'No notes provided.'}</p>
            </div>

            {/* TERMS AND CONDITIONS Block - Placed below bank details */}
            <div className="p-2">
                <h3 className="font-bold uppercase text-xs mb-1" style={{ color: primary }}>TERMS AND CONDITIONS</h3>
                <p className="text-xs text-gray-700 leading-tight">
                  {/* Using the terms field from your original code */}
                  {invoice.terms || 'Payment due in 30 days. Late payments subject to interest charges. Thank you for your business.'}
                </p>
            </div>
        </div>

        {/* Right Columns (2/5 width for Totals and Signature) */}
        <div className="col-span-2 flex flex-col justify-end">
          
          {/* Financial Totals / Tax Breakup Block */}
          <div className=" p-3 mb-1">
              <h3 className="font-bold uppercase text-sm mb-2" style={{ color: primary }}>Total Summary</h3>

              {/* Taxable Amount (Subtotal) */}
              <div className="flex justify-between text-sm mb-1">
                  <span>Taxable Amount</span>
                  <span className="font-medium">{formatCurrency(invoice.subtotal)}</span>
              </div>

              {/* GST Breakup - Using Total GST from your object as a line item */}
              {gstBreakupPlaceholder.map((tax, index) => (
                  <div key={index} className="flex justify-between text-sm">
                      <span>{tax.name}</span>
                      <span className="font-medium">{formatCurrency(tax.amount)}</span>
                  </div>
              ))}
              
              {/* Total Discount */}
              <div className="flex justify-between text-sm text-green-700">
                  <span>Total Discount</span>
                  <span className="font-medium">- {formatCurrency(invoice.totalDiscount)}</span>
              </div>
              
              {/* Grand Total */}
              <div className="flex justify-between font-extrabold text-lg pt-2 border-t border-gray-400 mt-2">
                  <span style={{ color: primary }}>TOTAL:</span>
                  <span style={{ color: primary }}>{formatCurrency(invoice.totalAmount)}</span>
              </div>
          </div>

          {/* Payment Summary and Amount in Words Block */}
          <div className="p-3 mb-4 ">
              {/* Payment Summary */}
              <div className="flex justify-between text-sm">
                  <span>Received Amount</span>
                  <span className="font-medium text-green-700">{formatCurrency(invoice.amountReceived || 0)}</span>
              </div>
              {invoice.amountReceived > 0 && (
                  <div className="flex justify-between text-sm">
                      <span>Payment Method</span>
                      <span className="font-medium">{invoice.paymentMethod || 'N/A'}</span>
                  </div>
              )}
              <div className="flex justify-between font-bold text-lg pt-1 border-t border-gray-300 mt-1">
                  <span>Balance Due:</span>
                  <span className="text-red-700">{formatCurrency(invoice.balanceAmount)}</span>
              </div>
              
              {/* Amount in Words */}
              {/* <div className="text-xs mt-3">
                  <p className="font-semibold">Total Amount (in words)</p>
                  <p className="font-serif italic">{invoice.amountInWords || 'Amount not calculated'}</p>
              </div> */}
          </div>

          {/* Signature Block */}
          <div className="text-center p-2  self-end w-full mt-auto">
          {invoice.signature === 'empty' ? (
            <div className="empty-signature-box" style={{ width: '200px', height: '90px', border: '1px solid #2c2727ff', margin: '0 auto', backgroundColor: '#f9f9f9' }}></div>
          ) : invoice.signature ? (
                  <img
                      src={invoice.signature}
                      alt="Signature"
                      className="w-full h-16 object-contain border-b border-gray-400 mx-auto"
                      style={{ maxWidth: '100px' }}
                  />
              ) : null}
              <p className="text-sm font-semibold uppercase mt-2">AUTHORIZED SIGNATORY</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvancedGSTTheme;