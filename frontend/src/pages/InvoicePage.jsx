import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getOrderById } from '../services/api';
import { useAuth } from '../context/AuthContext';

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
const fmt = (n) =>
  parseFloat(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const generateInvNumber = (orderId, createdAt) => {
  const y = createdAt ? new Date(createdAt).getFullYear() : new Date().getFullYear();
  return `HN-${y}-${String(orderId).padStart(4, '0')}`;
};

/* ─────────────────────────────────────────────
   InvoicePage
───────────────────────────────────────────── */
export default function InvoicePage() {
  const location  = useLocation();
  const navigate  = useNavigate();
  const printRef  = useRef();
  const { user }  = useAuth();

  const isAdmin = Boolean(user && (
    user.email === 'homenest082026@gmail.com' ||
    user.email === 'echoheaven2026@gmail.com' ||
    user.email === 'jskapil08@gmail.com' ||
    user.mobile?.replace(/\D/g, '').endsWith('9345121988') ||
    user.mobile === '9999999999' ||
    sessionStorage.getItem('admin_authorized') === 'true'
  ));

  const [order,   setOrder]   = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!order);
  const [error,   setError]   = useState(null);

  /* Manually editable Transaction ID / UTR and Delivery Charge */
  const [txnId,         setTxnId]         = useState(location.state?.order?.transaction_id || location.state?.order?.utr_number || '');
  const [deliveryInput, setDeliveryInput] = useState(location.state?.order?.delivery_charge !== undefined && location.state?.order?.delivery_charge !== null ? String(location.state.order.delivery_charge) : '');

  /* Fetch from ?order_id= if no state passed */
  useEffect(() => {
    if (order) {
      setTxnId(order.transaction_id || order.utr_number || '');
      if (order.delivery_charge !== undefined && order.delivery_charge !== null) {
        setDeliveryInput(String(order.delivery_charge));
      }
      return;
    }
    const params = new URLSearchParams(location.search);
    const id = params.get('order_id');
    if (!id) { setError('No order specified.'); setLoading(false); return; }
    getOrderById(id)
      .then(({ data }) => {
        setOrder(data.order);
        setTxnId(data.order?.transaction_id || data.order?.utr_number || '');
        if (data.order?.delivery_charge !== undefined && data.order?.delivery_charge !== null) {
          setDeliveryInput(String(data.order.delivery_charge));
        }
        setLoading(false);
      })
      .catch(() => { setError('Failed to load order.'); setLoading(false); });
  }, []);

  const [downloading, setDownloading] = useState(false);

  const handlePrint = () => window.print();

  const handleDownloadPDF = async () => {
    const el = document.getElementById('invoice-printable');
    if (!el) return;
    setDownloading(true);

    // Hide input borders for canvas capture
    const txnIn = el.querySelector('.inv-txn-input');
    const delIn = el.querySelector('.inv-del-input');
    if (txnIn) txnIn.style.border = 'none';
    if (delIn) delIn.style.border = 'none';

    const opt = {
      margin:       0,
      filename:     `Home_Nest_Invoice_${invNumber}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, logging: false },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    const restoreBorders = () => {
      if (txnIn) txnIn.style.border = '';
      if (delIn) delIn.style.border = '';
      setDownloading(false);
    };

    // Load html2pdf dynamically if not present
    if (!window.html2pdf) {
      await new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.head.appendChild(script);
      });
    }

    if (window.html2pdf) {
      window.html2pdf().set(opt).from(el).save()
        .then(restoreBorders)
        .catch(() => { restoreBorders(); window.print(); });
    } else {
      restoreBorders();
      window.print();
    }
  };

  /* ── Loading / Error ── */
  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'60vh' }}>
      <div className="spinner" />
    </div>
  );
  if (error) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'60vh', gap:16 }}>
      <p style={{ color:'#e53e3e', fontWeight:700 }}>{error}</p>
      <button onClick={() => navigate(-1)} style={btn('#4CAF50')}>Go Back</button>
    </div>
  );

  /* ── Derived data ── */
  const items         = order?.items || [];
  const subtotal      = items.reduce((s, it) => s + it.quantity * parseFloat(it.price || 0), 0);
  const deliveryCharge = parseFloat(deliveryInput || 0);
  const grandTotal    = subtotal + deliveryCharge;
  const invNumber     = generateInvNumber(order?.id, order?.created_at);
  const invDate       = fmtDate(order?.created_at);
  const fullAddress   = [order?.address1, order?.address2, order?.city, order?.district, order?.state, order?.pincode].filter(Boolean).join(', ');
  const paymentStatus = order?.payment_status || (order?.status === 'Pending' ? 'Pending' : 'Paid');
  const paymentMethod = order?.payment_method || 'Online Payment';

  /* ─────────────────────────────────────────────
     Render
  ───────────────────────────────────────────── */
  return (
    <>
      {/* ════ GLOBAL STYLES + PRINT CSS ════ */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');

        @media print {
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            height: 100% !important;
            overflow: hidden !important;
          }
          body * { visibility: hidden !important; }
          #invoice-printable, #invoice-printable * { visibility: visible !important; }
          #invoice-printable {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 210mm !important;
            max-width: 210mm !important;
            height: 297mm !important;
            max-height: 297mm !important;
            padding: 8mm 12mm !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            box-sizing: border-box !important;
            overflow: hidden !important;
            page-break-inside: avoid !important;
            page-break-after: avoid !important;
          }
          .no-print { display: none !important; }
          .inv-txn-input { border: none !important; background: transparent !important; padding: 0 !important; font-size: 10.5px !important; font-weight: 700 !important; color: #212121 !important; outline: none !important; }
          .inv-del-input { border: none !important; background: transparent !important; padding: 0 !important; width: auto !important; font-size: 10.5px !important; font-weight: 700 !important; color: #212121 !important; outline: none !important; text-align: right !important; }
          @page { size: A4 portrait; margin: 0; }
        }

        .inv-root {
          font-family: 'Poppins', sans-serif;
          background: linear-gradient(135deg,#f0f7f0 0%,#faf8f4 100%);
          min-height: 100vh; padding: 28px 16px 60px;
        }
        .inv-actions { max-width: 880px; margin: 0 auto 20px; display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
        .inv-actions-note { font-size: 11px; color: #888; margin-left: auto; }

        /* editable delivery input */
        .inv-del-input {
          font-family: 'Poppins', sans-serif;
          font-size: 10.5px; font-weight: 700; color: #212121;
          background: #fff; border: 1.5px dashed #A5D6A7;
          border-radius: 6px; padding: 2px 6px;
          width: 75px; text-align: right; outline: none;
          transition: border-color .2s;
        }
        .inv-del-input:focus { border-color: #4CAF50; }

        /* A4 card */
        .inv-a4 {
          max-width: 880px; width: 100%; margin: 0 auto;
          background: #fff; border-radius: 18px;
          box-shadow: 0 12px 64px rgba(76,175,80,0.10), 0 2px 16px rgba(0,0,0,0.07);
          padding: 28px 36px 32px; position: relative; overflow: hidden;
        }
        .inv-a4::before {
          content:''; position:absolute; top:0; left:0; right:0; height:7px;
          background: linear-gradient(90deg,#2E7D32 0%,#4CAF50 40%,#A5D6A7 70%,#F5F1E8 100%);
        }
        /* subtle leaf watermark */
        .inv-a4::after {
          content:'HOME NEST'; position:absolute; top:50%; left:50%;
          transform:translate(-50%,-50%) rotate(-32deg);
          font-size:72px; font-weight:800;
          color:rgba(76,175,80,0.035); pointer-events:none;
          white-space:nowrap; z-index:0; letter-spacing:12px;
        }
        .inv-z { position:relative; z-index:1; }

        /* ── Header ── */
        .inv-header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:16px; }
        .inv-logo-wrap { display:flex; align-items:center; gap:12px; }
        .inv-logo { width:68px; height:68px; object-fit:contain; border-radius:12px; }
        .inv-brand { }
        .inv-brand-name { font-size:18px; font-weight:800; color:#1b5e20; letter-spacing:-0.3px; }
        .inv-brand-tag  { font-size:9px; color:#66BB6A; font-weight:600; text-transform:uppercase; letter-spacing:1.2px; margin-bottom:4px; }
        .inv-brand-info { font-size:9px; color:#555; line-height:1.6; }
        .inv-brand-info span { display:block; }

        .inv-title-block { text-align:right; }
        .inv-title { font-size:32px; font-weight:800; color:#4CAF50; letter-spacing:4px; text-transform:uppercase; line-height:1; }
        .inv-meta  { margin-top:8px; display:grid; grid-template-columns:auto auto; gap:2px 14px; text-align:right; }
        .inv-meta-lbl { font-size:8px; text-transform:uppercase; letter-spacing:1px; color:#BDBDBD; font-weight:600; }
        .inv-meta-val { font-size:10.5px; font-weight:700; color:#212121; }

        /* ── Divider ── */
        .inv-hr { height:1.5px; background:linear-gradient(90deg,#C8E6C9,#F5F1E8,#C8E6C9); margin:12px 0; border:none; }

        /* ── 3-col info row ── */
        .inv-row3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:12px; margin-bottom:14px; }
        .inv-box {
          background:#F9FBF9; border-radius:10px; padding:10px 12px;
          border:1.5px solid #E8F5E9; border-left:4px solid #4CAF50;
        }
        .inv-box-ttl { font-size:8px; text-transform:uppercase; letter-spacing:1.2px; color:#4CAF50; font-weight:700; margin-bottom:6px; }
        .inv-box-row { display:flex; justify-content:space-between; gap:6px; margin-bottom:3px; }
        .inv-box-k   { font-size:8.5px; color:#9E9E9E; font-weight:600; white-space:nowrap; }
        .inv-box-v   { font-size:9.5px; color:#212121; font-weight:700; text-align:right; word-break:break-word; max-width:160px; }

        .inv-badge     { display:inline-block; padding:1px 7px; border-radius:20px; font-size:8px; font-weight:700; text-transform:uppercase; letter-spacing:.8px; }
        .inv-badge-paid    { background:#E8F5E9; color:#2E7D32; border:1px solid #A5D6A7; }
        .inv-badge-pending { background:#FFF8E1; color:#F57F17; border:1px solid #FFE082; }

        /* ── Table ── */
        .inv-tbl-wrap { margin-bottom:12px; border-radius:10px; overflow:hidden; border:1.5px solid #E8F5E9; }
        .inv-tbl { width:100%; border-collapse:collapse; }
        .inv-tbl thead tr { background:linear-gradient(135deg,#4CAF50 0%,#388E3C 100%); }
        .inv-tbl thead th { padding:7px 10px; font-size:8px; font-weight:700; color:#fff; text-transform:uppercase; letter-spacing:1.2px; }
        .inv-tbl thead th:first-child { width:5%; text-align:center; }
        .inv-tbl thead th:nth-child(2){ text-align:left; }
        .inv-tbl thead th:nth-child(3),
        .inv-tbl thead th:nth-child(4),
        .inv-tbl thead th:last-child   { text-align:right; width:13%; }
        .inv-tbl tbody tr { border-bottom:1px solid #F1F8E9; }
        .inv-tbl tbody tr:nth-child(even){ background:#FAFFF9; }
        .inv-tbl tbody tr:last-child { border-bottom:none; }
        .inv-tbl td { padding:7px 10px; font-size:9.5px; color:#333; }
        .inv-tbl td:first-child { text-align:center; color:#BDBDBD; font-weight:600; font-size:9px; }
        .inv-tbl td:nth-child(3),
        .inv-tbl td:nth-child(4),
        .inv-tbl td:last-child { text-align:right; font-weight:600; }
        .inv-tbl td:last-child { color:#2E7D32; font-weight:700; }
        .inv-tbl .empty-r td { height:22px; }

        /* ── Summary ── */
        .inv-sum-wrap { display:flex; justify-content:flex-end; margin-bottom:12px; }
        .inv-sum { width:240px; }
        .inv-sum-row { display:flex; justify-content:space-between; padding:3px 0; border-bottom:1px dashed #E0E0E0; }
        .inv-sum-row:last-child { border-bottom:none; }
        .inv-sum-lbl { font-size:9.5px; color:#757575; }
        .inv-sum-val { font-size:9.5px; font-weight:700; color:#212121; }
        .inv-sum-grand {
          background:linear-gradient(135deg,#4CAF50 0%,#2E7D32 100%);
          border-radius:8px; padding:8px 12px; margin-top:5px;
          display:flex; justify-content:space-between; align-items:center;
        }
        .inv-sum-grand span:first-child { font-size:9.5px; color:#fff; font-weight:700; text-transform:uppercase; letter-spacing:1px; }
        .inv-sum-grand span:last-child  { font-size:15px; color:#fff; font-weight:800; }

        /* ── Payment details ── */
        .inv-pay-box {
          background:#F9F5EE; border-radius:10px; padding:10px 14px;
          border:1.5px solid #D7CCC8; margin-bottom:12px;
          display:grid; grid-template-columns:1fr 1fr 1fr; gap:12px;
        }
        .inv-pay-lbl { font-size:8px; text-transform:uppercase; letter-spacing:1px; color:#9E9E9E; font-weight:700; margin-bottom:3px; }
        .inv-pay-val { font-size:10px; font-weight:700; color:#212121; word-break:break-word; }

        /* editable txn input */
        .inv-txn-input {
          font-family:'Poppins',sans-serif;
          font-size:10.5px; font-weight:700; color:#212121;
          background:#fff; border:1.5px dashed #A5D6A7;
          border-radius:6px; padding:2px 6px;
          width:100%; outline:none;
          transition:border-color .2s;
        }
        .inv-txn-input:focus { border-color:#4CAF50; }
        .inv-txn-hint { font-size:8px; color:#9E9E9E; margin-top:2px; }

        /* ── Terms ── */
        .inv-terms {
          background:#F9FBF9; border-radius:10px; padding:8px 12px;
          border:1.5px solid #C8E6C9; margin-bottom:14px;
        }
        .inv-terms-ttl { font-size:8px; text-transform:uppercase; letter-spacing:1.2px; color:#4CAF50; font-weight:700; margin-bottom:5px; }
        .inv-terms ul { list-style:none; padding:0; margin:0; }
        .inv-terms li { font-size:8.5px; color:#757575; line-height:1.5; padding:1px 0 1px 12px; position:relative; }
        .inv-terms li::before { content:'●'; position:absolute; left:0; color:#81C784; font-size:5px; top:5px; }

        /* ── Footer ── */
        .inv-footer { display:flex; justify-content:space-between; align-items:flex-end; border-top:1.5px dashed #C8E6C9; padding-top:10px; }
        .inv-thank-msg { font-size:12px; font-weight:800; color:#2E7D32; margin-bottom:2px; }
        .inv-thank-sub { font-size:8px; color:#9E9E9E; }

        .inv-sig-box { text-align:center; }
        .inv-sig-stamp-wrap {
          display:flex; flex-direction:column; align-items:center; margin-bottom:2px;
        }
        .inv-sig-stamp {
          width:95px; height:95px; object-fit:contain; display:block; margin:0 auto;
        }
        .inv-sig-img { display:none; }
        .inv-sig-line { width:140px; border-top:1.5px solid #BDBDBD; margin:0 auto 4px; }
        .inv-sig-lbl  { font-size:8px; color:#9E9E9E; font-weight:600; text-transform:uppercase; letter-spacing:1px; }
        .inv-sig-name { font-size:9px; font-weight:700; color:#333; margin-top:1px; }
      `}</style>

      {/* ════ ACTION BAR (screen only) ════ */}
      <div className="inv-root no-print" style={{ paddingBottom: 0 }}>
        <div className="inv-actions no-print">
          <button onClick={() => navigate(-1)} style={btn('#666')}>← Back</button>
          <button onClick={handleDownloadPDF} disabled={downloading} style={btn('#2E7D32')}>
            {downloading ? '⏳ Generating PDF...' : '📥 Download PDF'}
          </button>
          <button onClick={handlePrint} style={btn('#4CAF50')}>🖨️ Print</button>
          <span className="inv-actions-note">
            {isAdmin ? '✏️ Admin Mode: Type Delivery Charges & Txn ID below before saving' : '🌿 Home Nest Official Invoice'}
          </span>
        </div>
      </div>

      {/* ════ A4 INVOICE ════ */}
      <div className="inv-root" style={{ paddingTop: 0 }}>
        <div id="invoice-printable" ref={printRef} className="inv-a4">

          {/* ── Header ── */}
          <div className="inv-z inv-header">
            {/* Left: Logo + Brand */}
            <div className="inv-logo-wrap">
              <img
                src="/Home Nest.png"
                alt="Home Nest Logo"
                className="inv-logo"
                onError={(e) => { e.target.style.display='none'; }}
              />
              <div className="inv-brand">
                <div className="inv-brand-name">Home Nest</div>
                <div className="inv-brand-tag">Homemade &amp; Natural Products</div>
                <div className="inv-brand-info">
                  <span>📍 241, East Permanur, Anna Park Backside,</span>
                  <span style={{ paddingLeft: 16 }}>Salem - 636 007, Tamil Nadu, India</span>
                  <span>📞 +91 93451 21988</span>
                  <span>✉️ homenest082026@gmail.com</span>
                  <span>🌐 www.home-nest.co.in</span>
                </div>
              </div>
            </div>

            {/* Right: Title */}
            <div className="inv-title-block">
              <div className="inv-title">Invoice</div>
              <div className="inv-meta">
                <span className="inv-meta-lbl">Invoice No.</span>
                <span className="inv-meta-val">{invNumber}</span>
                <span className="inv-meta-lbl">Date</span>
                <span className="inv-meta-val">{invDate}</span>
                <span className="inv-meta-lbl">Order ID</span>
                <span className="inv-meta-val">#{order?.id}</span>
              </div>
            </div>
          </div>

          <hr className="inv-hr inv-z" />

          {/* ── 3-col Info ── */}
          <div className="inv-z inv-row3">
            {/* Invoice Details */}
            <div className="inv-box">
              <div className="inv-box-ttl">Invoice Details</div>
              <div className="inv-box-row"><span className="inv-box-k">Invoice No.</span><span className="inv-box-v">{invNumber}</span></div>
              <div className="inv-box-row"><span className="inv-box-k">Date</span><span className="inv-box-v">{invDate}</span></div>
              <div className="inv-box-row"><span className="inv-box-k">Order ID</span><span className="inv-box-v">#{order?.id}</span></div>
              <div className="inv-box-row"><span className="inv-box-k">Payment</span><span className="inv-box-v">{paymentMethod}</span></div>
              <div className="inv-box-row" style={{ marginTop: 5 }}>
                <span className="inv-box-k">Status</span>
                <span className={`inv-badge ${paymentStatus === 'Paid' ? 'inv-badge-paid' : 'inv-badge-pending'}`}>
                  {paymentStatus}
                </span>
              </div>
            </div>

            {/* Bill To */}
            <div className="inv-box">
              <div className="inv-box-ttl">Bill To</div>
              <div style={{ fontSize:12, fontWeight:700, color:'#212121', marginBottom:5 }}>{order?.full_name || '—'}</div>
              <div style={{ fontSize:9.5, color:'#555', lineHeight:1.75 }}>
                <div>📞 {order?.mobile || '—'}</div>
                <div style={{ marginTop:4 }}>📍 {fullAddress || '—'}</div>
                {order?.landmark && <div>Landmark: {order.landmark}</div>}
              </div>
            </div>

            {/* From */}
            <div className="inv-box">
              <div className="inv-box-ttl">From (Seller)</div>
              <div style={{ fontSize:12, fontWeight:700, color:'#212121', marginBottom:5 }}>Home Nest</div>
              <div style={{ fontSize:9.5, color:'#555', lineHeight:1.75 }}>
                <div>📞 +91 93451 21988</div>
                <div>✉️ homenest082026@gmail.com</div>
                <div>🌐 www.home-nest.co.in</div>
                <div style={{ marginTop:4 }}>📍 241, East Permanur, Anna Park Backside,<br />Salem - 636 007, Tamil Nadu, India</div>
              </div>
            </div>
          </div>

          {/* ── Product Table ── */}
          <div className="inv-z inv-tbl-wrap">
            <table className="inv-tbl">
              <thead>
                <tr>
                  <th>S.No</th>
                  <th style={{ textAlign:'left' }}>Product Name</th>
                  <th style={{ textAlign:'right' }}>Qty</th>
                  <th style={{ textAlign:'right' }}>Unit Price</th>
                  <th style={{ textAlign:'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, idx) => (
                  <tr key={it.id || idx}>
                    <td>{idx + 1}</td>
                    <td style={{ textAlign:'left', fontWeight:600, color:'#212121' }}>{it.name}</td>
                    <td>{it.quantity}</td>
                    <td>₹{fmt(it.price)}</td>
                    <td>₹{fmt(it.quantity * parseFloat(it.price || 0))}</td>
                  </tr>
                ))}
                {/* Empty rows if items < 2 */}
                {Array.from({ length: Math.max(0, 2 - items.length) }).map((_, i) => (
                  <tr key={`e-${i}`} className="empty-r">
                    <td /><td /><td /><td /><td />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ── Summary ── */}
          <div className="inv-z inv-sum-wrap">
            <div className="inv-sum">
              <div className="inv-sum-row">
                <span className="inv-sum-lbl">Subtotal</span>
                <span className="inv-sum-val">₹{fmt(subtotal)}</span>
              </div>
              <div className="inv-sum-row" style={{ alignItems: 'center' }}>
                <span className="inv-sum-lbl">Delivery Charges</span>
                <span className="inv-sum-val">
                  {isAdmin ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                      ₹
                      <input
                        type="number"
                        min="0"
                        step="any"
                        className="inv-del-input"
                        value={deliveryInput}
                        onChange={(e) => setDeliveryInput(e.target.value)}
                        placeholder="0"
                      />
                    </span>
                  ) : (
                    deliveryCharge > 0 ? `₹${fmt(deliveryCharge)}` : '—'
                  )}
                </span>
              </div>
              <div className="inv-sum-grand">
                <span>Grand Total</span>
                <span>₹{fmt(grandTotal)}</span>
              </div>
            </div>
          </div>

          {/* ── Payment Details ── */}
          <div className="inv-z inv-pay-box">
            {/* Amount */}
            <div>
              <div className="inv-pay-lbl">Payment Received</div>
              <div className="inv-pay-val">₹{fmt(grandTotal)}</div>
            </div>

            {/* Transaction ID */}
            <div>
              <div className="inv-pay-lbl">Transaction ID / UTR No.</div>
              {isAdmin ? (
                <>
                  <input
                    type="text"
                    className="inv-txn-input"
                    value={txnId}
                    onChange={(e) => setTxnId(e.target.value)}
                    placeholder="Enter UTR / Txn ID"
                    maxLength={50}
                  />
                  <div className="inv-txn-hint no-print">✏️ Type here before saving</div>
                </>
              ) : (
                <div className="inv-pay-val">{txnId || '—'}</div>
              )}
            </div>

            {/* Date */}
            <div>
              <div className="inv-pay-lbl">Payment Date</div>
              <div className="inv-pay-val">{order?.payment_date ? fmtDate(order.payment_date) : invDate}</div>
            </div>
          </div>

          {/* ── Terms & Conditions ── */}
          <div className="inv-z inv-terms">
            <div className="inv-terms-ttl">Terms &amp; Conditions</div>
            <ul>
              <li>100% advance payment is required for all orders.</li>
              <li>Orders will be confirmed and processed only after full payment has been received.</li>
              <li>Delivery timelines begin after payment confirmation.</li>
              <li>Handmade products may have slight variations in appearance.</li>
              <li>Please verify your delivery address and contact details before making payment.</li>
              <li>Products once sold cannot be returned or exchanged unless damaged during transit.</li>
            </ul>
          </div>

          {/* ── Footer ── */}
          <div className="inv-z inv-footer">
            {/* Thank You message */}
            <div>
              <div className="inv-thank-msg">🌿 Thank You for Choosing Home Nest!</div>
              <div className="inv-thank-sub">We appreciate your trust in our homemade &amp; natural products.</div>
            </div>

            {/* Signature — official Home Nest stamp */}
            <div className="inv-sig-box">
              <div className="inv-sig-stamp-wrap">
                <img
                  src="/hn-signature.png"
                  alt="Home Nest Authorized Signature"
                  className="inv-sig-stamp"
                  onError={(e) => { e.target.style.display='none'; }}
                />
              </div>
            </div>
          </div>

        </div>{/* end inv-a4 */}
      </div>
    </>
  );
}

/* ── tiny inline button helper ── */
function btn(bg) {
  return {
    background: bg, color: '#fff', border: 'none', borderRadius: 10,
    padding: '10px 22px', fontWeight: 700, fontSize: 13, cursor: 'pointer',
    fontFamily: 'Poppins, sans-serif', letterSpacing: 0.3,
    boxShadow: '0 2px 10px rgba(0,0,0,0.14)',
  };
}
