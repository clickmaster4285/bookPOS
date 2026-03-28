import React from 'react';

const ReceiptPrint = ({ sale, settings }) => {
  if (!sale) return null;

  const {
    shopName = 'BookStore POS',
    address = '123 Main Street',
    phone = '(555) 123-4567',
    footerMessage = 'Thank you for shopping with us!'
  } = settings || {};

  return (
    <div className="receipt-print" style={{ fontFamily: 'monospace', fontSize: '12px', width: '280px', padding: '10px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ margin: 0 }}>📚 {shopName}</h2>
        <p>{address}</p>
        <p>{phone}</p>
      </div>

      <div style={{ borderTop: '1px dashed #000', margin: '8px 0' }}></div>

      {/* Sale Info */}
      <p><strong>Transaction:</strong> {sale.billNumber}</p>
      <p><strong>Date:</strong> {new Date(sale.createdAt).toLocaleString()}</p>
      {sale.customerName && <p><strong>Customer:</strong> {sale.customerName}</p>}

      <div style={{ borderTop: '1px dashed #000', margin: '8px 0' }}></div>

      {/* Items */}
      {sale.items?.map((item, idx) => (
        <div key={`${item.productName}-${idx}`} style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>
            {item.productName} x{item.quantity}
            {item.discountPercent > 0 && (
              <span style={{ textDecoration: 'line-through', color: '#999', fontSize: '10px' }}>
                ${item.originalUnitPrice.toFixed(2)}
              </span>
            )}
          </span>
          <span>${item.subtotal.toFixed(2)}</span>
        </div>
      ))}

      <div style={{ borderTop: '1px dashed #000', margin: '8px 0' }}></div>

      {/* Totals */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>Subtotal</span>
        <span>${sale.subtotal?.toFixed(2)}</span>
      </div>

      {sale.globalDiscountAmount > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'green' }}>
          <span>Discount</span>
          <span>-${sale.globalDiscountAmount.toFixed(2)}</span>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>Tax</span>
        <span>${sale.totalTax?.toFixed(2)}</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '16px' }}>
        <span>TOTAL</span>
        <span>${sale.finalAmount?.toFixed(2)}</span>
      </div>

      <div style={{ borderTop: '1px dashed #000', margin: '8px 0' }}></div>

      {/* Payment */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span>Payment</span>
        <span>{sale.paymentMethod}</span>
      </div>

      <div style={{ borderTop: '1px dashed #000', margin: '8px 0' }}></div>

      {/* Footer */}
      <p style={{ textAlign: 'center' }}>{footerMessage}</p>
    </div>
  );
};

export default ReceiptPrint;