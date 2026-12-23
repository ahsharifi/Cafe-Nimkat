import { useState } from 'react';
import Icon from './Icons';

export default function LoginPage({ onLogin, loading, error }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);

  return (
    <div className="login-page" id="loginPage">
      <div className="login-visual">
        <div className="login-brand">
          <div className="brand-mark"><Icon n="brand" size={24} /></div>
          <div>
            <div className="brand-name">نیمکت</div>
            <div className="brand-sub">سامانه مدیریت رستوران</div>
          </div>
        </div>

        <div className="login-visual-content">
          <h1>مدیریت رستوران،<br />ساده و حرفه‌ای.</h1>
          <p>سفارش‌ها، درآمد و منوی رستوران را در یک پنل زیبا و یکپارچه مدیریت کنید و تصویر روشن‌تری از کسب‌وکار خود داشته باشید.</p>
          <div className="login-visual-features">
            <div className="lv-feature">
              <span className="lv-feature-icon"><Icon n="chartLine" /></span>
              <span>گزارش‌های مالی دقیق و خوانا</span>
            </div>
            <div className="lv-feature">
              <span className="lv-feature-icon"><Icon n="shoppingBag" /></span>
              <span>مدیریت سریع سفارش‌های سالن و بیرون‌بر</span>
            </div>
            <div className="lv-feature">
              <span className="lv-feature-icon"><Icon n="menu" /></span>
              <span>منوی منعطف با چینش دلخواه</span>
            </div>
          </div>
        </div>

        <div className="login-visual-footer">© نیمکت — تمامی حقوق محفوظ است.</div>
      </div>

      <div className="login-form-side">
        <div className="login-card">
          <div className="login-card-header">
            <span className="eyebrow"><Icon n="sparkle" size={14} />ورود به پنل مدیریت</span>
            <h2>خوش آمدید</h2>
            <p>برای دسترسی به پنل، نام کاربری و رمز عبور خود را وارد کنید.</p>
          </div>

          <form className="login-form" id="loginForm" noValidate onSubmit={e => {
            e.preventDefault();
            onLogin(username.trim(), password);
          }}>
            <div className="field">
              <label htmlFor="loginMobile">نام کاربری</label>
              <div className="input-wrap">
                <span className="input-icon"><Icon n="user" /></span>
                <input type="text" id="loginMobile" className="input has-icon" placeholder="مثلاً admin" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} />
              </div>
              <div className="error-msg" />
            </div>

            <div className="field">
              <label htmlFor="loginPassword">رمز عبور</label>
              <div className="input-wrap">
                <span className="input-icon"><Icon n="lock" size={18} /></span>
                <input
                  type={show ? 'text' : 'password'}
                  id="loginPassword"
                  className="input has-icon has-icon-left"
                  placeholder="رمز عبور خود را وارد کنید"
                  autoComplete="current-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
                <button type="button" className="input-action" id="loginTogglePass" aria-label="نمایش رمز عبور" onClick={() => setShow(v => !v)}>
                  <Icon n={show ? 'eyeOff' : 'eye'} size={20} />
                </button>
              </div>
              <div className="error-msg" />
            </div>

            <div className="login-meta">
              <label className="remember"><input type="checkbox" defaultChecked /><span>مرا به خاطر بسپار</span></label>
              <span className="muted">فراموشی رمز؟ با مدیر هماهنگ کنید</span>
            </div>

            <button type="submit" className={`btn btn-primary btn-block login-submit ${loading ? 'btn-loading' : ''}`} id="loginSubmitBtn" disabled={loading}>
              <span className="btn-spinner" />
              <span className="btn-label">ورود به پنل</span>
            </button>
            <div className={`error-msg ${error ? 'show' : ''}`} id="loginGeneralError" style={{ textAlign: 'center' }}>{error || ''}</div>
          </form>

          <div className="login-note">
            برای ورود از نام کاربری و رمز عبوری که با دستور <span style={{ direction: 'ltr', display: 'inline-block' }}>php artisan admin:create</span> ساخته‌اید استفاده کنید.
          </div>
        </div>
      </div>
    </div>
  );
}
