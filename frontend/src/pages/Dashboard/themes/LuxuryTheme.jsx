import React from 'react';

const LuxuryTheme = ({ invoice, customColors = { primary: 'rgba(0, 123, 255, 1)' }, customFont = 'Arial, sans-serif' }) => {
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

  const headerTextColor = getContrastColor(customColors.primary);

  return (
    <div className="bg-white p-6 max-w-5xl mx-auto shadow-2xl " style={{fontFamily: 'customFont' , border: '1px solid rgb(252, 211, 77)' }}>

      {/* ===== HEADER SECTION ===== */}
      <div className="flex justify-between items-center mb-6 pb-4 border-b-1 border-amber-300">
        {/* Left: Logo */}
        {invoice.logo ? (
          <img src={invoice.logo} alt="Logo" className="w-24 h-24 object-contain" />
        ) : (
          <div className="w-24 h-24 flex items-center justify-center text-sm text-gray-500" style={{backgroundColor: '#f3f4f6', border: '1px solid #fed7aa'}}>
            No Logo
          </div>
        )}

        {/* Right: Invoice Info */}
        <div className="text-right">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">INVOICE</h1>
          <p className="text-sm font-semibold">Invoice No: <strong>{invoice.invoiceNumber}</strong></p>
          <p className="text-sm">Invoice Date: {invoice.invoiceDate}</p>
          <p className="text-sm">Due Date: {invoice.dueDate}</p>
        </div>
      </div>

      {/* ===== FROM / BILL TO ===== */}
      <div className="grid grid-cols-2 mb-6" style={{border: '1px solid #fcd34d'}}>
        {/* From */}
        <div className="p-4 border-r-1 border-amber-300">
          <h2 className="font-bold text-gray-800 mb-2">From</h2>
          <p className="font-semibold">{invoice.businessName}</p>
          <p className="text-sm">{invoice.businessEmail}</p>
          <p className="text-sm">{invoice.businessPhone}</p>
          <p className="text-sm">GST: {invoice.businessGST}</p>
          <p className="text-sm">PAN: {invoice.businessPAN}</p>
          <p className="text-sm">{invoice.businessAddress}</p>
          <p className="text-sm">Website: {invoice.businessWebsite}</p>
        </div>

        {/* Bill To */}
        <div className="p-4">
          <h2 className="font-bold text-gray-800 mb-2">Bill To</h2>
          <p className="font-semibold">{invoice.partyName}</p>
          <p className="text-sm">{invoice.partyEmail}</p>
          <p className="text-sm">{invoice.partyPhone}</p>
          <p className="text-sm">GST: {invoice.partyGST}</p>
          <p className="text-sm">PAN: {invoice.partyPAN}</p>
          <p className="text-sm">{invoice.partyAddress}</p>
        </div>
      </div>

      {/* ===== ITEMS TABLE ===== */}
      <table className="w-full mb-6 border-collapse" style={{border: '1px solid #fcd34d'}}>
        <thead style={{ backgroundColor: `${customColors.primary}10` }}>
          <tr>
            <th className="p-2 text-left" style={{border: '1px solid #fcd34d', color: customColors.primary}}>Service Name</th>
            <th className="p-2 text-left" style={{border: '1px solid #fcd34d', color: customColors.primary}}>Duration</th>
            <th className="p-2 text-left" style={{border: '1px solid #fcd34d', color: customColors.primary}}>HSN/SAC</th>
            <th className="p-2 text-right" style={{border: '1px solid #fcd34d', color: customColors.primary}}>Price</th>
            <th className="p-2 text-right" style={{border: '1px solid #fcd34d', color: customColors.primary}}>GST</th>
            <th className="p-2 text-right" style={{border: '1px solid #fcd34d', color: customColors.primary}}>Discount</th>
            <th className="p-2 text-right" style={{border: '1px solid #fcd34d', color: customColors.primary}}>Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => (
            <tr key={index}>
              <td className="p-2" style={{border: '1px solid #fcd34d'}}>{item.serviceType}</td>
              <td className="p-2" style={{border: '1px solid #fcd34d'}}>{item.duration}</td>
              <td className="p-2" style={{border: '1px solid #fcd34d'}}>{item.sac_code || 'N/A'}</td>
              <td className="p-2" style={{border: '1px solid #fcd34d'}}>₹{item.basePrice}</td>
              <td className="p-2" style={{border: '1px solid #fcd34d'}}>{item.gstRate}%</td>
              <td className="p-2" style={{border: '1px solid #fcd34d'}}>{item.discountDisplay}</td>
              <td className="p-2 font-bold" style={{border: '1px solid #fcd34d'}}>₹{item.finalPriceWithGst}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ===== BOTTOM SPLIT SECTION ===== */}
      <div className="grid grid-cols-2 p-1">
        {/* LEFT SIDE - Amount in Words, Terms & Bank Details */}
        <div className="flex flex-col gap-6 border-r-1 border-amber-300">
          {/* Amount in Words */}
          {/* <div className=" p-4">
            <h3 className="font-bold text-gray-800 mb-2">Amount in Words</h3>
            <p className="font-serif italic text-base">{invoice.amountInWords || 'Amount not calculated'}</p>
          </div> */}

          {/* Terms & Conditions */}
          <div className=" p-4">
            <h3 className="font-bold text-gray-800 mb-2">Terms & Conditions</h3>
            <p className="text-sm">{invoice.terms || 'Payment due in 30 days. Late payments subject to interest charges. Thank you for your business.'}</p>
          </div>

          {/* Bank Details */}
          {invoice.bankAccountNumber && (
            <div className=" p-4">
              <h3 className="font-bold text-gray-800 mb-2" style={{ color: customColors.primary }}>Bank Details</h3>
              <p className="text-sm"><strong>Account Holder:</strong> {invoice.accountHolderName}</p>
              <p className="text-sm"><strong>Account Number:</strong> {invoice.bankAccountNumber}</p>
              <p className="text-sm"><strong>Bank Name:</strong> {invoice.bankName}</p>
              <p className="text-sm"><strong>IFSC:</strong> {invoice.bankIFSC}</p>
            </div>
          )}
        </div>

        {/* RIGHT SIDE - Totals, Payment & Signature */}
        <div className="flex flex-col gap-6">
          {/* Invoice Summary */}
          <div className="">
            <table className="w-full text-sm">
              <tbody>
                <tr>
                  <td className="p-2 text-right font-semibold ">Subtotal:</td>
                  <td className="p-2 ">₹{invoice.subtotal}</td>
                </tr>
                <tr>
                  <td className="p-2 text-right font-semibold ">GST Amount:</td>
                  <td className="p-2 ">₹{invoice.totalGST}</td>
                </tr>
                <tr>
                  <td className="p-2 text-right font-semibold ">Discount:</td>
                  <td className="p-2 ">₹{invoice.totalDiscount}</td>
                </tr>
                <tr style={{backgroundColor: '#fef3c7'}}>
                  <td className="p-2 text-right font-bold text-lg">Total:</td>
                  <td className="p-2 font-bold text-lg">₹{invoice.totalAmount}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Payment Details */}
          <div className=" p-4">
            <h3 className="font-bold text-gray-800 mb-2">Payment Details</h3>
            <p className="text-sm"><strong>Received:</strong> ₹{invoice.amountReceived}</p>
            <p className="text-sm"><strong>Payment Method:</strong> {invoice.paymentMethod || 'N/A'}</p>
            <p className="text-sm"><strong>Balance:</strong> ₹{invoice.balanceAmount}</p>
          </div>

          {/* Signature */}
          <div className="p-4 text-center">
            <h3 className="font-bold text-gray-800 mb-2">Authorized Signature</h3>
          {invoice.signature === 'empty' ? (
            <div className="empty-signature-box" style={{ width: '250px', height: '90px', border: '1px solid #ccc', margin: '0 auto', backgroundColor: '#f9f9f9' }}></div>
          ) : invoice.signature ? (
              <img
                src={invoice.signature}
                alt="Signature"
                className="w-32 h-16 mx-auto object-contain"
                style={{border: '1px solid #fcd34d'}}
              />
            ) : null}
          </div>
        </div>
      </div>
    </div>
    );

};

export default LuxuryTheme;
