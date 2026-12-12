import React from 'react';
import { MapPin, Phone, Mail } from 'lucide-react';

export interface ShivLetterheadProps {
  refNo: string;
  date?: string | Date;
  documentTitle?: string;
  children: React.ReactNode;
}

export function formatLetterheadDateParts(input?: string | Date): { dd: string; mm: string; yyyy: string } {
  const parsed = input ? new Date(input) : new Date();
  const valid = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  return {
    dd: String(valid.getDate()).padStart(2, '0'),
    mm: String(valid.getMonth() + 1).padStart(2, '0'),
    yyyy: String(valid.getFullYear()),
  };
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const ShivLetterhead: React.FC<ShivLetterheadProps> = ({
  refNo,
  date,
  documentTitle,
  children,
}) => {
  const { dd, mm, yyyy } = formatLetterheadDateParts(date);

  return (
    <div
      className="shiv-letterhead-sheet"
      style={{
        position: 'relative',
        background: 'linear-gradient(180deg, #E8F3FC 0%, #F7FBFF 32%, #FFFFFF 68%, #EBF5FD 100%)',
        border: '1px solid #C5DDF0',
        borderRadius: '8px',
        padding: '22px 26px 18px',
        color: '#0F172A',
        fontFamily: 'var(--font-sans)',
        overflow: 'hidden',
      }}
    >
      {/* Centered Faint Watermark */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <img
          src="/my-logo.png"
          alt=""
          style={{
            width: '72%',
            maxWidth: '420px',
            opacity: 0.075,
            filter: 'saturate(0.8)',
            userSelect: 'none',
          }}
        />
      </div>

      {/* Content above watermark */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header Row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '16px',
            flexWrap: 'wrap',
            paddingBottom: '10px',
          }}
        >
          {/* Left Logo & Address */}
          <div style={{ maxWidth: '330px', textAlign: 'center' }}>
            <img
              src="/my-logo.png"
              alt="Shiv Hospital Pvt. Ltd."
              style={{ width: '100%', maxWidth: '305px', height: 'auto', margin: '0 auto 2px' }}
            />
            <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#1E293B', lineHeight: 1.35 }}>
              Brindawan Municipality-6 Harasaha (Rautahat)
            </div>
            <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#1E293B', lineHeight: 1.35 }}>
              Rautahat Nepal &nbsp; Mo:-9821176872
            </div>
          </div>

          {/* Right Contact & PAN */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '10.5px', color: '#1E3A5F', minWidth: '185px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '7px' }}>
              <span style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#144282', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                <MapPin size={10} />
              </span>
              <span style={{ lineHeight: 1.3 }}>
                Brindaban-6 Harasaha,<br />Rautahat, Nepal
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <span style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#144282', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Phone size={10} />
              </span>
              <span>+977-9821176872</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <span style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#144282', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Mail size={10} />
              </span>
              <span>shivhospital459@gmail.com</span>
            </div>
            <div style={{ textAlign: 'right', fontWeight: 800, fontSize: '11.5px', color: '#0F2A56', marginTop: '4px' }}>
              PAN No: 609897560
            </div>
          </div>
        </div>

        {/* Cyan Divider */}
        <div style={{ height: '2.5px', background: '#009CE0', margin: '2px 0 8px' }} />

        {/* Ref. No. (Left) & Date Over Right Slots */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
            fontSize: '12px',
            color: '#0F2A56',
            marginBottom: '14px',
          }}
        >
          <div>
            Ref. No.: <strong style={{ fontFamily: 'monospace', color: '#0F172A' }}>{refNo}</strong>
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: '4px', fontWeight: 600 }}>
            <span>Date:</span>
            <span style={{ borderBottom: '1.5px solid #144282', minWidth: '28px', textAlign: 'center', fontWeight: 700, color: '#0F172A', padding: '0 2px' }}>
              {dd}
            </span>
            <span>/</span>
            <span style={{ borderBottom: '1.5px solid #144282', minWidth: '28px', textAlign: 'center', fontWeight: 700, color: '#0F172A', padding: '0 2px' }}>
              {mm}
            </span>
            <span>/</span>
            <span style={{ borderBottom: '1.5px solid #144282', minWidth: '46px', textAlign: 'center', fontWeight: 700, color: '#0F172A', padding: '0 2px' }}>
              {yyyy}
            </span>
          </div>
        </div>

        {documentTitle && (
          <div style={{ textAlign: 'center', marginBottom: '12px' }}>
            <span
              style={{
                display: 'inline-block',
                fontSize: '12px',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#144282',
                borderBottom: '1.5px solid #009CE0',
                paddingBottom: '2px',
              }}
            >
              {documentTitle}
            </span>
          </div>
        )}

        {/* Document Body */}
        <div style={{ minHeight: '140px' }}>{children}</div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginTop: '22px',
            paddingTop: '6px',
          }}
        >
          <div style={{ flex: 1, height: '2px', background: '#009CE0' }} />
          <div
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontStyle: 'italic',
              fontWeight: 700,
              fontSize: '13.5px',
              color: '#1659B8',
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            Dedicated Towards your Health
          </div>
          <div style={{ flex: 1, height: '2px', background: '#009CE0' }} />
        </div>
      </div>
    </div>
  );
};

