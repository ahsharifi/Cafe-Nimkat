import { useEffect, useState } from 'react';
import Icon from './Icons';
import { Modal } from './Ui';
import { formatMoney, formatMoneyInputValue, isoToJalaliLong, orderTypeLabel, parseMoney, paymentMethodLabel, statusBadgeClass, statusLabel, toFaNum } from '../utils/format';

export function OrderDetailModal({ order, onClose, onPay }) {
  if (!order) return null;
  const isDine = order.order_type === 'dine_in';
  const paid = order.payment_status === 'paid';
  const canPay = !paid && order.payment_status !== 'cancelled';
  const st = order.payment_status === 'cancelled' ? 'cancelled' : (order.order_status === 'delivered' ? 'delivered' : (paid ? 'progress' : 'pending'));

  return (
    <Modal
      id="orderDetailModal"
      show={!!order}
      title={`جزئیات سفارش #${toFaNum(order.id)}`}
      sub={`ثبت شده در ${isoToJalaliLong(order.created_at)}`}
      onClose={onClose}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-ghost" data-close-modal="orderDetailModal" onClick={onClose}>بستن</button>
          {canPay ? <button type="button" className="btn btn-primary" id="detailPayBtn" data-id={order.id} onClick={() => { onClose(); onPay(order); }}>ثبت پرداخت</button> : null}
        </>
      }
    >
      <div className="detail-grid">
        <div className="detail-block">
          <div className="detail-label">نوع سفارش</div>
          <div className="detail-value">{orderTypeLabel(order.order_type)}</div>
        </div>
        <div className="detail-block">
          <div className="detail-label">{isDine ? 'شماره میز' : 'شماره سفارش'}</div>
          <div className={`detail-value ${isDine ? '' : 'ltr'}`}>{isDine ? `میز ${toFaNum(order.table_number || '—')}` : (order.order_number || '—')}</div>
        </div>
        <div className="detail-block">
          <div className="detail-label">وضعیت سفارش</div>
          <div className="detail-value"><span className={`badge ${statusBadgeClass(st)}`}><span className="dot" />{statusLabel(st)}</span></div>
        </div>
        <div className="detail-block">
          <div className="detail-label">وضعیت پرداخت</div>
          <div className="detail-value">{paid ? <span style={{ color: '#3E7D5A' }}>پرداخت شده</span> : <span style={{ color: '#C45C5C' }}>{order.payment_status === 'cancelled' ? 'لغو شده' : 'پرداخت نشده'}</span>}</div>
        </div>
        <div className="detail-block">
          <div className="detail-label">روش پرداخت</div>
          <div className="detail-value">{paymentMethodLabel(order.payment_method)}</div>
        </div>
        <div className="detail-block">
          <div className="detail-label">تاریخ ثبت</div>
          <div className="detail-value">{isoToJalaliLong(order.created_at)}</div>
        </div>
      </div>

      <h4 className="detail-section-title">اقلام سفارش</h4>
      <div className="detail-items">
        {(order.items || []).map((item, idx) => (
          <div className="detail-item-row" key={item.id || idx}>
            <div className="detail-item-name">{item.name} <span>× {toFaNum(item.quantity)}</span></div>
            <div className="detail-item-price">{formatMoney(item.total ?? (item.price * item.quantity))} تومان</div>
          </div>
        ))}
        {(order.items || []).length === 0 && <div className="detail-item-row"><div className="detail-item-name">آیتمی ثبت نشده است</div></div>}
      </div>

      <div className="detail-total">
        <span className="label">مبلغ کل سفارش</span>
        <span className="value">{formatMoney(order.total_price)} تومان</span>
      </div>
    </Modal>
  );
}

export function PaymentModal({ order, onClose, onSave }) {
  const [method, setMethod] = useState('online');
  const [note, setNote] = useState('');

  useEffect(() => { if (order) { setMethod(order.payment_method || 'online'); setNote(''); } }, [order]);

  if (!order) return null;

  return (
    <Modal
      id="paymentModal"
      show={!!order}
      title="ثبت پرداخت"
      sub={`ثبت پرداخت برای سفارش #${toFaNum(order.id)}`}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-ghost" data-close-modal="paymentModal" onClick={onClose}>انصراف</button>
          <button type="button" className="btn btn-primary" id="paymentSaveBtn" onClick={() => onSave(order, method, note)}>ثبت پرداخت</button>
        </>
      }
    >
      <div className="stack">
        <div className="payment-summary" id="paymentSummary">
          <div>
            <div className="label">مبلغ قابل پرداخت</div>
            <div className="value">{formatMoney(order.total_price)} تومان</div>
          </div>
          <div style={{ textAlign: 'left' }}>
            <div className="label">نوع سفارش</div>
            <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.86rem' }}>{orderTypeLabel(order.order_type)}</div>
          </div>
        </div>

        <div className="field">
          <label>روش پرداخت</label>
          <div className="choice-cards">
            <label className="choice-card">
              <input type="radio" name="paymentMethod" value="online" checked={method === 'online'} onChange={() => setMethod('online')} />
              <span className="choice-card-ui">
                <span className="choice-icon"><Icon n="card" /></span>
                <span className="choice-text">
                  <span className="choice-title">پرداخت آنلاین</span>
                  <span className="choice-desc">پرداخت از طریق درگاه/کارتخوان</span>
                </span>
              </span>
            </label>
            <label className="choice-card">
              <input type="radio" name="paymentMethod" value="cash" checked={method === 'cash'} onChange={() => setMethod('cash')} />
              <span className="choice-card-ui">
                <span className="choice-icon"><Icon n="cardPlus" /></span>
                <span className="choice-text">
                  <span className="choice-title">پرداخت نقدی</span>
                  <span className="choice-desc">ثبت پرداخت به‌صورت نقدی</span>
                </span>
              </span>
            </label>
          </div>
        </div>

        <div className="field">
          <label htmlFor="paymentNote">یادداشت (اختیاری)</label>
          <input type="text" id="paymentNote" className="input" placeholder="مثلاً پرداخت در دو مرحله" value={note} onChange={e => setNote(e.target.value)} />
        </div>
      </div>
    </Modal>
  );
}

