import React, { useRef } from 'react';
import { useSettings } from '@/hooks/useSettings';

const ReceiptPrint = ({ sale }) => {
  const { formatCurrency, companyInfo, logoUrl, receipt, tax } = useSettings();
  const printRef = useRef();

  if (!sale) return null;

  const cashierName = sale.cashier?.firstName
    ? `${sale.cashier.firstName} ${sale.cashier.lastName || ''}`
    : 'Unknown';

  const handlePrint = () => {
    const printContent = printRef.current;
    const originalTitle = document.title;

    // Open print window
    const printWindow = window.open('', '_blank', 'width=400,height=600');

    // Write the print content
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt - ${sale.billNumber}</title>
          <style>
            @page {
              size: 80mm auto; /* Standard thermal receipt width */
              margin: 0;
            }
            
            @media print {
              body {
                margin: 0;
                padding: 0;
              }
              
              .receipt-container {
                width: 80mm;
                margin: 0;
                padding: 5px;
                font-family: 'Courier New', Courier, monospace;
              }
              
              /* Hide any unwanted elements */
              .no-print {
                display: none;
              }
            }
            
            /* Preview styles */
            body {
              margin: 0;
              padding: 20px;
              background: #f0f0f0;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
            }
            
            .receipt-container {
              background: white;
              box-shadow: 0 0 10px rgba(0,0,0,0.1);
              width: 300px;
            }
            
            button {
              position: fixed;
              top: 20px;
              right: 20px;
              padding: 10px 20px;
              background: #4CAF50;
              color: white;
              border: none;
              border-radius: 5px;
              cursor: pointer;
              font-size: 16px;
              z-index: 1000;
            }
            
            button:hover {
              background: #45a049;
            }
          </style>
        </head>
        <body>
          <button onclick="window.print(); setTimeout(() => window.close(), 1000);">
            🖨️ Print Receipt
          </button>
          <div class="receipt-container">
            ${printRef.current.innerHTML}
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
  };

  return (
    <div>
      {/* Print Button */}
      <div className="no-print" style={{ marginBottom: '20px', textAlign: 'center' }}>
        <button
          onClick={handlePrint}
          style={{
            padding: '10px 20px',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          🖨️ Print Receipt
        </button>
      </div>

      {/* Receipt Content - Only this prints */}
      <div ref={printRef} className="receipt-container">
        <div style={{
          fontFamily: "'Courier New', Courier, monospace",
          fontSize: '12px',
          lineHeight: '1.4',
          width: '100%',
          maxWidth: '280px',
          margin: '0 auto',
          padding: '10px',
          color: '#000',
          backgroundColor: '#fff'
        }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '10px' }}>
            {logoUrl && (
              <img
                src={logoUrl}
                alt="Logo"
                style={{
                  maxWidth: '100px',
                  maxHeight: '60px',
                  marginBottom: '8px',
                  objectFit: 'contain'
                }}
              />
            )}
            <h2 style={{ margin: '0 0 5px 0', fontSize: '18px', fontWeight: 'bold', textTransform: 'uppercase' }}>
              {companyInfo.name}
            </h2>

            <div style={{ fontSize: '10px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {companyInfo.address && <p style={{ margin: 0 }}>{companyInfo.address}</p>}
              {companyInfo.phone && <p style={{ margin: 0 }}>Tel: {companyInfo.phone}</p>}
              {companyInfo.email && <p style={{ margin: 0 }}>Email: {companyInfo.email}</p>}
              {companyInfo.website && <p style={{ margin: 0 }}>{companyInfo.website}</p>}
              {tax.number && <p style={{ margin: '2px 0 0 0', fontWeight: 'bold' }}>{tax.name} ID: {tax.number}</p>}
            </div>
          </div>

          <div style={{ borderTop: '1px dashed #000', margin: '10px 0' }}></div>

          {/* Sale Info */}
          <div style={{ fontSize: '11px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Bill No:</span>
              <span style={{ fontWeight: 'bold' }}>{sale.billNumber}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Date:</span>
              <span>{new Date(sale.createdAt).toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Cashier:</span>
              <span>{cashierName}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Customer:</span>
              <span>{sale.customerName || 'Walk-in'}</span>
            </div>
          </div>

          <div style={{ borderTop: '1px dashed #000', margin: '10px 0' }}></div>

          {/* Table Header */}
          <div style={{ display: 'flex', fontWeight: 'bold', borderBottom: '1px solid #000', paddingBottom: '3px', marginBottom: '5px' }}>
            <span style={{ flex: '2' }}>Item</span>
            <span style={{ flex: '1', textAlign: 'center' }}>Qty</span>
            <span style={{ flex: '1.5', textAlign: 'right' }}>Total</span>
          </div>

          {/* Items */}
          {sale.items?.map((item, idx) => (
            <div key={`${item.productName}-${idx}`} style={{ marginBottom: '8px' }}>
              <div style={{ fontWeight: 'bold', textTransform: 'uppercase', fontSize: '11px' }}>
                {item.productName}
                {item.variantName && <span style={{ fontSize: '9px', fontWeight: 'normal' }}> ({item.variantName})</span>}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                <span style={{ flex: '2' }}>
                  {formatCurrency(item.originalUnitPrice || item.unitPrice)}
                </span>
                <span style={{ flex: '1', textAlign: 'center' }}>x{item.quantity}</span>
                <span style={{ flex: '1.5', textAlign: 'right' }}>{formatCurrency(item.subtotal)}</span>
              </div>

              {item.discountAmount > 0 && (
                <div style={{ fontSize: '10px', fontStyle: 'italic', textAlign: 'right' }}>
                  Less Discount: -{formatCurrency(item.discountAmount)}
                </div>
              )}

              {item.taxAmount > 0 && (
                <div style={{ fontSize: '9px', color: '#333', textAlign: 'right' }}>
                  Incl. {item.taxRate}% {tax.name}: {formatCurrency(item.taxAmount)}
                </div>
              )}
            </div>
          ))}

          <div style={{ borderTop: '1px solid #000', margin: '10px 0 5px 0' }}></div>

          {/* Totals Section */}
          <div style={{ fontSize: '11px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
              <span>Subtotal</span>
              <span>{formatCurrency(sale.subtotal)}</span>
            </div>

            {(sale.globalDiscountAmount > 0 || sale.totalDiscount > 0) && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                <span>Total Discount</span>
                <span>-{formatCurrency(sale.totalDiscount || sale.globalDiscountAmount)}</span>
              </div>
            )}

            {sale.totalTax > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                <span>Total {tax.name}</span>
                <span>{formatCurrency(sale.totalTax)}</span>
              </div>
            )}

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontWeight: 'bold',
              fontSize: '15px',
              marginTop: '5px',
              paddingTop: '5px',
              borderTop: '2px solid #000'
            }}>
              <span>TOTAL</span>
              <span>{formatCurrency(sale.finalAmount)}</span>
            </div>
          </div>

          <div style={{ borderTop: '1px dashed #000', margin: '10px 0' }}></div>

          {/* Payment Information */}
          <div style={{ fontSize: '11px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Payment Method:</span>
              <span style={{ fontWeight: 'bold', textTransform: 'uppercase' }}>{sale.paymentMethod}</span>
            </div>
            {sale.amountReceived > 0 && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Amount Received:</span>
                  <span>{formatCurrency(sale.amountReceived)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Change Due:</span>
                  <span>{formatCurrency(sale.changeAmount)}</span>
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <div style={{ fontWeight: 'bold', fontSize: '13px', textTransform: 'uppercase' }}>
              {receipt.footerMessage}
            </div>

            {receipt.terms && (
              <p style={{ fontSize: '9px', marginTop: '10px', fontStyle: 'italic', color: '#333' }}>
                {receipt.terms}
              </p>
            )}

            <div style={{ borderTop: '1px dashed #000', margin: '10px 0' }}></div>
            <p style={{ fontSize: '9px', margin: 0, opacity: 0.8 }}>
              {new Date().toLocaleString()} | Thank you!
            </p>
            <p style={{ fontSize: '8px', marginTop: '3px', fontWeight: 'bold' }}>
              Powered by BookStore POS
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceiptPrint;