import { useMemo, useState } from 'react';
import Icon from '../components/Icons';
import { Pagination } from '../components/Ui';
import { formatMoney, isoToJalaliStr, orderTypeLabel, paymentMethodLabel, toFaNum } from '../utils/format';
import { isoToPersianInput, toJalaliDateString } from '../utils/jalali';

export default function OrdersPage({ orders, onViewOrder, onPayOrder, onDeliver, onCancel, openDatePicker }) {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [status, setStatus] = useState('all');
  const [payment, setPayment] = useState('all');
  const [fromIso, setFromIso] = useState('');
  const [toIso, setToIso] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const stats = useMemo(() => {
    const list = orders || [];
    const today = new Date().toISOString().slice(0, 10);
    return {
      pending: list.filter(o => o.payment_status === 'pending').length,
      progress: list.filter(o => o.order_status === 'preparing' && o.payment_status === 'paid').length,
      delivered: list.filter(o => o.order_status === 'delivered').length,
      cancelled: list.filter(o => o.payment_status === 'cancelled').length,
      today: list.filter(o => String(o.created_at || '').startsWith(today)).length,
    };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (orders || []).filter(o => {
      if (q && !`${o.order_number || ''} ${o.id} ${o.table_number || ''}`.toLowerCase().includes(q)) return false;
      if (type !== 'all' && o.order_type !== (type === 'dinein' ? 'dine_in' : type)) return false;
      if (status === 'pending' && !(o.payment_status === 'pending' && o.order_status === 'preparing')) return false;
      if (status === 'progress' && !(o.payment_status === 'paid' && o.order_status === 'preparing')) return false;
      if (status === 'delivered' && o.order_status !== 'delivered') return false;
      if (status === 'cancelled' && o.payment_status !== 'cancelled') return false;
      if (payment === 'paid' && o.payment_status !== 'paid') return false;
      if (payment === 'unpaid' && o.payment_status === 'paid') return false;
      const day = String(o.created_at || '').slice(0, 10);
      if (fromIso && day < fromIso) return false;
      if (toIso && day > toIso) return false;
      return true;
    });
  }, [orders, search, type, status, payment, fromIso, toIso]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const rows = filtered.slice(start, start + pageSize);

  const currentStatus = o => {
    if (o.payment_status === 'cancelled') return 'cancelled';
    if (o.order_status === 'delivered') return 'delivered';
    if (o.payment_status === 'paid') return 'progress';
    return 'pending';
  };

  const onStatusChange = (o, value) => {
    if (value === 'delivered') onDeliver(o);
    else if (value === 'cancelled') onCancel(o);
  };

  return (
    <section className="page active" id="page-orders">
      <div className="page-top">
        <div>
          <p className="page-subtitle">مدیریت سفارش‌های سالن و بیرون‌بر، وضعیت‌ها و پرداخت‌ها</p>
        </div>
        <div className="row" style={{ gap: '10px', flexWrap: 'wrap' }}>
          <div className="mini-summary">
            <span className="mini-summary-label">سفارش‌های امروز</span>
            <span className="mini-summary-value" id="ordersTodayCount">{toFaNum(stats.today)}</span>
          </div>
        </div>
      </div>

      <div className="stats-grid stats-grid-4">
        <div className="stat-card stat-card-compact">
          <div className="stat-top"><div className="stat-icon soft-warning"><Icon n="clock" /></div></div>
          <div className="stat-label">در انتظار پرداخت</div>
          <div className="stat-value" id="orderStatPending">{toFaNum(stats.pending)}</div>
        </div>
        <div className="stat-card stat-card-compact">
          <div className="stat-top"><div className="stat-icon soft-info"><Icon n="sun" /></div></div>
          <div className="stat-label">در حال آماده‌سازی</div>
          <div className="stat-value" id="orderStatProgress">{toFaNum(stats.progress)}</div>
        </div>
        <div className="stat-card stat-card-compact">
          <div className="stat-top"><div className="stat-icon soft-success"><Icon n="check" /></div></div>
          <div className="stat-label">تحویل شده</div>
          <div className="stat-value" id="orderStatDelivered">{toFaNum(stats.delivered)}</div>
        </div>
        <div className="stat-card stat-card-compact">
          <div className="stat-top"><div className="stat-icon soft-danger"><Icon n="xCircle" /></div></div>
          <div className="stat-label">لغو شده</div>
          <div className="stat-value" id="orderStatCancelled">{toFaNum(stats.cancelled)}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="section-title">لیست سفارش‌ها</h3>
            <p className="section-sub">جزئیات سفارش‌ها را بررسی و وضعیت آن‌ها را مدیریت کنید</p>
          </div>
        </div>

        <div className="filters-bar filters-bar-wrap">
          <div className="search-wrap">
            <span className="search-icon"><Icon n="search" /></span>
            <input type="text" className="input search-input" id="orderSearch" placeholder="جستجو بر اساس شماره سفارش، میز..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <div className="filters-group filters-group-wrap">
            <select className="input filter-select" id="orderTypeFilter" value={type} onChange={e => { setType(e.target.value); setPage(1); }}>
              <option value="all">همه انواع سفارش</option>
              <option value="dinein">حضوری (سالن)</option>
              <option value="takeaway">بیرون‌بر</option>
            </select>
            <select className="input filter-select" id="orderStatusFilter" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
              <option value="all">همه وضعیت‌ها</option>
              <option value="pending">در انتظار پرداخت</option>
              <option value="progress">در حال آماده‌سازی</option>
              <option value="delivered">تحویل شده</option>
              <option value="cancelled">لغو شده</option>
            </select>
            <select className="input filter-select" id="orderPaymentFilter" value={payment} onChange={e => { setPayment(e.target.value); setPage(1); }}>
              <option value="all">همه وضعیت‌های پرداخت</option>
              <option value="paid">پرداخت شده</option>
              <option value="unpaid">پرداخت نشده</option>
            </select>
            <div className="date-filter-wrap">
              <span className="date-filter-icon"><Icon n="calendar" /></span>
              <input type="text" className="input date-filter" id="orderDateFrom" placeholder="از تاریخ" readOnly value={fromIso ? toJalaliDateString(new Date(fromIso + 'T12:00:00')) : ''} onClick={e => openDatePicker(e.currentTarget, iso => { setFromIso(iso); setPage(1); }, fromIso)} />
            </div>
            <div className="date-filter-wrap">
              <span className="date-filter-icon"><Icon n="calendar" /></span>
              <input type="text" className="input date-filter" id="orderDateTo" placeholder="تا تاریخ" readOnly value={toIso ? toJalaliDateString(new Date(toIso + 'T12:00:00')) : ''} onClick={e => openDatePicker(e.currentTarget, iso => { setToIso(iso); setPage(1); }, toIso)} />
              {(fromIso || toIso) ? (
                <button type="button" className="date-clear-btn" id="orderDateClear" title="پاک کردن بازه تاریخ" onClick={() => { setFromIso(''); setToIso(''); setPage(1); }}>
                  <Icon n="close" size={14} />
                </button>
              ) : null}
            </div>
          </div>
        </div>

        <div className="orders-list-wrap">
          <div className="orders-list-head" aria-hidden="true">
            <span>سفارش</span>
            <span>نوع</span>
            <span>مشتری / میز</span>
            <span>مبلغ کل</span>
            <span>روش پرداخت</span>
            <span>وضعیت پرداخت</span>
            <span>وضعیت سفارش</span>
            <span>تاریخ ثبت</span>
            <span>عملیات</span>
          </div>
          <ul className="orders-list" id="ordersList">
            {rows.length === 0 ? (
              <li className="orders-empty">
                <div className="empty-icon"><Icon n="shoppingBag" size={34} /></div>
                <p>سفارشی با این فیلترها پیدا نشد.</p>
              </li>
            ) : rows.map(o => {
              const isDine = o.order_type === 'dine_in';
              const typeIcon = isDine ? <Icon n="dine" size={16} /> : <Icon n="shoppingBag" size={16} />;
              const who = isDine
                ? <><span className="td-muted">میز </span><span style={{ fontWeight: 700 }}>{toFaNum(o.table_number || '—')}</span></>
                : <span style={{ direction: 'ltr', display: 'inline-block', fontVariantNumeric: 'tabular-nums' }}>{o.order_number || 'بیرون‌بر'}</span>;
              const paid = o.payment_status === 'paid';
              const payBadge = paid
                ? <span className="pay-badge paid"><Icon n="check" size={14} />پرداخت شده</span>
                : <span className="pay-badge unpaid"><Icon n="clock" size={14} />{o.payment_status === 'cancelled' ? 'لغو شده' : 'پرداخت نشده'}</span>;
              const canRegisterPay = o.payment_status !== 'paid' && o.payment_status !== 'cancelled';
              const st = currentStatus(o);
              return (
                <li className="order-row" key={o.id}>
                  <div className="order-cell order-cell-id">
                    <span className="cell-label">شماره سفارش</span>
                    <span className="order-id">#{toFaNum(o.id)}</span>
                  </div>
                  <div className="order-cell order-cell-type">
                    <span className="cell-label">نوع سفارش</span>
                    <span className="order-type"><span className="order-type-icon">{typeIcon}</span>{orderTypeLabel(o.order_type)}</span>
                  </div>
                  <div className="order-cell order-cell-customer">
                    <span className="cell-label">مشتری / میز</span>
                    {who}
                  </div>
                  <div className="order-cell order-cell-total">
                    <span className="cell-label">مبلغ کل</span>
                    {formatMoney(o.total_price)}<span className="toman">تومان</span>
                  </div>
                  <div className="order-cell order-cell-method">
                    <span className="cell-label">روش پرداخت</span>
                    <span className="td-muted">{paymentMethodLabel(o.payment_method)}</span>
                  </div>
                  <div className="order-cell order-cell-paystatus">
                    <span className="cell-label">وضعیت پرداخت</span>
                    {payBadge}
                  </div>
                  <div className="order-cell order-cell-status">
                    <span className="cell-label">وضعیت سفارش</span>
                    <select className={`status-select status-${st}`} value={st} onChange={e => onStatusChange(o, e.target.value)} disabled={st === 'delivered' || st === 'cancelled'}>
                      <option value="pending">در انتظار پرداخت</option>
                      <option value="progress">در حال آماده‌سازی</option>
                      <option value="delivered">تحویل شده</option>
                      <option value="cancelled">لغو شده</option>
                    </select>
                  </div>
                  <div className="order-cell order-cell-date">
                    <span className="cell-label">تاریخ ثبت</span>
                    {isoToJalaliStr(o.created_at)}
                  </div>
                  <div className="order-cell order-cell-actions">
                    <span className="cell-label">عملیات</span>
                    <div className="table-actions">
                      <button type="button" className="btn-icon" data-action="view-order" data-id={o.id} title="مشاهده جزئیات سفارش" onClick={() => onViewOrder(o)}><Icon n="eye" size={16} /></button>
                      {canRegisterPay ? (
                        <button type="button" className="btn-icon" data-action="pay-order" data-id={o.id} title="ثبت پرداخت" style={{ color: 'var(--primary)' }} onClick={() => onPayOrder(o)}><Icon n="card" size={16} /></button>
                      ) : (
                        <button type="button" className="btn-icon" disabled style={{ opacity: .35, cursor: 'default' }} title="پرداخت ثبت شده"><Icon n="check" size={16} /></button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="table-footer">
          <div className="page-info" id="ordersPageInfo">نمایش {toFaNum(filtered.length ? start + 1 : 0)} تا {toFaNum(Math.min(start + pageSize, filtered.length))} از {toFaNum(filtered.length)} سفارش</div>
          <Pagination totalPages={totalPages} current={safePage} onChange={setPage} />
        </div>
      </div>
    </section>
  );
}
