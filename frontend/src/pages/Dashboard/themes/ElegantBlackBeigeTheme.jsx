import React from 'react';

// Default value for optional/missing fields
const defaultString = 'N/A';

const ElegantBlackBeigeTheme = ({
  invoice,
  customColors = { primary: 'rgba(0, 0, 0, 1)' },
  customFont = 'Georgia, serif'
}) => {
  const { primary } = customColors;
  const text = '#2c2c2c';
  const beige = '#f5f5dc';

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

  return (
    // Modern card-based design with beige accents
    <div
      className="min-h-screen border border-black-200  p-6"
      style={{
        fontFamily: customFont,
        backgroundColor: '#fefefe',
        backgroundImage: `radial-gradient(circle at 25% 25%, ${beige}15 0%, transparent 50%), radial-gradient(circle at 75% 75%, ${beige}10 0%, transparent 50%)`
      }}
    >

      {/* Header Card */}
      <div className="max-w-5xl mx-auto mb-4">
        <div className="bg-white rounded-xl p-6" style={{ borderColor: primary }}>
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h1 className="text-4xl font-bold mb-2" style={{ color: primary }}>INVOICE</h1>
              <div className="text-sm text-gray-600 space-y-1">
                <p><strong><span className="font-semibold">Invoice :</span> {invoice.invoiceNumber}</strong></p>
                <p><span className="font-semibold">Date:</span> {invoice.invoiceDate}</p>
                <p><span className="font-semibold">Due Date:</span> {invoice.dueDate}</p>
              </div>
            </div>
            {invoice.logo && (
              <div className="ml-8">
                <img src={invoice.logo} alt="Business Logo" className="w-20 h-20 object-contain rounded-lg border-2 border-gray-100" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Business Details Cards */}
      <div className="max-w-5xl mx-auto mb-4 border-b-2 border-black-400  border-t-2 border-black-400">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-xl p-6 " style={{ borderColor: primary }}>
            <h2 className="text-xl font-bold mb-4 uppercase tracking-wide" style={{ color: primary }}>From</h2>
            <div className="space-y-2">
              <p className="text-lg font-semibold">{invoice.businessName}</p>
              <p className="text-sm text-gray-700">{invoice.businessAddress || defaultString}</p>
              <div className="grid grid-cols-2 gap-4 text-xs pt-2">
                <div>
                  <p className="font-medium">GST: {invoice.businessGST || defaultString}</p>
                  <p className="font-medium">PAN: {invoice.businessPAN || defaultString}</p>
                </div>
                <div>
                  <p className="font-medium">Phone: {invoice.businessPhone || defaultString}</p>
                  <p className="font-medium">Email: {invoice.businessEmail || defaultString}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border-l-2 border-black-400 p-6">
            <h2 className="text-xl font-bold mb-4 uppercase tracking-wide" style={{ color: primary }}>Bill To</h2>
            <div className="space-y-2">
              <p className="text-lg font-semibold">{invoice.partyName}</p>
              <p className="text-sm text-gray-700">{invoice.partyAddress || defaultString}</p>
              <div className="grid grid-cols-2 gap-4 text-xs pt-2">
                <div>
                  <p className="font-medium">GST: {invoice.partyGST || defaultString}</p>
                  <p className="font-medium">PAN: {invoice.partyPAN || defaultString}</p>
                </div>
                <div>
                  <p className="font-medium">Phone: {invoice.partyPhone || defaultString}</p>
                  <p className="font-medium">Email: {invoice.partyEmail || defaultString}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Items Table Card */}
      <div className="max-w-5xl mx-auto mb-4">
        <div className="bg-white rounded-xl overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h2 className="text-xl font-bold uppercase tracking-wide" style={{ color: primary }}>Services</h2>
          </div>
          <div className="overflow-x-auto border-t-2 border-black-400 border-b-2 border-black-400">
            <table className="w-full">
              <thead style={{ backgroundColor: `${primary}10` }}>
                <tr>
                  <th className="p-3 text-left font-semibold" style={{ color: primary }}>Service Name</th>
                  <th className="p-3 text-left font-semibold" style={{ color: primary }}>Duration</th>
                  <th className="p-3 text-left font-semibold" style={{ color: primary }}>HSN/SAC</th>
                  <th className="p-3 text-right font-semibold" style={{ color: primary }}>Price</th>
                  <th className="p-3 text-right font-semibold" style={{ color: primary }}>GST</th>
                  <th className="p-3 text-right font-semibold" style={{ color: primary }}>Discount</th>
                  <th className="p-3 text-right font-semibold" style={{ color: primary }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, index) => (
                  <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                    <td className="p-3 font-medium">{item.serviceType}</td>
                    <td className="p-3">{item.duration}</td>
                    <td className="p-3">{item.sac_code || 'N/A'}</td>
                    <td className="p-3 text-right">₹{item.basePrice}</td>
                    <td className="p-3 text-right">{item.gstRate}%</td>
                    <td className="p-3 text-right">{item.discountDisplay}</td>
                    <td className="p-3 text-right font-bold" style={{ color: primary }}>₹{item.finalPriceWithGst}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Totals and Additional Info */}
      <div className="max-w-5xl mx-auto mb-4">
        <div className="grid grid-cols-2 gap-4">


          <div className="space-y-0 ">
            {/* Amount in Words */}
            {/* <div className="bg-white p-2">
              <h3 className="text-lg font-bold mb-2" style={{ color: primary }}>Amount in Words</h3>
              <p className="font-serif italic text-base text-gray-700">{invoice.amountInWords || 'Amount not calculated'}</p>
            </div> */}

            <div className="bg-white p-2">
              <h3 className="text-lg font-bold mb-2" style={{ color: primary }}>Terms & Conditions</h3>
              <p className="text-sm leading-relaxed text-gray-700">{invoice.terms || 'Payment is due within 30 days of invoice date. Late payments may incur additional charges.'}</p>
            </div>

            {invoice.bankAccountNumber && (
              <div className="bg-white rounded-b-xl p-2">
                <h3 className="text-lg font-bold mb-2" style={{ color: primary }}>Banking Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">Account Number:</span>
                    <span>{invoice.bankAccountNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">IFSC Code:</span>
                    <span>{invoice.bankIFSC}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Bank Name:</span>
                    <span>{invoice.bankName || defaultString}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Account Holder:</span>
                    <span>{invoice.accountHolderName || defaultString}</span>
                  </div>
                </div>
              </div>
            )}
          </div>


          <div className="bg-white  border-l-2 border-black-400  p-4">
            <h3 className="text-lg font-bold mb-3" style={{ color: primary }}>Payment Summary</h3>



            <div className="space-y-2">
              <div className="flex justify-between  border-b border-gray-100">
                <span className="font-medium">Subtotal:</span>
                <span>₹{invoice.subtotal}</span>
              </div>
              <div className="flex justify-between  border-b border-gray-100">
                <span className="font-medium">Discount:</span>
                <span>₹{invoice.totalDiscount}</span>
              </div>
              <div className="flex justify-between  border-b border-gray-100">
                <span className="font-medium">GST Amount:</span>
                <span>₹{invoice.totalGST}</span>
              </div>
              <div className="flex justify-between py-2 text-lg font-bold border-t-2 border-black" style={{ color: primary }}>
                <span>Total Amount:</span>
                <span>₹{invoice.totalAmount}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Amount Paid:</span>
                <span>₹{invoice.amountReceived || 0}</span>
              </div>
              {invoice.amountReceived > 0 && (
                <div className="flex justify-between">
                  <span className="font-medium">Payment Method:</span>
                  <span>{invoice.paymentMethod || 'N/A'}</span>
                </div>
              )}
              <div className="flex justify-between  font-semibold text-lg" style={{ color: primary }}>
                <span>Balance Due:</span>
                <span>₹{invoice.balanceAmount}</span>
              </div>
            </div>
          </div>


        </div>
      </div>

      {/* Signature Card */}
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-xl p-6 text-center">
          <div className="border-t-2 pt-4" >
            {invoice.signature === 'empty' ? (
              <div className="empty-signature-box" style={{ width: '200px', height: '90px', border: '1px solid #ccc', margin: '0 auto 12px', backgroundColor: '#f9f9f9' }}></div>
            ) : invoice.signature ? (
              <img
                src={invoice.signature}
                alt="Authorized Signature"
                className="w-32 h-16 object-contain mx-auto mb-3"
              />
            ) : null}
            <p className="text-sm font-semibold" style={{ color: primary }}>Authorized Signatory</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ElegantBlackBeigeTheme;