export interface PrintLetterheadOptions {
  title: string;
  refNo: string;
  date?: string | Date;
  documentTitle?: string;
  bodyHtml: string;
}

export function printShivLetterhead(options: PrintLetterheadOptions): void {
  const { dd, mm, yyyy } = formatLetterheadDateParts(options.date);
  const logoUrl = `${window.location.origin}/my-logo.png`;

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(options.title)}</title>
  <style>
    @page {
      size: A4;
      margin: 10mm;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      font-family: 'Segoe UI', Arial, sans-serif;
      color: #0F172A;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet {
      position: relative;
      width: 100%;
      min-height: 274mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 10mm 12mm 9mm;
      background: linear-gradient(180deg, #E8F3FC 0%, #F7FBFF 30%, #FFFFFF 68%, #EBF5FD 100%);
      border: 1px solid #C5DDF0;
    }
    .watermark {
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      z-index: 0;
    }
    .watermark img {
      width: 68%;
      max-width: 460px;
      opacity: 0.08;
    }
    .content-wrap {
      position: relative;
      z-index: 1;
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .hdr {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      padding-bottom: 8px;
    }
    .hdr-left {
      width: 58%;
      text-align: center;
    }
    .hdr-left img {
      width: 100%;
      max-width: 340px;
      height: auto;
      display: block;
      margin: 0 auto 3px;
    }
    .hdr-sub {
      font-size: 11px;
      font-weight: 700;
      color: #1E293B;
      line-height: 1.35;
    }
    .hdr-right {
      width: 38%;
      font-size: 11px;
      color: #144282;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .c-row {
      display: flex;
      align-items: flex-start;
      gap: 7px;
      line-height: 1.3;
    }
    .c-icon {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: #144282;
      color: #fff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      flex-shrink: 0;
    }
    .pan {
      text-align: right;
      font-weight: 800;
      font-size: 12px;
      color: #0F2A56;
      margin-top: 4px;
    }
    .rule {
      height: 2.5px;
      background: #009CE0;
      margin: 2px 0 9px;
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12.5px;
      color: #0F2A56;
      margin-bottom: 14px;
    }
    .date-slots {
      display: inline-flex;
      align-items: baseline;
      gap: 4px;
      font-weight: 600;
    }
    .date-slot {
      border-bottom: 1.5px solid #144282;
      min-width: 28px;
      text-align: center;
      font-weight: 700;
      color: #0F172A;
      padding: 0 3px;
    }
    .date-slot.yr {
      min-width: 48px;
    }
    .doc-title {
      text-align: center;
      margin: 0 0 14px;
    }
    .doc-title span {
      display: inline-block;
      font-size: 13px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #144282;
      border-bottom: 1.5px solid #009CE0;
      padding-bottom: 2px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      margin: 8px 0 12px;
    }
    th, td {
      border: 1px solid #CBD5E1;
      padding: 6px 8px;
      text-align: left;
    }
    th {
      background: #E0F2FE;
      color: #0F2A56;
      font-size: 11px;
      text-transform: uppercase;
    }
    .num { text-align: right; }
    .ctr { text-align: center; }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-bottom: 14px;
    }
    .kpi-box {
      border: 1px solid #BFDBFE;
      background: rgba(255,255,255,0.85);
      border-radius: 6px;
      padding: 8px 10px;
    }
    .kpi-lbl { font-size: 10px; text-transform: uppercase; color: #475569; font-weight: 700; }
    .kpi-val { font-size: 16px; font-weight: 800; color: #0F172A; margin-top: 3px; }
    .totals {
      margin-left: auto;
      width: 280px;
      font-size: 12px;
      border: 1px solid #BFDBFE;
      background: rgba(255,255,255,0.9);
      padding: 10px 12px;
      border-radius: 6px;
    }
    .tot-row { display: flex; justify-content: space-between; margin-bottom: 4px; }
    .tot-grand {
      border-top: 1.5px solid #009CE0;
      margin-top: 6px;
      padding-top: 6px;
      font-size: 14px;
      font-weight: 800;
      color: #144282;
    }
    .ftr {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: 12px;
      margin-top: 18px;
    }
    .ftr-line { flex: 1; height: 2px; background: #009CE0; }
    .ftr-text {
      font-family: Georgia, 'Times New Roman', serif;
      font-style: italic;
      font-weight: 700;
      font-size: 14px;
      color: #1659B8;
      white-space: nowrap;
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="watermark"><img src="${logoUrl}" alt="" /></div>
    <div class="content-wrap">
      <div class="hdr">
        <div class="hdr-left">
          <img src="${logoUrl}" alt="Shiv Hospital Pvt. Ltd." />
          <div class="hdr-sub">Brindawan Municipality-6 Harasaha (Rautahat)</div>
          <div class="hdr-sub">Rautahat Nepal &nbsp; Mo:-9821176872</div>
        </div>
        <div class="hdr-right">
          <div class="c-row"><span class="c-icon">&#128205;</span><span>Brindaban-6 Harasaha,<br/>Rautahat, Nepal</span></div>
          <div class="c-row"><span class="c-icon">&#128222;</span><span>+977-9821176872</span></div>
          <div class="c-row"><span class="c-icon">&#9993;</span><span>shivhospital459@gmail.com</span></div>
          <div class="pan">PAN No: 609897560</div>
        </div>
      </div>
      <div class="rule"></div>
      <div class="meta-row">
        <div>Ref. No.: <strong>${escapeHtml(options.refNo)}</strong></div>
        <div class="date-slots">
          <span>Date:</span>
          <span class="date-slot">${dd}</span>
          <span>/</span>
          <span class="date-slot">${mm}</span>
          <span>/</span>
          <span class="date-slot yr">${yyyy}</span>
        </div>
      </div>
      ${options.documentTitle ? `<div class="doc-title"><span>${escapeHtml(options.documentTitle)}</span></div>` : ''}
      ${options.bodyHtml}
    </div>
    <div class="ftr">
      <div class="ftr-line"></div>
      <div class="ftr-text">Dedicated Towards your Health</div>
      <div class="ftr-line"></div>
    </div>
  </div>
  <script>
    window.addEventListener('load', function () {
      setTimeout(function () {
        window.focus();
        window.print();
      }, 250);
    });
  </script>
</body>
</html>`;

  const printWin = window.open('', '_blank', 'width=900,height=950');
  if (printWin) {
    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
    return;
  }

  // Fallback hidden iframe if popup blocker prevents window.open
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow?.document;
  if (doc) {
    doc.open();
    doc.write(html);
    doc.close();
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => document.body.removeChild(iframe), 2000);
    }, 350);
  }
}