export function CategoryModal({ state, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (state) { setTitle(state.title || ''); setImageUrl(state.image_url || ''); setError(''); setUploading(false); }
  }, [state]);

  if (!state) return null;
  const isEdit = !!state.id;

  const onFile = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024 * 1024) { setError('حداکثر حجم تصویر ۱ گیگابایت است.'); return; }
    // Show local preview immediately
    const localUrl = URL.createObjectURL(file);
    setImageUrl(localUrl);
    setError('');
    if (state?.onUpload) {
      try {
        setUploading(true);
        const uploaded = await state.onUpload(file);
        if (uploaded) setImageUrl(uploaded);
      } catch (err) {
        setError(err?.data?.message || err?.message || 'خطا در آپلود تصویر');
      } finally {
        setUploading(false);
      }
    } else {
      // Fallback: keep local preview; will be stored as data URL if saved (backend normalizes small ones)
      const reader = new FileReader();
      reader.onload = () => setImageUrl(String(reader.result || ''));
      reader.readAsDataURL(file);
    }
  };

  return (
    <Modal
      id="categoryModal"
      show={!!state}
      title={isEdit ? 'ویرایش دسته‌بندی' : 'دسته‌بندی جدید'}
      sub="نام و تصویر دسته‌بندی را مشخص کنید"
      onClose={onClose}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-ghost" data-close-modal="categoryModal" onClick={onClose}>انصراف</button>
          <button type="button" className="btn btn-primary" id="categorySaveBtn" disabled={uploading} onClick={() => {
            if (uploading) return;
            if (!title.trim()) { setError('نام دسته‌بندی الزامی است.'); return; }
            onSave({ title: title.trim(), image_url: imageUrl || null }, state.id);
          }}>{uploading ? 'در حال آپلود...' : (isEdit ? 'ذخیره تغییرات' : 'ذخیره دسته‌بندی')}</button>
        </>
      }
    >
      <div className="stack">
        <div className="field">
          <label htmlFor="categoryName">نام دسته‌بندی</label>
          <input type="text" id="categoryName" className={`input ${error ? 'error' : ''}`} placeholder="مثلاً نوشیدنی‌های گرم" value={title} onChange={e => { setTitle(e.target.value); setError(''); }} />
          <div className={`error-msg ${error ? 'show' : ''}`} id="categoryNameError">{error}</div>
        </div>
        <div className="field">
          <label>تصویر دسته‌بندی</label>
          <div className="image-upload" id="categoryImageUpload">
            <div className="image-preview" id="categoryImagePreview">
              {imageUrl ? (
                <img id="categoryImagePreviewImg" src={imageUrl} alt="پیش‌نمایش تصویر دسته" />
              ) : (
                <div className="image-placeholder" id="categoryImagePlaceholder">
                  <Icon n="image" size={24} />
                  <span>تصویر را انتخاب کنید</span>
                  <small>JPG یا PNG، حداکثر ۱ گیگابایت</small>
                </div>
              )}
            </div>
            <div className="image-upload-actions">
              <label className="btn btn-ghost btn-sm upload-btn">
                <input type="file" id="categoryImageInput" accept="image/*" hidden onChange={onFile} />
                <Icon n="upload" size={16} />
                <span>انتخاب تصویر</span>
              </label>
              {imageUrl ? <button type="button" className="btn btn-ghost btn-sm" id="removeCategoryImageBtn" onClick={() => setImageUrl('')}>حذف تصویر</button> : null}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export function MenuItemModal({ state, categories, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (state) {
      setTitle(state.title || '');
      setPrice(state.price ? formatMoneyInputValue(String(state.price)) : '');
      setCategoryId(state.category_id || categories[0]?.id || '');
      setError('');
    }
  }, [state, categories]);

  if (!state) return null;
  const isEdit = !!state.id;

  return (
    <Modal
      id="menuItemModal"
      show={!!state}
      title={isEdit ? 'ویرایش آیتم' : 'آیتم جدید'}
      sub="مشخصات آیتم منو را وارد کنید"
      onClose={onClose}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-ghost" data-close-modal="menuItemModal" onClick={onClose}>انصراف</button>
          <button type="button" className="btn btn-primary" id="menuItemSaveBtn" onClick={() => {
            const num = parseMoney(price);
            if (!title.trim()) { setError('نام آیتم الزامی است.'); return; }
            if (!num) { setError('قیمت الزامی است.'); return; }
            onSave({ title: title.trim(), price: num, category_id: Number(categoryId), is_available: state.is_available ?? true }, state.id);
          }}>{isEdit ? 'ذخیره تغییرات' : 'ذخیره آیتم'}</button>
        </>
      }
    >
      <div className="stack">
        <div className="field">
          <label htmlFor="menuItemName">نام آیتم</label>
          <input type="text" id="menuItemName" className={`input ${error && !title ? 'error' : ''}`} placeholder="مثلاً لاته کارامل" value={title} onChange={e => { setTitle(e.target.value); setError(''); }} />
          <div className={`error-msg ${error && !title ? 'show' : ''}`} id="menuItemNameError">{error && !title ? error : ''}</div>
        </div>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="menuItemPrice">قیمت (تومان)</label>
            <input type="text" id="menuItemPrice" className={`input ${error && title ? 'error' : ''}`} placeholder="مثلاً ۹۵۰۰۰" inputMode="numeric" value={price} onChange={e => { setPrice(formatMoneyInputValue(e.target.value)); setError(''); }} />
            <div className={`error-msg ${error && title ? 'show' : ''}`} id="menuItemPriceError">{error && title ? error : ''}</div>
          </div>
          <div className="field">
            <label htmlFor="menuItemCategory">دسته‌بندی</label>
            <select id="menuItemCategory" className="input" value={categoryId} onChange={e => setCategoryId(e.target.value)}>
              {categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export function AdminModal({ state, onClose, onSave }) {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('staff');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (state) {
      setName(state.name || '');
      setUsername(state.username || '');
      setRole(state.role || 'staff');
      setPassword('');
      setConfirm('');
      setError('');
    }
  }, [state]);

  if (!state) return null;
  const isEdit = !!state.id;

  const submit = () => {
    if (!username.trim()) { setError('نام کاربری الزامی است.'); return; }
    if (!isEdit && !password) { setError('رمز عبور الزامی است.'); return; }
    if (password && password.length < 6) { setError('رمز عبور باید حداقل ۶ کاراکتر باشد.'); return; }
    if (password !== confirm) { setError('تکرار رمز عبور مطابقت ندارد.'); return; }
    onSave({
      name: name.trim() || username.trim(),
      username: username.trim(),
      role,
      ...(password ? { password } : {}),
    }, state.id);
  };

  return (
    <Modal
      id="adminModal"
      show={!!state}
      title={isEdit ? 'ویرایش مدیر' : 'افزودن مدیر جدید'}
      sub="اطلاعات مدیر را وارد کنید"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" data-close-modal="adminModal" onClick={onClose}>انصراف</button>
          <button type="button" className="btn btn-primary" id="adminSaveBtn" onClick={submit}>{isEdit ? 'ذخیره تغییرات' : 'افزودن مدیر'}</button>
        </>
      }
    >
      <div className="stack">
        <div className="grid-2">
          <div className="field">
            <label htmlFor="adminName">نام و نام خانوادگی</label>
            <input type="text" id="adminName" className="input" placeholder="مثلاً علی محمدی" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="adminMobile">نام کاربری</label>
            <input type="text" id="adminMobile" className="input" placeholder="مثلاً admin" value={username} onChange={e => { setUsername(e.target.value); setError(''); }} />
          </div>
        </div>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="adminRole">نقش</label>
            <select id="adminRole" className="input" value={role} onChange={e => setRole(e.target.value)}>
              <option value="owner">مدیر اصلی</option>
              <option value="staff">مدیر</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="adminPassword">رمز عبور</label>
            <input type="password" id="adminPassword" className="input" placeholder="حداقل ۶ کاراکتر" value={password} onChange={e => { setPassword(e.target.value); setError(''); }} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="adminPasswordConfirm">تکرار رمز عبور</label>
          <input type="password" id="adminPasswordConfirm" className="input" placeholder="تکرار رمز عبور" value={confirm} onChange={e => { setConfirm(e.target.value); setError(''); }} />
        </div>
        <div className={`error-msg ${error ? 'show' : ''}`}>{error}</div>
        <p className="form-hint" id="adminPasswordHint" style={{ display: isEdit ? 'block' : 'none' }}>در صورت ویرایش مدیر، فقط در صورتی رمز را پر کنید که می‌خواهید تغییر کند.</p>
      </div>
    </Modal>
  );
}
