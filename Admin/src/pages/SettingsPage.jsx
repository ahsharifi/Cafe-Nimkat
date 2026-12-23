import { useState } from 'react';
import Icon from '../components/Icons';
import { getInitials, isoToJalaliStr, roleLabel, toFaNum } from '../utils/format';

function PasswordField({ id, label, placeholder, value, onChange }) {
  const [show, setShow] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <input type={show ? 'text' : 'password'} id={id} className="input has-icon-left" placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} />
        <button type="button" className="input-action pass-toggle" data-target={id} aria-label="نمایش رمز عبور" onClick={() => setShow(v => !v)}>
          <Icon n={show ? 'eyeOff' : 'eye'} size={20} />
        </button>
      </div>
    </div>
  );
}

export default function SettingsPage({ user, admins, onChangePassword, savingPassword, onAddAdmin, onEditAdmin, onDeleteAdmin }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');

  const strength = (() => {
    if (!next) return 0;
    let s = 1;
    if (next.length >= 6) s++;
    if (/[A-Za-z]/.test(next) && /\d/.test(next)) s++;
    if (next.length >= 10 && /[^A-Za-z0-9]/.test(next)) s++;
    return s;
  })();
  const strengthLabel = ['—', 'ضعیف', 'متوسط', 'خوب', 'قوی'][strength];

  return (
    <section className="page active" id="page-settings">
      <div className="page-top">
        <div>
          <p className="page-subtitle">اطلاعات حساب، امنیت و دسترسی مدیران را مدیریت کنید</p>
        </div>
      </div>

      <div className="settings-layout">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="section-title">تغییر رمز عبور</h3>
              <p className="section-sub">برای حفظ امنیت حساب، رمز عبور قوی انتخاب کنید</p>
            </div>
          </div>
          <div className="card-body">
            <form id="passwordForm" className="stack" noValidate onSubmit={e => {
              e.preventDefault();
              onChangePassword({ current_password: current, password: next, password_confirmation: confirm }, () => {
                setCurrent(''); setNext(''); setConfirm('');
              });
            }}>
              <PasswordField id="currentPassword" label="رمز عبور فعلی" placeholder="رمز فعلی را وارد کنید" value={current} onChange={setCurrent} />
              <PasswordField id="newPassword" label="رمز عبور جدید" placeholder="حداقل ۶ کاراکتر" value={next} onChange={setNext} />
              <div className="password-strength" id="passwordStrength">
                <div className="strength-bars">
                  {[0, 1, 2, 3].map(i => (
                    <span key={i} style={{ background: i < strength ? ['#E2A6A6', '#E2A6A6', '#E7C77A', '#9CC7A8', '#5FA882'][strength] : '#EAE8E3' }} />
                  ))}
                </div>
                <span className="strength-text">قدرت رمز: {strengthLabel}</span>
              </div>
              <PasswordField id="confirmPassword" label="تکرار رمز عبور جدید" placeholder="رمز جدید را دوباره وارد کنید" value={confirm} onChange={setConfirm} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="submit" className="btn btn-primary" disabled={savingPassword}>ذخیره رمز عبور جدید</button>
              </div>
            </form>
          </div>
        </div>

        <div className="card settings-admins-card">
          <div className="card-header">
            <div>
              <h3 className="section-title">مدیران سیستم</h3>
              <p className="section-sub">مدیران دارای دسترسی به پنل را مدیریت کنید</p>
            </div>
            <button type="button" className="btn btn-primary" id="addAdminBtn" onClick={() => onAddAdmin()}>
              <Icon n="userPlus" size={16} />
              <span>افزودن مدیر</span>
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table" id="adminsTable">
              <thead>
                <tr>
                  <th>مدیر</th>
                  <th>نام کاربری</th>
                  <th>نقش</th>
                  <th>تاریخ افزودن</th>
                  <th style={{ width: 140 }}>عملیات</th>
                </tr>
              </thead>
              <tbody id="adminsTableBody">
                {admins.length === 0 ? (
                  <tr><td colSpan="5"><div className="table-empty"><p>مدیری ثبت نشده است.</p></div></td></tr>
                ) : admins.map(admin => {
                  const isYou = admin.id === user?.id;
                  return (
                    <tr key={admin.id}>
                      <td>
                        <div className="admin-cell">
                          <div className="admin-avatar">{getInitials(admin.name || admin.username)}</div>
                          <div>
                            <div className="admin-name">{admin.name || admin.username} {isYou ? <span className="you-badge">حساب شما</span> : ''}</div>
                            <div className="admin-role">{roleLabel(admin.role)}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ direction: 'ltr', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{admin.username}</td>
                      <td><span className={`badge ${admin.role === 'owner' ? 'badge-primary' : 'badge-neutral'}`}>{roleLabel(admin.role)}</span></td>
                      <td className="td-muted">{isoToJalaliStr(admin.created_at)}</td>
                      <td className="td-actions">
                        <div className="table-actions">
                          <button type="button" className="btn-icon" data-action="edit-admin" data-id={admin.id} title="ویرایش" onClick={() => onEditAdmin(admin)}><Icon n="edit" size={16} /></button>
                          <button type="button" className="btn-icon danger" data-action="delete-admin" data-id={admin.id} title="حذف" disabled={isYou} style={isYou ? { opacity: .35, cursor: 'default' } : undefined} onClick={() => onDeleteAdmin(admin)}><Icon n="trash" size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
