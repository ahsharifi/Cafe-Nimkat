import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from './Icons';
import { jalaliMonthGrid, jalaliMonthName, todayJalali } from '../utils/jalali';
import { toFaNum } from '../utils/format';

export function Toasts({ items }) {
  return (
    <div className="toast-container" id="toastContainer">
      {items.map(t => (
        <div key={t.id} className={`toast ${t.type || 'info'}`}>
          <div className="toast-icon">
            <Icon n={t.type === 'success' ? 'check' : t.type === 'error' ? 'alert' : 'info'} />
          </div>
          <div className="toast-content">
            <p className="toast-title">{t.title}</p>
            {t.message ? <p className="toast-msg">{t.message}</p> : null}
          </div>
        </div>
      ))}
    </div>
  );
}

export function useToasts() {
  const [items, setItems] = useState([]);
  const push = useCallback((title, message = '', type = 'info') => {
    const id = Math.random().toString(36).slice(2);
    setItems(s => [...s, { id, title, message, type }]);
    setTimeout(() => setItems(s => s.filter(x => x.id !== id)), 3400);
  }, []);
  return { items, push };
}

export function Modal({ id, show, title, sub, onClose, children, footer, size = '' }) {
  return (
    <div
      className={`modal-overlay ${show ? 'show' : ''}`}
      id={id}
      onMouseDown={e => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div className={`modal ${size ? `modal-${size}` : ''}`}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">{title}</h3>
            {sub ? <p className="modal-sub">{sub}</p> : null}
          </div>
          <button type="button" className="btn-icon modal-close" data-close-modal={id} onClick={onClose} aria-label="بستن">
            <Icon n="close" />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer ? <div className="modal-footer">{footer}</div> : null}
      </div>
    </div>
  );
}

export function ConfirmModal({ state, onClose }) {
  return (
    <Modal
      id="confirmModal"
      show={!!state}
      title={state?.title || 'تایید عملیات'}
      sub="این عملیات قابل بازگشت نیست."
      onClose={() => onClose(false)}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-ghost" id="confirmCancelBtn" onClick={() => onClose(false)}>انصراف</button>
          <button type="button" className={`btn ${state?.okClass || 'btn-danger'}`} id="confirmOkBtn" onClick={() => onClose(true)}>
            {state?.okText || 'حذف'}
          </button>
        </>
      }
    >
      <div className="confirm-message">{state?.message || ''}</div>
    </Modal>
  );
}

export function Pagination({ totalPages, current, onChange }) {
  const pages = [];
  for (let i = 1; i <= totalPages; i++) pages.push(i);
  return (
    <div className="pagination">
      <button type="button" className="page-btn" disabled={current <= 1} onClick={() => onChange(current - 1)} aria-label="قبلی">
        <Icon n="chevronLeft" size={15} />
      </button>
      {pages.map(p => (
        <button key={p} type="button" className={`page-btn ${p === current ? 'active' : ''}`} onClick={() => onChange(p)}>
          {toFaNum(p)}
        </button>
      ))}
      <button type="button" className="page-btn" disabled={current >= totalPages} onClick={() => onChange(current + 1)} aria-label="بعدی">
        <Icon n="chevronRight" size={15} />
      </button>
    </div>
  );
}

export function JalaliPicker({ picker, onSelect, onClear }) {
  const { open, anchor, jy, jm } = picker;
  const elRef = useRef(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!open || !anchor) return;
    const rect = anchor.getBoundingClientRect();
    const w = 300, h = 340;
    let left = rect.left;
    if (left + w > document.documentElement.clientWidth - 10) left = document.documentElement.clientWidth - w - 10;
    if (left < 10) left = 10;
    let top = rect.bottom + window.scrollY + 8;
    if (rect.bottom + h > window.innerHeight && rect.top > h) top = rect.top + window.scrollY - h - 8;
    setPos({ top, left });
  }, [open, anchor, jy, jm]);

  if (!open || !anchor) return null;
  const { days, leading } = jalaliMonthGrid(jy, jm);
  const today = todayJalali();

  return (
    <div className="jalali-picker show" id="jalaliPicker" style={{ top: pos.top, left: pos.left }} ref={elRef}>
      <div className="jp-header">
        <button type="button" className="jp-nav" onClick={() => onSelect({ ...picker, jy: jm === 1 ? jy - 1 : jy, jm: jm === 1 ? 12 : jm - 1, open: true })} aria-label="ماه قبل">
          <Icon n="chevronLeft" />
        </button>
        <div className="jp-month-label">{jalaliMonthName(jm)} {toFaNum(jy)}</div>
        <button type="button" className="jp-nav" onClick={() => onSelect({ ...picker, jy: jm === 12 ? jy + 1 : jy, jm: jm === 12 ? 1 : jm + 1, open: true })} aria-label="ماه بعد">
          <Icon n="chevronRight" />
        </button>
      </div>
      <div className="jp-weekdays"><span>ش</span><span>ی</span><span>د</span><span>س</span><span>چ</span><span>پ</span><span>ج</span></div>
      <div className="jp-days">
        {Array.from({ length: leading }).map((_, i) => <button key={`b${i}`} type="button" className="jp-day" disabled />)}
        {days.map(d => {
          const isToday = today.jy === d.jy && today.jm === d.jm && today.jd === d.jd;
          const isSelected = picker.selectedIso === d.iso;
          return (
            <button
              key={d.iso}
              type="button"
              className={`jp-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
              onClick={() => onClear(d.iso, d)}
            >
              {toFaNum(d.jd)}
            </button>
          );
        })}
      </div>
      <div className="jp-footer">
        <button type="button" className="jp-action" onClick={() => onClear(new Date().toISOString().slice(0, 10), today)}>امروز</button>
        <button type="button" className="jp-action muted" onClick={() => onClear('', null)}>پاک کردن</button>
      </div>
    </div>
  );
}
