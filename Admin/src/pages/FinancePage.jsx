import { useMemo, useState } from 'react';
import Icon from '../components/Icons';
import FinanceCharts from '../components/Charts';
import { Pagination } from '../components/Ui';
import { formatMoney, isoToJalaliStr, orderTypeLabel, paymentStatusLabel, toFaNum } from '../utils/format';

const PERIODS = [
  { key: 'today', label: 'امروز' },
  { key: 'week', label: '۷ روز اخیر' },
  { key: 'month', label: 'ماه جاری' },
  { key: '6months', label: '۶ ماه' },
  { key: 'year', label: '۱۲ ماه' },
];

const periodLabel = key => (PERIODS.find(p => p.key === key) || PERIODS[1]).label;

function inPeriod(iso, period) {
  const day = String(iso || '').slice(0, 10);
  if (!day) return false;
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  if (period === 'today') return day === today;
  if (period === 'week') {
    const weekAgo = new Date(now.getTime() - 6 * 86400000).toISOString().slice(0, 10);
    return day >= weekAgo && day <= today;
  }
  if (period === 'month') {
    const start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
    return day >= start && day <= today;
  }
  if (period === '6months') {
    const d = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const start = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
    return day >= start && day <= today;
  }
  if (period === 'year') {
    const d = new Date(now.getFullYear(), now.getMonth() - 11, 1);
    const start = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
    return day >= start && day <= today;
  }
  return true;
}

export default function FinancePage({ dashboard, orders, onViewOrder, onPayOrder, period, onPeriodChange }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const stats = dashboard?.stats || {};
  const revenue = Number(stats.revenue) || 0;
  const ordersCount = Number(stats.orders_count) || 0;
  const pending = Number(stats.pending_count) || 0;
  const pLabel = periodLabel(period);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (orders || []).slice().reverse().filter(o => {
      if (!inPeriod(o.created_at, period)) return false;
      if (q && !`${o.order_number || ''} ${o.id} ${o.table_number || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [orders, search, period]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const rows = filtered.slice(start, start + pageSize);

  return (
    <section className="page active" id="page-finance">
      <div className="page-top">
        <div>
          <p className="page-subtitle">نمای کلی عملکرد مالی رستوران و وضعیت سفارش‌ها</p>
        </div>
        <div className="period-filter" id="financePeriodFilter">
          {PERIODS.map(p => (
            <button key={p.key} type="button" className={`period-btn ${period === p.key ? 'active' : ''}`} onClick={() => { onPeriodChange(p.key); setPage(1); }}>{p.label}</button>
          ))}
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <div className="stat-icon" style={{ background: '#ECF5EF', color: '#3E7D5A' }}><Icon n="money" /></div>
            <span className="stat-pill positive" id="statRevenueChange">{pLabel}</span>
          </div>
          <div className="stat-label">مجموع درآمد</div>
          <div className="stat-value" id="statRevenueValue">{formatMoney(revenue)} <span className="stat-unit">تومان</span></div>
          <div className="stat-meta" id="statRevenueMeta">پرداخت‌های موفق ({pLabel})</div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <div className="stat-icon" style={{ background: '#FBECEC', color: '#C45C5C' }}><Icon n="moneySlash" /></div>
            <span className="stat-pill negative" id="statExpenseChange">ثبت نشده</span>
          </div>
          <div className="stat-label">مجموع هزینه</div>
          <div className="stat-value" id="statExpenseValue">۰ <span className="stat-unit">تومان</span></div>
          <div className="stat-meta" id="statExpenseMeta">هزینه در بک‌اند ثبت نمی‌شود</div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <div className="stat-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}><Icon n="chartLine" /></div>
            <span className="stat-pill positive" id="statProfitChange">{pLabel}</span>
          </div>
          <div className="stat-label">سود خالص</div>
          <div className="stat-value" id="statProfitValue">{formatMoney(revenue)} <span className="stat-unit">تومان</span></div>
          <div className="stat-meta" id="statProfitMeta">براساس درآمد ثبت‌شده</div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <div className="stat-icon" style={{ background: '#FBF4E3', color: '#B07D1E' }}><Icon n="list" /></div>
            <span className="stat-pill neutral" id="statTxChange">{toFaNum(pending)} در انتظار</span>
          </div>
          <div className="stat-label">تعداد سفارش‌ها</div>
          <div className="stat-value" id="statTxValue">{toFaNum(ordersCount)}</div>
          <div className="stat-meta" id="statTxMeta">کل سفارش‌های ثبت‌شده ({pLabel})</div>
        </div>
      </div>

      <FinanceCharts trend={dashboard?.sales_trend || []} periodLabel={pLabel} />

      <div className="card" id="transactionsCard">
        <div className="card-header">
          <div>
            <h3 className="section-title">آخرین سفارش‌ها</h3>
            <p className="section-sub">سفارش‌ها و وضعیت پرداخت ثبت‌شده در بک‌اند</p>
          </div>
        </div>

        <div className="filters-bar">
          <div className="search-wrap">
            <span className="search-icon"><Icon n="search" /></span>
            <input type="text" className="input search-input" id="txSearch" placeholder="جستجو شماره سفارش..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>شماره سفارش</th>
                <th>مبلغ</th>
                <th>نوع</th>
                <th>وضعیت پرداخت</th>
                <th>تاریخ</th>
                <th>توضیحات</th>
                <th style={{ width: '110px' }}>عملیات</th>
              </tr>
            </thead>
            <tbody id="txTableBody">
              {rows.map(o => (
                <tr key={o.id}>
                  <td><span className="order-id">#{toFaNum(o.id)}</span> <span className="td-muted">{o.order_number || ''}</span></td>
                  <td style={{ fontWeight: 700 }}>{formatMoney(o.total_price)} <span className="td-muted">تومان</span></td>
                  <td>{orderTypeLabel(o.order_type)}</td>
                  <td>{o.payment_status === 'paid'
                    ? <span className="badge badge-success"><span className="dot" />پرداخت شده</span>
                    : <span className="badge badge-warning"><span className="dot" />{paymentStatusLabel(o.payment_status)}</span>}</td>
                  <td className="td-muted">{isoToJalaliStr(o.created_at)}</td>
                  <td className="td-muted">میز {toFaNum(o.table_number || '—')}</td>
                  <td className="td-actions">
                    <div className="table-actions">
                      <button type="button" className="btn-icon" title="جزئیات" onClick={() => onViewOrder(o)}><Icon n="eye" size={16} /></button>
                      {o.payment_status !== 'paid' && o.payment_status !== 'cancelled' ? (
                        <button type="button" className="btn-icon" style={{ color: 'var(--primary)' }} title="ثبت پرداخت" onClick={() => onPayOrder(o)}><Icon n="card" size={16} /></button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan="7"><div className="table-empty"><p>سفارشی برای نمایش وجود ندارد.</p></div></td></tr>}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          <div className="page-info" id="txPageInfo">نمایش {toFaNum(filtered.length ? start + 1 : 0)} تا {toFaNum(Math.min(start + pageSize, filtered.length))} از {toFaNum(filtered.length)} سفارش</div>
          <Pagination totalPages={totalPages} current={safePage} onChange={setPage} />
        </div>
      </div>
    </section>
  );
}
