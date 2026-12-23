import { useState } from 'react';
import Icon from './Icons';
import { getInitials, roleLabel, toFaNum } from '../utils/format';
import { jalaliMonthName, todayJalali } from '../utils/jalali';

const PAGE_META = {
  finance: { title: 'گزارش مالی', breadcrumb: 'پنل مدیریت / گزارش مالی' },
  orders: { title: 'سفارش‌ها', breadcrumb: 'پنل مدیریت / سفارش‌ها' },
  menu: { title: 'مدیریت منو', breadcrumb: 'پنل مدیریت / مدیریت منو' },
  settings: { title: 'کاربران و تنظیمات', breadcrumb: 'پنل مدیریت / کاربران و تنظیمات' },
};

export default function Shell({ user, page, setPage, orders, onLogout, children, sidebarOpen, setSidebarOpen }) {
  const [openDropdown, setOpenDropdown] = useState(null);
  const today = todayJalali();
  const name = user?.name || user?.username || 'مدیر سیستم';
  const initials = getInitials(name);
  const activeOrders = orders.filter(o => o.order_status === 'preparing' || o.payment_status === 'pending');
  const meta = PAGE_META[page] || PAGE_META.finance;

  const toggle = key => setOpenDropdown(prev => prev === key ? null : key);

  return (
    <div className="app" id="appShell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} id="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-mark"><Icon n="brand" size={22} /></div>
          <div className="sidebar-brand-text">
            <div className="name">نیمکت</div>
            <div className="sub">پنل مدیریت رستوران</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-group-label">منوی اصلی</div>
          <button className={`nav-item ${page === 'finance' ? 'active' : ''}`} data-page="finance" onClick={() => { setPage('finance'); setSidebarOpen(false); setOpenDropdown(null); }}>
            <span className="nav-icon"><Icon n="chartLine" size={20} /></span>
            <span className="nav-label">گزارش مالی</span>
          </button>
          <button className={`nav-item ${page === 'orders' ? 'active' : ''}`} data-page="orders" onClick={() => { setPage('orders'); setSidebarOpen(false); setOpenDropdown(null); }}>
            <span className="nav-icon"><Icon n="shoppingBag" size={20} /></span>
            <span className="nav-label">سفارش‌ها</span>
            <span className="nav-badge" id="navOrdersBadge" style={{ display: activeOrders.length > 0 ? '' : 'none' }}>{toFaNum(activeOrders.length)}</span>
          </button>
          <button className={`nav-item ${page === 'menu' ? 'active' : ''}`} data-page="menu" onClick={() => { setPage('menu'); setSidebarOpen(false); setOpenDropdown(null); }}>
            <span className="nav-icon"><Icon n="utensils" size={20} /></span>
            <span className="nav-label">مدیریت منو</span>
          </button>

          <div className="nav-group-label" style={{ marginTop: '18px' }}>تنظیمات</div>
          <button className={`nav-item ${page === 'settings' ? 'active' : ''}`} data-page="settings" onClick={() => { setPage('settings'); setSidebarOpen(false); setOpenDropdown(null); }}>
            <span className="nav-icon"><Icon n="settings" size={20} /></span>
            <span className="nav-label">کاربران و تنظیمات</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar" id="sidebarAvatar">{initials}</div>
            <div className="sidebar-user-info">
              <div className="name" id="sidebarUserName">{name}</div>
              <div className="role">{roleLabel(user?.role)}</div>
            </div>
          </div>
          <button className="logout-btn" id="logoutBtn" onClick={onLogout}>
            <Icon n="logOut" size={18} />
            <span>خروج از حساب</span>
          </button>
        </div>
      </aside>

      <div className={`sidebar-overlay ${sidebarOpen ? 'show' : ''}`} id="sidebarOverlay" onClick={() => setSidebarOpen(false)} />

      <div className="main-wrap">
        <header className="topbar">
          <div className="topbar-right">
            <button className="mobile-menu-btn" id="mobileMenuBtn" aria-label="باز کردن منو" onClick={() => setSidebarOpen(true)}>
              <Icon n="menu" size={22} />
            </button>
            <div className="page-heading">
              <div className="breadcrumb" id="breadcrumb">{meta.breadcrumb}</div>
              <h1 className="page-title" id="pageTitle">{meta.title}</h1>
            </div>
          </div>

          <div className="topbar-left">
            <div className="topbar-date" id="topbarDate">
              <Icon n="calendar" size={17} />
              <span id="topbarDateText">{today.weekdayName}، {toFaNum(today.jd)} {jalaliMonthName(today.jm)} {toFaNum(today.jy)}</span>
            </div>

            <div className="notif-wrap">
              <button className="icon-btn" id="notifBtn" aria-label="اعلان‌ها" onClick={() => toggle('notif')}>
                <Icon n="bell" size={19} />
                <span className={`notif-dot ${activeOrders.length > 0 ? 'show' : ''}`} id="notifDot" />
              </button>
              <div className={`dropdown-panel ${openDropdown === 'notif' ? 'show' : ''}`} id="notifPanel">
                <div className="dropdown-header">
                  <span className="dropdown-title">اعلان‌ها</span>
                  <span className="badge badge-primary" id="notifCountBadge">{toFaNum(activeOrders.length)} مورد</span>
                </div>
                <div className="notif-list" id="notifList">
                  {activeOrders.length === 0 ? (
                    <div className="notif-item"><p className="notif-item-title">سفارش فعالی برای پیگیری نیست.</p></div>
                  ) : activeOrders.slice(0, 5).map(o => (
                    <div className="notif-item" key={o.id} onClick={() => { setPage('orders'); setOpenDropdown(null); }}>
                      <span className="notif-item-icon"><Icon n="shoppingBag" size={16} /></span>
                      <div>
                        <p className="notif-item-title">سفارش #{toFaNum(o.id)} {o.payment_status === 'pending' ? 'در انتظار پرداخت' : 'در حال آماده‌سازی'}</p>
                        <div className="notif-item-time">{o.order_number || ''}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="profile-wrap">
              <button className="profile-trigger" id="profileTrigger" onClick={() => toggle('profile')}>
                <div className="avatar avatar-sm" id="topAvatar">{initials}</div>
                <div className="profile-trigger-text">
                  <span className="name" id="topUserName">{name}</span>
                  <span className="role">{roleLabel(user?.role)}</span>
                </div>
                <Icon n="chevronDown" size={16} className="chevron" />
              </button>
              <div className={`dropdown-panel profile-menu ${openDropdown === 'profile' ? 'show' : ''}`} id="profileMenu">
                <div className="profile-menu-head">
                  <div className="name" id="menuUserName">{name}</div>
                  <div className="mobile" id="menuUserMobile" style={{ direction: 'ltr' }}>{user?.username || ''}</div>
                </div>
                <button type="button" className="menu-item" data-goto="settings" onClick={() => { setPage('settings'); setOpenDropdown(null); }}>
                  <Icon n="user" size={17} />
                  <span>پروفایل و تنظیمات</span>
                </button>
                <button type="button" className="menu-item danger" id="logoutBtnTop" onClick={() => { setOpenDropdown(null); onLogout(); }}>
                  <Icon n="logOut" size={17} />
                  <span>خروج</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="content" id="mainContent">{children}</main>
      </div>
    </div>
  );
}
