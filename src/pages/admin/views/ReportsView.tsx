import React, { useState } from 'react';
import { TrendingUp, BarChart2, DollarSign, Activity, Users, Printer, Eye, X } from 'lucide-react';
import { ShivLetterhead, printShivLetterhead, escapeHtml } from '../../../components/ShivLetterhead';

export const ReportsView: React.FC = () => {
  const [showPreview, setShowPreview] = useState(false);

  const departmentRevenue = [
    { name: 'Cardiology', revenue: 420000, patients: 142, share: 32 },
    { name: 'Orthopedics', revenue: 310000, patients: 98, share: 24 },
    { name: 'Emergency & ICU', revenue: 260000, patients: 185, share: 20 },
    { name: 'Neurology', revenue: 180000, patients: 64, share: 14 },
    { name: 'Primary Care & Pediatrics', revenue: 130000, patients: 210, share: 10 },
  ];

  const today = new Date();
  const reportRefNo = `SH/RPT/${today.getFullYear()}/${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;

  const handlePrintReport = () => {
    const rows = departmentRevenue
      .map(
        (d) => `<tr>
          <td><strong>${escapeHtml(d.name)}</strong></td>
          <td class="ctr">${d.patients}</td>
          <td class="num">₹${d.revenue.toLocaleString()}</td>
          <td class="num">${d.share}%</td>
        </tr>`
      )
      .join('');

    printShivLetterhead({
      title: 'Shiv Hospital - Clinical & Financial Summary Report',
      refNo: reportRefNo,
      date: today,
      documentTitle: 'HOSPITAL EXECUTIVE ANALYTICS & CLINICAL SUMMARY REPORT',
      bodyHtml: `
        <div class="kpi-grid">
          <div class="kpi-box"><div class="kpi-lbl">Monthly Gross Revenue</div><div class="kpi-val">₹13,00,000</div></div>
          <div class="kpi-box"><div class="kpi-lbl">Monthly Patient Census</div><div class="kpi-val">699 Patients</div></div>
          <div class="kpi-box"><div class="kpi-lbl">Avg Length of Stay</div><div class="kpi-val">3.4 Days</div></div>
          <div class="kpi-box"><div class="kpi-lbl">Satisfaction Index</div><div class="kpi-val">98.2%</div></div>
        </div>
        <h4 style="margin:10px 0 6px;font-size:12.5px;color:#144282;">Departmental Revenue & Throughput Analysis</h4>
        <table>
          <thead><tr><th>Department</th><th class="ctr">Patients</th><th class="num">Revenue (₹)</th><th class="num">Share</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      `,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={22} color="var(--brand-teal)" />
            Hospital Reports, Analytics & Executive BI
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Financial reconciliations, departmental patient census, average length of stay (ALOS), and hospital KPIs
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button onClick={() => setShowPreview(true)} className="btn btn-outline" style={{ padding: '8px 14px', fontSize: '13px' }}>
            <Eye size={15} /> Preview Letterhead
          </button>
          <button
            onClick={handlePrintReport}
            className="btn btn-primary"
            style={{ padding: '8px 16px', fontSize: '13px' }}
          >
            <Printer size={15} /> Print Official Summary
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px' }}>
        <div className="card" style={{ padding: '18px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--gray-500)', fontWeight: 600 }}>Monthly Gross Revenue</span>
            <DollarSign size={18} color="var(--success)" />
          </div>
          <p style={{ fontSize: '26px', fontWeight: 800, margin: '8px 0 2px', color: 'var(--gray-900)' }}>₹13,00,000</p>
          <span style={{ fontSize: '12px', color: 'var(--success)' }}>+14.2% vs previous cycle</span>
        </div>

        <div className="card" style={{ padding: '18px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--gray-500)', fontWeight: 600 }}>Monthly Patient Census</span>
            <Users size={18} color="var(--brand-teal)" />
          </div>
          <p style={{ fontSize: '26px', fontWeight: 800, margin: '8px 0 2px', color: 'var(--gray-900)' }}>699 Patients</p>
          <span style={{ fontSize: '12px', color: 'var(--brand-teal)' }}>Outpatient + Inpatient admissions</span>
        </div>

        <div className="card" style={{ padding: '18px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--gray-500)', fontWeight: 600 }}>Average Length of Stay</span>
            <Activity size={18} color="var(--warning)" />
          </div>
          <p style={{ fontSize: '26px', fontWeight: 800, margin: '8px 0 2px', color: 'var(--gray-900)' }}>3.4 Days</p>
          <span style={{ fontSize: '12px', color: 'var(--gray-500)' }}>Optimized discharge cycle</span>
        </div>

        <div className="card" style={{ padding: '18px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--gray-500)', fontWeight: 600 }}>Patient Satisfaction Index</span>
            <TrendingUp size={18} color="var(--success)" />
          </div>
          <p style={{ fontSize: '26px', fontWeight: 800, margin: '8px 0 2px', color: 'var(--gray-900)' }}>98.2%</p>
          <span style={{ fontSize: '12px', color: 'var(--success)' }}>Based on verified reviews</span>
        </div>
      </div>

      {/* Department Breakdown */}
      <div className="card" style={{ padding: '24px', border: '1px solid var(--gray-200)', background: '#fff' }}>
        <h4 style={{ margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BarChart2 size={18} color="var(--brand-teal)" />
          Departmental Revenue & Throughput Analysis
        </h4>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {departmentRevenue.map((d) => (
            <div key={d.name}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                <strong style={{ color: 'var(--gray-900)' }}>{d.name}</strong>
                <span style={{ color: 'var(--gray-600)' }}>
                  ₹{d.revenue.toLocaleString()} · {d.patients} patients ({d.share}%)
                </span>
              </div>
              <div style={{ height: '8px', background: 'var(--gray-100)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${d.share * 2.5}%`,
                    height: '100%',
                    background: 'var(--brand-teal)',
                    borderRadius: 'var(--radius-full)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Letterhead Preview Modal */}
      {showPreview && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div className="card" style={{ width: '780px', maxWidth: '100%', maxHeight: '92vh', overflowY: 'auto', padding: '20px', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h4 style={{ margin: 0 }}>Official Report Preview</h4>
              <button onClick={() => setShowPreview(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-500)' }}>
                <X size={18} />
              </button>
            </div>
            <ShivLetterhead
              refNo={reportRefNo}
              date={today}
              documentTitle="HOSPITAL EXECUTIVE ANALYTICS & CLINICAL SUMMARY REPORT"
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '14px' }}>
                <div style={{ padding: '8px', background: 'rgba(255,255,255,0.85)', border: '1px solid #BFDBFE', borderRadius: '6px' }}>
                  <div style={{ fontSize: '10px', color: '#475569', fontWeight: 700 }}>MONTHLY REVENUE</div>
                  <div style={{ fontSize: '16px', fontWeight: 800 }}>₹13,00,000</div>
                </div>
                <div style={{ padding: '8px', background: 'rgba(255,255,255,0.85)', border: '1px solid #BFDBFE', borderRadius: '6px' }}>
                  <div style={{ fontSize: '10px', color: '#475569', fontWeight: 700 }}>PATIENT CENSUS</div>
                  <div style={{ fontSize: '16px', fontWeight: 800 }}>699 Patients</div>
                </div>
                <div style={{ padding: '8px', background: 'rgba(255,255,255,0.85)', border: '1px solid #BFDBFE', borderRadius: '6px' }}>
                  <div style={{ fontSize: '10px', color: '#475569', fontWeight: 700 }}>AVG STAY (ALOS)</div>
                  <div style={{ fontSize: '16px', fontWeight: 800 }}>3.4 Days</div>
                </div>
                <div style={{ padding: '8px', background: 'rgba(255,255,255,0.85)', border: '1px solid #BFDBFE', borderRadius: '6px' }}>
                  <div style={{ fontSize: '10px', color: '#475569', fontWeight: 700 }}>SATISFACTION</div>
                  <div style={{ fontSize: '16px', fontWeight: 800 }}>98.2%</div>
                </div>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', background: 'rgba(255,255,255,0.85)' }}>
                <thead>
                  <tr style={{ background: '#E0F2FE', color: '#0F2A56' }}>
                    <th style={{ padding: '7px 8px', border: '1px solid #CBD5E1', textAlign: 'left' }}>Department</th>
                    <th style={{ padding: '7px 8px', border: '1px solid #CBD5E1', textAlign: 'center' }}>Patients</th>
                    <th style={{ padding: '7px 8px', border: '1px solid #CBD5E1', textAlign: 'right' }}>Revenue (₹)</th>
                    <th style={{ padding: '7px 8px', border: '1px solid #CBD5E1', textAlign: 'right' }}>Share</th>
                  </tr>
                </thead>
                <tbody>
                  {departmentRevenue.map((d) => (
                    <tr key={d.name}>
                      <td style={{ padding: '6px 8px', border: '1px solid #CBD5E1', fontWeight: 600 }}>{d.name}</td>
                      <td style={{ padding: '6px 8px', border: '1px solid #CBD5E1', textAlign: 'center' }}>{d.patients}</td>
                      <td style={{ padding: '6px 8px', border: '1px solid #CBD5E1', textAlign: 'right' }}>₹{d.revenue.toLocaleString()}</td>
                      <td style={{ padding: '6px 8px', border: '1px solid #CBD5E1', textAlign: 'right' }}>{d.share}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ShivLetterhead>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '14px' }}>
              <button onClick={handlePrintReport} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '12.5px' }}>
                <Printer size={14} /> Print Official Summary
              </button>
              <button onClick={() => setShowPreview(false)} className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '12.5px' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
