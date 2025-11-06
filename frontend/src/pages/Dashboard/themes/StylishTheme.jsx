import React from 'react';

// Default value for optional/missing fields
const defaultString = 'N/A';

const StylishTheme = ({
  invoice,
  customColors = { primary: 'rgba(0, 123, 255, 1)' },
  customFont = 'Arial, sans-serif'
}) => {

  // Function to determine text color based on background luminance for contrast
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
        return '#000000';
      }
    } else {
      return '#000000';
    }
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
  };

  const { primary } = customColors;
  const text = '#333333';
  const headerTextColor = getContrastColor(primary);
  
  // Helper component for simple detail rows
  const DetailRow = ({ label, value }) => (
    <div className="flex justify-between w-64 text-sm p-1 border-b border-dotted border-gray-300">
      <span className="font-semibold text-gray-600">{label}:</span>
      <span className="font-medium">{value}</span>
    </div>
  );

  // Helper component for totals rows
  const TotalsRow = ({ label, value, accent = false, accentColor, totalBarColor, isGrandTotal = false, isPayment = false, color }) => {
    let style = {};
    let className = `flex justify-between px-3 py-1.5 text-sm`;

    if (accent) {
      style = { backgroundColor: accentColor, color: totalBarColor };
      className += ' font-bold text-lg';
    } else if (isGrandTotal) {
      style = { color: color, borderTop: '2px solid #ddd' };
      className += ' font-extrabold text-base pt-3';
    } else if (isPayment) {
      style = { borderBottom: '2px solid #ddd' };
      className += ' font-semibold text-base pb-3 text-red-600';
    } else {
      className += ' border-b border-gray-200';
    }

    return (
      <div className={className} style={style}>
        <span className={accent || isGrandTotal ? 'uppercase' : 'font-medium'}>{label}:</span>
        <span>{value}</span>
      </div>
    );
  };

  return (
    <div className="bg-white p-6 max-w-4xl mx-auto shadow-2xl border border-black-200" data-theme="stylish" style={{ fontFamily: customFont, color: text }}>
      
      {/* Top Header Section (Invoice Title, Logo, and Details) */}
      <div className="flex justify-between items-start mb-8 pb-4 border-b border-gray-300">
        
        {/* Invoice Title and Logo */}
        <div className="flex items-center">
          {invoice.logo && (
            <img 
              src={invoice.logo} 
              alt="Business Logo" 
              className="w-16 h-16 object-contain mr-4" 
              style={{ border: `1px solid ${primary}` }}
            />
          )}
          <div>
            <h1 className="text-4xl font-extrabold" style={{ color: primary }}>INVOICE</h1>
            <p className="text-xl text-gray-500"><span style={{fontSize:'17px'}}>#INV</span><strong>: {invoice.invoiceNumber || defaultString}</strong></p>
          </div>
        </div>

        {/* Business/From Details */}
        <div className="text-right">
          <h2 className="text-xl font-bold mb-1" style={{ color: primary }}>{invoice.businessName}</h2>
          <p className="text-sm">{invoice.businessAddress || defaultString}</p>
          <p className="text-sm">{invoice.businessEmail || defaultString} | {invoice.businessPhone || defaultString}</p>
          <p className="text-sm">GST: {invoice.businessGST || defaultString} | PAN: {invoice.businessPAN || defaultString}</p>
        </div>
      </div>

      {/* Invoice Dates and Bill To Section - PDF Layout Fix */}
      <div className="flex justify-between mb-8">
        
        {/* Bill To - Forced 50% width */}
        <div style={{ width: '50%' }} className="pr-4">
          <h3 className="font-bold text-lg mb-2 uppercase" style={{ color: primary }}>Bill To</h3>
          <p className="font-semibold">{invoice.partyName}</p>
          <p className="text-sm">{invoice.partyAddress || defaultString}</p>
          <p className="text-sm">{invoice.partyEmail || defaultString}</p>
          <p className="text-sm">GST: {invoice.partyGST || defaultString} | PAN: {invoice.partyPAN || defaultString}</p>
        </div>

        {/* Invoice Dates - Forced 50% width */}
        <div style={{ width: '50%' }} className="pl-4 flex flex-col items-end space-y-1">
          <DetailRow label="Invoice Date" value={invoice.invoiceDate || defaultString} />
          <DetailRow label="Due Date" value={invoice.dueDate || defaultString} />
        </div>
      </div>
      
      {/* Items Table */}
      <table className="w-full mb-8 border-collapse" style={{ backgroundColor: `${primary}10` }}>
        <thead style={{ backgroundColor: `${primary}10` }}>
          <tr>
            <th className="p-3 text-left text-sm" style={{ color: primary }}>Service Name</th>
            <th className="p-3 text-left text-sm" style={{ color: primary }}>Duration</th>
            <th className="p-3 text-left text-sm" style={{ color: primary }}>HSN/SAC</th>
            <th className="p-3 text-right text-sm" style={{ color: primary }}>Price</th>
            <th className="p-3 text-right text-sm" style={{ color: primary }}>GST</th>
            <th className="p-3 text-right text-sm" style={{ color: primary }}>Discount</th>
            <th className="p-3 text-right text-sm" style={{ color: primary }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => (
            <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : ''}>
              <td className="p-3 text-sm border-b border-gray-200">{item.serviceType}</td>
              <td className="p-3 text-sm border-b border-gray-200">{item.duration}</td>
              <td className="p-3 text-sm border-b border-gray-200">{item.sac_code || 'N/A'}</td>
              <td className="p-3 text-right text-sm border-b border-gray-200">₹{item.basePrice}</td>
              <td className="p-3 text-right text-sm border-b border-gray-200">{item.gstRate}%</td>
              <td className="p-3 text-right text-sm border-b border-gray-200">{item.discountDisplay}</td>
              <td className="p-3 text-right font-semibold text-sm border-b border-gray-200">₹{item.finalPriceWithGst}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals and Notes - PDF Layout Fix */}
      <div className="flex justify-between">
        
        {/* Notes/Terms - Forced 50% width */}
        <div style={{ width: '50%' }} className="pr-6">
          <h3 className="font-bold mb-2 uppercase text-sm" style={{ color: primary }}>Terms & Notes</h3>
          <p className="text-xs text-gray-600 mb-4">{invoice.terms || 'Payment due in 30 days. Late payments subject to interest charges. Thank you for your business.' }</p>

          {/* Payment & Bank Details - Simplified Block */}
          <div className="mt-4 pt-3 border-t border-gray-300">
            <h4 className="font-bold text-sm mb-2" style={{ color: primary }}>Bank Details</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
              {invoice.bankAccountNumber && (
                <>
                  <p><strong>A/C Name:</strong> {invoice.accountHolderName || defaultString}</p>
                  <p><strong>A/C No.:</strong> {invoice.bankAccountNumber}</p>
                  <p><strong>IFSC:</strong> {invoice.bankIFSC}</p>
                  <p><strong>Bank:</strong> {invoice.bankName || defaultString}</p>
                </>
              )}
            </div>
          </div>
          
          {/* Amount in Words
          <div className="mt-6 p-2 bg-gray-50 rounded-md border-l-4" style={{ borderLeftColor: primary }}>
            <h4 className="font-bold text-xs uppercase mb-1" style={{ color: primary }}>Amount in Words</h4>
            <p className="font-serif italic text-base">{invoice.amountInWords || 'Amount not calculated'}</p>
          </div> */}
        </div>

        {/* Totals Summary - Forced 50% width */}
        <div style={{ width: '50%' }} className="pl-6">
          <TotalsRow label="Subtotal" value={`₹${invoice.subtotal}`} />
          <TotalsRow label="Total GST" value={`₹${invoice.totalGST}`} />
          <TotalsRow label="Total Discount" value={`-₹${invoice.totalDiscount}`} />
          
          <TotalsRow label="Total Amount" value={`₹${invoice.totalAmount}`} isGrandTotal={true} color={primary} />
          <TotalsRow label="Amount Received" value={`-₹${invoice.amountReceived}`} isPayment={true} />
          {invoice.amountReceived > 0 && <TotalsRow label="Payment Method" value={invoice.paymentMethod || 'N/A'} />}

          <TotalsRow label="Balance Due" value={`₹${invoice.balanceAmount}`} accent={true} accentColor={`${primary}10`} totalBarColor={primary} />
        </div>
      </div>

      {/* Footer/Signature - IMPROVED */}
      <div className="mt-12 pt-8 border-t border-gray-300 flex justify-end">
        <div className="text-center w-64">
          {invoice.signature === 'empty' ? (
            <div className="empty-signature-box" style={{ width: '200px', height: '90px', border: '1px solid #ccc', margin: '0 auto', backgroundColor: '#f9f9f9' }}></div>
          ) : invoice.signature ? (
            <img
              src={invoice.signature}
              alt="Signature"
              className="w-32 h-16 object-contain mx-auto mb-2"
              style={{ objectFit: 'contain' }}
            />
          ) : null}
          <div className="border-t border-gray-400 mx-auto w-3/4"></div>
          <p className="font-bold text-sm pt-1" style={{ color: primary }}>Authorized Signature</p>
        </div>
      </div>

    </div>
  );
};

export default StylishTheme;





