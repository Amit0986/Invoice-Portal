import React from 'react';

// Default value for optional/missing fields
const defaultString = 'N/A';

const SimpleElegantBWTheme = ({
  invoice,
  customColors = { primary: 'rgba(0, 0, 0, 1)' },
  customFont = 'Times New Roman, serif'
}) => {
  const { primary } = customColors;
  const text = '#000000';

  /**
   * Calculates a contrasting text color (black or white) for a given background hex color.
   */
  const getContrastColor = (hexColor) => {
    if (!hexColor || !hexColor.startsWith('#')) return '#ffffff';
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.55 ? '#000000' : '#ffffff';
  };

  const headerTextColor = getContrastColor(primary);

  // Helper component for uniform detail rows
  const DetailRow = ({ label, value }) => (
      <div className="flex justify-between items-center py-1 border-b border-gray-300">
          <span className="text-sm font-medium text-gray-700">{label}</span>
          <span className="text-sm font-semibold" style={{ color: text }}>{value}</span>
      </div>
  );

  return (
    // Main container with clean black and white design
    <div
      className="bg-white p-6 max-w-5xl mx-auto border-2 border-black"
      style={{ fontFamily: customFont, color: text }}
    >

      {/* --- Top Header (Title, Logo, Key Dates) --- */}
      <div className="flex justify-between items-start mb-8 pb-4 border-b-2 border-black">

        {/* Title and Logo */}
        <div className="flex flex-col">
          <h1 className="text-4xl font-bold mb-1 uppercase tracking-wide" style={{ color: primary }}>
            INVOICE
          </h1>
          {invoice.logo && (
             <img src={invoice.logo} alt="Business Logo" className="w-16 h-16 object-contain mt-2" />
          )}
        </div>

        {/* Key Invoice Dates/Numbers */}
        <div className="text-right space-y-2 p-3 border border-black">
            <p className="text-lg font-bold" style={{ color: primary }}><span style={{fontSize:'17px'}}>#INV</span><strong>: {invoice.invoiceNumber}</strong></p>
            <p className="text-sm">Date: <span className="font-medium">{invoice.invoiceDate}</span></p>
            <p className="text-sm">Due: <span className="font-medium">{invoice.dueDate}</span></p>
        </div>
      </div>

      {/* --- From and Bill To Blocks --- */}
      <div className="flex flex-col flex-row gap-8 mb-8">

        {/* From / Seller Details */}
        <div className="w-full md:w-1/2 p-5  border-r-2 border-black-400">
          <h2 className="text-lg font-bold uppercase mb-3" style={{ color: primary }}>From</h2>
          <p className="font-bold text-lg mb-2">{invoice.businessName}</p>
          <p className="text-sm mb-3">{invoice.businessAddress || defaultString}</p>
          <div className="space-y-1 text-xs">
            <p><strong>GSTIN:</strong> {invoice.businessGST || defaultString}</p>
            <p><strong>PAN:</strong> {invoice.businessPAN || defaultString}</p>
            <p><strong>Contact:</strong> {invoice.businessPhone || defaultString} / {invoice.businessEmail || defaultString}</p>
          </div>
        </div>

        {/* Bill To / Buyer Details */}
        <div className="w-full md:w-1/2 p-5 ">
          <h2 className="text-lg font-bold uppercase mb-3" style={{ color: primary }}>Bill To</h2>
          <p className="font-bold text-lg mb-2">{invoice.partyName}</p>
          <p className="text-sm mb-3">{invoice.partyAddress || defaultString}</p>
          <div className="space-y-1 text-xs">
            <p><strong>GSTIN:</strong> {invoice.partyGST || defaultString}</p>
            <p><strong>PAN:</strong> {invoice.partyPAN || defaultString}</p>
            <p><strong>Contact:</strong> {invoice.partyPhone || defaultString} / {invoice.partyEmail || defaultString}</p>
          </div>
        </div>
      </div>

      {/* --- Items Table --- */}
      <h2 className="text-xl font-bold mb-4 border-b-2 border-black pb-2" style={{ color: primary }}>Item Details</h2>
      <table className="w-full mb-8 border-collapse border border-black">
        <thead style={{ backgroundColor: `${primary}10` }}>
          <tr>
            <th className="p-3 text-left text-sm border border-black" style={{ color: primary }}>Service Name</th>
            <th className="p-3 text-left text-sm border border-black" style={{ color: primary }}>Duration</th>
            <th className="p-3 text-left text-sm border border-black" style={{ color: primary }}>HSN/SAC</th>
            <th className="p-3 text-right text-sm border border-black" style={{ color: primary }}>Price</th>
            <th className="p-3 text-right text-sm border border-black" style={{ color: primary }}>GST</th>
            <th className="p-3 text-right text-sm border border-black" style={{ color: primary }}>Discount</th>
            <th className="p-3 text-right text-sm border border-black" style={{ color: primary }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => (
            <tr key={index} className="">
              <td className="p-3 text-sm border-r border-black">{item.serviceType}</td>
              <td className="p-3 text-sm border-r border-black">{item.duration}</td>
              <td className="p-3 text-sm border-r border-black">{item.sac_code || 'N/A'}</td>
              <td className="p-3 text-sm text-right border-r border-black">₹{item.basePrice}</td>
              <td className="p-3 text-sm text-right border-r border-black">{item.gstRate}%</td>
              <td className="p-3 text-sm text-right border-r border-black">{item.discountDisplay}</td>
              <td className="p-3 font-bold text-sm text-right">₹{item.finalPriceWithGst}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* --- Totals, Terms, and Bank Details --- */}
      <div className="flex flex-col flex-row gap-8">

        {/* Left Columns - Terms and Bank */}
        <div className="w-full md:w-[60%] space-y-1">

            {/* Amount in Words */}
            {/* <div className="p-3 ">
                <p className="font-bold text-xs uppercase mb-1" style={{ color: primary }}>Amount in Words</p>
                <p className="font-serif italic text-base">{invoice.amountInWords || 'Amount not calculated'}</p>
            </div> */}

            {/* Terms & Conditions */}
            <div className="p-4 ">
                <h3 className="font-bold uppercase text-sm mb-2" style={{ color: primary }}>Terms & Conditions</h3>
                <p className="text-xs leading-relaxed">{invoice.terms || 'Payment due in 30 days. Late payments may incur interest. Goods remain property of the seller until full payment.'}</p>
            </div>

            {/* Bank Details */}
            {invoice.bankAccountNumber && (
                <div className="p-4 ">
                    <h3 className="font-bold uppercase text-sm mb-2" style={{ color: primary }}>Bank Details</h3>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                        <div>
                            <p><strong>A/C Holder:</strong> {invoice.accountHolderName || defaultString}</p>
                            <p><strong>Bank:</strong> {invoice.bankName || defaultString}</p>
                        </div>
                        <div>
                            <p><strong>A/C No:</strong> {invoice.bankAccountNumber}</p>
                            <p><strong>IFSC:</strong> {invoice.bankIFSC}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>

        {/* Right Column - Financial Summary and Grand Total */}
        <div className="w-full md:w-[40%] p-5">
            {/* Subtotals */}
            <div className="space-y-1 text-sm mb-4">
                <DetailRow label="Subtotal (Base Price):" value={`₹${invoice.subtotal}`} />
                <DetailRow label="Total Discount (-):" value={`₹${invoice.totalDiscount}`} />
                <DetailRow label="Total GST (+):" value={`₹${invoice.totalGST}`} />
            </div>

            {/* Grand Total */}
            <div className="mt-4 pt-4 border-t-2 border-black">
                <div className="flex justify-between items-center">
                    <span className="font-bold text-lg uppercase" style={{ color: primary }}>Total Due:</span>
                    <span className="font-bold text-lg">₹{invoice.totalAmount}</span>
                </div>
            </div>

            {/* Balance Due */}
            <div className="mt-4 pt-3 border-t border-black">
                <div className="flex justify-between items-center text-sm">
                    <span className="font-medium">Amount Paid:</span>
                    <span className="font-bold">₹{invoice.amountReceived || 0}</span>
                </div>
                {invoice.amountReceived > 0 && (
                    <div className="flex justify-between items-center text-sm">
                        <span className="font-medium">Payment Method:</span>
                        <span className="font-bold">{invoice.paymentMethod || 'N/A'}</span>
                    </div>
                )}
                <div className="flex justify-between items-center text-sm mt-1 font-bold">
                    <span className="uppercase" style={{ color: primary }}>Balance:</span>
                    <span>₹{invoice.balanceAmount}</span>
                </div>
            </div>
        </div>
      </div>

      {/* --- Footer Signature --- */}
      <div className="text-center mt-10 pt-4 border-t-2 border-black">
          {invoice.signature === 'empty' ? (
            <div className="empty-signature-box" style={{ width: '200px', height: '90px', border: '1px solid #ccc', margin: '0 auto', backgroundColor: '#f9f9f9' }}></div>
          ) : invoice.signature ? (
            <img
              src={invoice.signature}
              alt="Authorized Signature"
              className="w-32 h-16 object-contain border-b border-black mx-auto mb-1"
              style={{ objectFit: 'contain' }}
            />
          ) : null}
          <p className="text-sm font-bold uppercase mt-1" style={{ color: primary }}>Authorized Signatory</p>
      </div>
    </div>
  );
};

export default SimpleElegantBWTheme;
