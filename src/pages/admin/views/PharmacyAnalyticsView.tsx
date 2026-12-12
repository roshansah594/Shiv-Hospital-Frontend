import React from 'react';
import { BarChart3, TrendingUp, Package, AlertTriangle, Banknote, RefreshCw, ClipboardList, Printer } from 'lucide-react';
import type { PharmacyAnalytics } from '../../../api/pharmacy';
import type { AdminTabId } from '../types';
import { printShivLetterhead, escapeHtml } from '../../../components/ShivLetterhead';

interface PharmacyAnalyticsViewProps {
  analytics: PharmacyAnalytics | null;
  onRefresh: () => void;
  onNavigate?: (tab: AdminTabId) => void;
}

export const PharmacyAnalyticsView: React.FC<PharmacyAnalyticsViewProps> = ({
  analytics,
  onRefresh,
  onNavigate,
}) => {
  const data = analytics || {
    todayRevenue: 0,
    todayOrders: 0,
    monthlyRevenue: 0,
    monthlyOrders: 0,
    totalSkus: 0,
    lowStockCount: 0,
    expiringSoonCount: 0,
    expiredCount: 0,
    expiringValueAtRisk: 0,
    costValuation: 0,
    retailValuation: 0,
    pendingRxCount: 0,
    totalCreditReceivable: 0,
    paymentBreakdown: [],
    topMedicines: [],
    dailyTrend: [],
  };

  const maxDailyRev = Math.max(1, ...data.dailyTrend.map((d) => d.revenue));
  const maxMedRev = Math.max(1, ...data.topMedicines.map((m) => m.revenue));
  const totalPaymentRev = Math.max(1, data.paymentBreakdown.reduce((s, p) => s + p.amount, 0));

  const handlePrintAnalytics = () => {
    const now = new Date();
    const refNo = `SH/PHM-ANA/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const topRows = data.topMedicines.length
      ? data.topMedicines
          .map(
            (m, i) => `<tr>
              <td class="ctr">${i + 1}</td>
              <td>${escapeHtml(m.name)}</td>
              <td class="num">${m.quantity}</td>
              <td class="num"><strong>₹${m.revenue.toFixed(2)}</strong></td>
            </tr>`
          )
          .join('')
      : '<tr><td colspan="4" class="ctr">No dispensed sales data in the last 30 days.</td></tr>';

    const pmRows = data.paymentBreakdown.length
      ? data.paymentBreakdown
          .map(
            (pm) => `<tr>
              <td><strong>${escapeHtml(pm.method)}</strong></td>
              <td class="ctr">${pm.count}</td>
              <td class="num"><strong>₹${pm.amount.toFixed(2)}</strong></td>
            </tr>`
          )
          .join('')
      : '<tr><td colspan="3" class="ctr">No payment breakdown available.</td></tr>';

    printShivLetterhead({
      title: 'Shiv Hospital - Pharmacy Analytics Report',
      refNo,
      date: now,
      documentTitle: 'PHARMACY ANALYTICS & INVENTORY VALUATION REPORT',
      bodyHtml: `
        <div class="kpi-grid">
          <div class="kpi-box"><div class="kpi-lbl">Today's POS Sales</div><div class="kpi-val">₹${data.todayRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div></div>
          <div class="kpi-box"><div class="kpi-lbl">30-Day Revenue</div><div class="kpi-val">₹${data.monthlyRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div></div>
          <div class="kpi-box"><div class="kpi-lbl">Retail Valuation</div><div class="kpi-val">₹${data.retailValuation.toLocaleString()}</div></div>
          <div class="kpi-box"><div class="kpi-lbl">Khata Receivable</div><div class="kpi-val">₹${data.totalCreditReceivable.toFixed(2)}</div></div>
        </div>
        <div style="font-size:12px;margin-bottom:10px;padding:8px 10px;background:rgba(255,255,255,0.85);border:1px solid #BFDBFE;border-radius:6px;">
          Active Catalog SKUs: <strong>${data.totalSkus}</strong> · Inventory Cost Value: <strong>₹${data.costValuation.toLocaleString()}</strong> · Low Stock SKUs: <strong>${data.lowStockCount}</strong> · Expiring/Expired Batches: <strong>${data.expiringSoonCount + data.expiredCount}</strong> (Risk: ₹${data.expiringValueAtRisk.toLocaleString()}) · Pending Rx: <strong>${data.pendingRxCount}</strong>
        </div>
        <h4 style="margin:10px 0 4px;font-size:12.5px;color:#144282;">Top Selling Medicines (30 Days)</h4>
        <table>
          <thead><tr><th class="ctr">#</th><th>Medicine Name</th><th class="num">Units Sold</th><th class="num">Revenue (₹)</th></tr></thead>
          <tbody>${topRows}</tbody>
        </table>
        <h4 style="margin:12px 0 4px;font-size:12.5px;color:#144282;">Payment Channel Summary (30 Days)</h4>
        <table>
          <thead><tr><th>Payment Mode</th><th class="ctr">Invoices</th><th class="num">Total Collected (₹)</th></tr></thead>
          <tbody>${pmRows}</tbody>
        </table>
      `,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart3 size={22} color="var(--brand-teal)" />
            Pharmacy Analytics & Stock Valuation
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--gray-500)' }}>
            Real-time MySQL sales velocity, FEFO stock valuation, expiry loss exposure, and payment channel breakdown
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button onClick={handlePrintAnalytics} className="btn btn-primary" style={{ padding: '8px 14px', fontSize: '12.5px' }}>
            <Printer size={14} /> Print Analytics Report
          </button>
          <button onClick={onRefresh} className="btn btn-outline" style={{ padding: '8px 14px', fontSize: '12.5px' }}>
            <RefreshCw size={14} /> Refresh Metrics
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <div className="card" style={{ padding: '18px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--gray-500)', fontWeight: 600 }}>Today&apos;s POS Sales</span>
            <TrendingUp size={18} color="var(--success)" />
          </div>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '8px 0 2px', color: 'var(--gray-900)' }}>
            ₹{data.todayRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
          <span style={{ fontSize: '12px', color: 'var(--success)' }}>{data.todayOrders} invoices today</span>
        </div>

        <div className="card" style={{ padding: '18px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--gray-500)', fontWeight: 600 }}>30-Day Gross Revenue</span>
            <Banknote size={18} color="var(--brand-teal)" />
          </div>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '8px 0 2px', color: 'var(--brand-teal)' }}>
            ₹{data.monthlyRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
          <span style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{data.monthlyOrders} completed bills</span>
        </div>

        <div className="card" style={{ padding: '18px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--gray-500)', fontWeight: 600 }}>Inventory Valuation (MRP)</span>
            <Package size={18} color="var(--info)" />
          </div>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '8px 0 2px', color: 'var(--gray-900)' }}>
            ₹{data.retailValuation.toLocaleString()}
          </p>
          <span style={{ fontSize: '12px', color: 'var(--gray-500)' }}>
            Cost Value: ₹{data.costValuation.toLocaleString()} · {data.totalSkus} SKUs
          </span>
        </div>

        <div className="card" style={{ padding: '18px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--danger)', fontWeight: 600 }}>Expiry Risk &amp; Low Stock</span>
            <AlertTriangle size={18} color="var(--warning)" />
          </div>
          <p style={{ fontSize: '24px', fontWeight: 800, margin: '8px 0 2px', color: data.expiringSoonCount + data.expiredCount > 0 ? 'var(--warning)' : 'var(--gray-900)' }}>
            {data.expiringSoonCount + data.expiredCount} Batches
          </p>
          <span style={{ fontSize: '12px', color: 'var(--gray-500)' }}>
            Risk Value: ₹{data.expiringValueAtRisk.toLocaleString()} · {data.lowStockCount} Low SKUs
          </span>
        </div>
      </div>

      {/* Action Shortcuts */}
      <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--gray-200)', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '20px', fontSize: '13px', flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ClipboardList size={15} color="var(--brand-teal)" />
            Pending Rx Queue: <strong>{data.pendingRxCount}</strong>
          </span>
          <span>
            Khata Credit Receivable: <strong style={{ color: data.totalCreditReceivable > 0 ? 'var(--danger)' : 'var(--success)' }}>₹{data.totalCreditReceivable.toFixed(2)}</strong>
          </span>
        </div>
        {onNavigate && (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => onNavigate('inventory')} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px' }}>Review FEFO Alerts</button>
            <button onClick={() => onNavigate('pharmacy-pos')} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '12px' }}>Open POS Counter</button>
          </div>
        )}
      </div>

      {/* CSS Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* 7-Day Revenue Bar Chart */}
        <div className="card" style={{ padding: '22px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <h4 style={{ margin: '0 0 18px' }}>7-Day POS Sales Trend</h4>
          {data.dailyTrend.length === 0 ? (
            <p style={{ color: 'var(--gray-400)', fontSize: '13px' }}>No sales trend data yet.</p>
          ) : (
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '8px', height: '170px', paddingTop: '20px' }}>
              {data.dailyTrend.map((d) => {
                const heightPct = Math.max(4, Math.round((d.revenue / maxDailyRev) * 100));
                return (
                  <div key={d.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: '6px' }}>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: 'var(--gray-600)' }}>
                      {d.revenue > 0 ? `₹${Math.round(d.revenue)}` : '0'}
                    </span>
                    <div
                      style={{
                        width: '100%',
                        maxWidth: '34px',
                        height: `${heightPct}%`,
                        background: d.revenue > 0 ? 'var(--brand-teal)' : 'var(--gray-200)',
                        borderRadius: '4px 4px 0 0',
                        transition: 'height 0.25s ease',
                      }}
                    />
                    <span style={{ fontSize: '10px', color: 'var(--gray-500)' }}>{d.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Medicines */}
        <div className="card" style={{ padding: '22px', border: '1px solid var(--gray-200)', background: '#fff' }}>
          <h4 style={{ margin: '0 0 16px' }}>Top Moving Medicines (30 Days)</h4>
          {data.topMedicines.length === 0 ? (
            <p style={{ color: 'var(--gray-400)', fontSize: '13px' }}>Complete POS sales to view top dispensed medicines.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {data.topMedicines.map((med) => {
                const pct = Math.round((med.revenue / maxMedRev) * 100);
                return (
                  <div key={med.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '4px' }}>
                      <strong style={{ color: 'var(--gray-800)' }}>{med.name}</strong>
                      <span style={{ color: 'var(--gray-600)' }}>{med.quantity} units · ₹{med.revenue.toFixed(0)}</span>
                    </div>
                    <div style={{ height: '7px', background: 'var(--gray-100)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'var(--brand-teal)', borderRadius: 'var(--radius-full)' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Payment Channel Breakdown */}
      <div className="card" style={{ padding: '22px', border: '1px solid var(--gray-200)', background: '#fff' }}>
        <h4 style={{ margin: '0 0 14px' }}>Payment Mode Distribution (30 Days)</h4>
        {data.paymentBreakdown.length === 0 ? (
          <p style={{ color: 'var(--gray-400)', fontSize: '13px', margin: 0 }}>No completed transactions yet.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            {data.paymentBreakdown.map((pm) => {
              const share = Math.round((pm.amount / totalPaymentRev) * 100);
              return (
                <div key={pm.method} style={{ padding: '12px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gray-200)', background: 'var(--gray-50)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--gray-500)', fontWeight: 600 }}>
                    <span>{pm.method}</span>
                    <span>{share}%</span>
                  </div>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--gray-900)', margin: '4px 0 2px' }}>
                    ₹{pm.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--gray-500)' }}>{pm.count} bills</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
