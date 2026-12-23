import { useCallback, useEffect, useState } from 'react';
import { api, clearAuth, getStoredUser, getToken, setStoredUser, setToken } from './api/client';
import { ConfirmModal, JalaliPicker, Toasts, useToasts } from './components/Ui';
import LoginPage from './components/LoginPage';
import Shell from './components/Shell';
import FinancePage from './pages/FinancePage';
import OrdersPage from './pages/OrdersPage';
import MenuPage from './pages/MenuPage';
import SettingsPage from './pages/SettingsPage';
import { AdminModal, CategoryModal, MenuItemModal, OrderDetailModal, PaymentModal } from './components/Modals';
import { todayJalali } from './utils/jalali';

const PAGE_KEY = 'nimkat_admin_page';
const validPages = new Set(['finance', 'orders', 'menu', 'settings']);

export default function App() {
  const { items: toasts, push } = useToasts();
  const [booting, setBooting] = useState(true);
  const [loadingAuth, setLoadingAuth] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [user, setUser] = useState(getStoredUser());
  const [page, setPageState] = useState(() => {
    const saved = localStorage.getItem(PAGE_KEY);
    return validPages.has(saved) ? saved : 'finance';
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const setPage = (p) => { setPageState(p); localStorage.setItem(PAGE_KEY, p); };

  const [dashboard, setDashboard] = useState(null);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [selectedCatId, setSelectedCatId] = useState(null);
  const [financePeriod, setFinancePeriod] = useState('week');

  const [detailOrder, setDetailOrder] = useState(null);
  const [payOrder, setPayOrder] = useState(null);
  const [catModal, setCatModal] = useState(null);
  const [itemModal, setItemModal] = useState(null);
  const [adminModal, setAdminModal] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [savingPassword, setSavingPassword] = useState(false);
  const [datePicker, setDatePicker] = useState({ open: false, anchor: null, ...todayJalali(), selectedIso: '', onSelect: null });

  const authed = !!getToken() && !!user;

  const handleError = useCallback((e, fallback = 'خطا در ارتباط با سرور') => {
    if (e?.status === 401) {
      clearAuth();
      setUser(null);
      setLoginError('نشست شما منقضی شده است. دوباره وارد شوید.');
      return;
    }
    const errors = e?.data?.errors;
    const firstFieldError = errors ? Object.values(errors).flat()[0] : null;
    push(firstFieldError || e?.data?.message || e?.message || fallback, '', 'error');
  }, [push]);

  const loadDashboard = useCallback(async (period = financePeriod, silent = false) => {
    try { setDashboard(await api.dashboard(period)); } catch (e) { if (!silent) handleError(e, 'خطا در دریافت داشبورد'); }
  }, [handleError, financePeriod]);

  const loadOrders = useCallback(async (silent = false) => {
    try { const d = await api.orders(); setOrders(d.orders || []); } catch (e) { if (!silent) handleError(e, 'خطا در دریافت سفارش‌ها'); }
  }, [handleError]);

  const loadCategories = useCallback(async () => {
    try {
      const d = await api.categories();
      const list = d.categories || [];
      setCategories(list);
      setSelectedCatId(prev => prev && list.some(c => c.id === prev) ? prev : (list[0]?.id ?? null));
    } catch (e) { handleError(e, 'خطا در دریافت منو'); }
  }, [handleError]);

  const loadAdmins = useCallback(async () => {
    try { const d = await api.admins(); setAdmins(d.admins || []); } catch (e) { handleError(e, 'خطا در دریافت مدیران'); }
  }, [handleError]);

  const refreshCurrent = useCallback(() => {
    if (page === 'finance') { loadDashboard(); loadOrders(); }
    if (page === 'orders') loadOrders();
    if (page === 'menu') loadCategories();
    if (page === 'settings') loadAdmins();
  }, [page, loadDashboard, loadOrders, loadCategories, loadAdmins]);

  useEffect(() => {
    (async () => {
      const token = getToken();
      if (!token) { setBooting(false); return; }
      try {
        const d = await api.me();
        setUser(d.user);
        setStoredUser(d.user);
      } catch {
        clearAuth();
        setUser(null);
      } finally { setBooting(false); }
    })();
  }, []);

  useEffect(() => {
    if (!authed) return;
    loadOrders();
    if (page === 'finance') loadDashboard(financePeriod);
    if (page === 'menu') loadCategories();
    if (page === 'settings') loadAdmins();
  }, [authed, page, financePeriod, loadOrders, loadDashboard, loadCategories, loadAdmins]);

  // Live refresh for orders (and dashboard when on finance) so new orders appear without manual refresh.
  useEffect(() => {
    if (!authed) return;
    const tick = () => {
      loadOrders(true);
      if (page === 'finance') loadDashboard(financePeriod, true);
    };
    const id = setInterval(tick, 8000);
    const onVis = () => { if (document.visibilityState === 'visible') tick(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onVis); };
  }, [authed, page, financePeriod, loadOrders, loadDashboard]);

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') {
        setDetailOrder(null); setPayOrder(null); setCatModal(null); setItemModal(null); setAdminModal(null);
        setConfirm(null); setDatePicker(p => ({ ...p, open: false }));
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const doLogin = async (username, password) => {
    setLoginError('');
    if (!username || !password) { setLoginError('نام کاربری و رمز عبور را وارد کنید.'); return; }
    setLoadingAuth(true);
    try {
      const d = await api.login({ username, password });
      setToken(d.token);
      setStoredUser(d.user);
      setUser(d.user);
      push('خوش آمدید', `${d.user.name || d.user.username}، ورود با موفقیت انجام شد.`, 'success');
      setPage('finance');
    } catch (e) {
      setLoginError(e?.data?.message || e?.message || 'ورود ناموفق بود.');
    } finally { setLoadingAuth(false); }
  };

  const doLogout = async () => {
    try { await api.logout(); } catch { /* ignore */ }
    clearAuth();
    setUser(null);
    push('خروج انجام شد', 'با موفقیت از حساب خارج شدید.', 'info');
  };

  const ask = (config) => new Promise(resolve => setConfirm({ ...config, resolve }));
  const closeConfirm = val => { confirm?.resolve?.(val); setConfirm(null); };

  const onDeliver = async o => {
    try {
      await api.deliverOrder(o.id);
      push('سفارش تحویل شد', `سفارش #${o.id} تحویل شد.`, 'success');
      loadOrders();
      if (page === 'finance') loadDashboard(financePeriod);
    } catch (e) { handleError(e, 'خطا در تغییر وضعیت سفارش'); }
  };

  const onSavePayment = async (o, method) => {
    try {
      await api.payOrder(o.id, { payment_method: method });
      setPayOrder(null);
      push('پرداخت ثبت شد', `پرداخت سفارش #${o.id} ثبت شد.`, 'success');
      loadOrders();
      if (page === 'finance') loadDashboard(financePeriod);
    } catch (e) { handleError(e, 'خطا در ثبت پرداخت'); }
  };

  const onCancel = async o => {
    const ok = await ask({
      title: 'لغو سفارش',
      message: `آیا از لغو سفارش #${o.id} مطمئن هستید؟`,
      okText: 'لغو سفارش',
      okClass: 'btn-danger',
    });
    if (!ok) return;
    try {
      await api.cancelOrder(o.id);
      push('سفارش لغو شد', '', 'success');
      loadOrders();
      if (page === 'finance') loadDashboard(financePeriod);
    } catch (e) { handleError(e, 'خطا در لغو سفارش'); }
  };

  const saveCategory = async (payload, id) => {
    try {
      if (id) await api.updateCategory(id, payload);
      else {
        const d = await api.createCategory(payload);
        setSelectedCatId(d.category?.id ?? null);
      }
      setCatModal(null);
      push(id ? 'دسته‌بندی ویرایش شد' : 'دسته‌بندی اضافه شد', '', 'success');
      loadCategories();
    } catch (e) { handleError(e, 'خطا در ذخیره دسته‌بندی'); }
  };

  const deleteCategory = async cat => {
    const count = (cat.items || []).length;
    const ok = await ask({
      title: 'حذف دسته‌بندی',
      message: count ? `با حذف «${cat.title}»، ${count} آیتم داخل آن نیز حذف می‌شود.` : `آیا از حذف دسته‌بندی «${cat.title}» مطمئن هستید؟`,
      okText: 'حذف دسته‌بندی',
      okClass: 'btn-danger',
    });
    if (!ok) return;
    try {
      await api.deleteCategory(cat.id);
      push('دسته‌بندی حذف شد', '', 'success');
      loadCategories();
    } catch (e) { handleError(e, 'خطا در حذف دسته‌بندی'); }
  };

  const saveItem = async (payload, id) => {
    try {
      if (id) await api.updateMenuItem(id, payload);
      else await api.createMenuItem(payload);
      setItemModal(null);
      push(id ? 'آیتم ویرایش شد' : 'آیتم اضافه شد', '', 'success');
      loadCategories();
    } catch (e) { handleError(e, 'خطا در ذخیره آیتم'); }
  };

  const deleteItem = async item => {
    const ok = await ask({ title: 'حذف آیتم منو', message: `آیا از حذف آیتم «${item.title}» مطمئن هستید؟`, okText: 'حذف آیتم', okClass: 'btn-danger' });
    if (!ok) return;
    try {
      await api.deleteMenuItem(item.id);
      push('آیتم حذف شد', '', 'success');
      loadCategories();
    } catch (e) { handleError(e, 'خطا در حذف آیتم'); }
  };

  const reorderItems = async (categoryId, ids) => {
    try {
      await api.reorderMenuItems(categoryId, ids);
      push('ترتیب آیتم‌ها ذخیره شد', 'چینش جدید منو اعمال شد.', 'success');
      loadCategories();
    } catch (e) { handleError(e, 'خطا در ذخیره ترتیب آیتم‌ها'); }
  };

  const saveAdmin = async (payload, id) => {
    try {
      if (id) await api.updateAdmin(id, payload);
      else await api.createAdmin(payload);
      setAdminModal(null);
      push(id ? 'مدیر ویرایش شد' : 'مدیر جدید اضافه شد', '', 'success');
      loadAdmins();
    } catch (e) { handleError(e, 'خطا در ذخیره مدیر'); }
  };

  const deleteAdmin = async admin => {
    const ok = await ask({ title: 'حذف مدیر', message: `آیا از حذف مدیر «${admin.name || admin.username}» مطمئن هستید؟`, okText: 'حذف مدیر', okClass: 'btn-danger' });
    if (!ok) return;
    try {
      await api.deleteAdmin(admin.id);
      push('مدیر حذف شد', '', 'success');
      loadAdmins();
    } catch (e) { handleError(e, 'خطا در حذف مدیر'); }
  };

  const changePassword = async (payload, onDone) => {
    if (!payload.current_password) return push('رمز عبور فعلی را وارد کنید.', '', 'error');
    if (payload.password.length < 6) return push('رمز عبور جدید باید حداقل ۶ کاراکتر باشد.', '', 'error');
    if (payload.password !== payload.password_confirmation) return push('تکرار رمز عبور مطابقت ندارد.', '', 'error');
    setSavingPassword(true);
    try {
      await api.changePassword(payload);
      onDone?.();
      push('رمز عبور تغییر کرد', 'رمز عبور جدید با موفقیت ذخیره شد.', 'success');
    } catch (e) { handleError(e, 'خطا در تغییر رمز عبور'); }
    finally { setSavingPassword(false); }
  };

  const openDatePicker = (anchor, onSelect, selectedIso = '') => {
    const today = todayJalali();
    // If a date is already selected, open the picker on that month.
    let jy = today.jy, jm = today.jm, jd = today.jd;
    if (selectedIso) {
      const d = new Date(selectedIso + 'T12:00:00');
      const p = new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(d);
      const get = t => Number(p.find(x => x.type === t)?.value || 0);
      jy = get('year') || jy; jm = get('month') || jm; jd = get('day') || jd;
    }
    setDatePicker(p => ({ ...p, open: true, anchor, jy, jm, jd, selectedIso, onSelect }));
  };

  useEffect(() => {
    if (!datePicker.open) return;
    const onDown = e => {
      if (e.target.closest('.jalali-picker') || e.target.closest('.date-filter-wrap') || e.target.closest('.date-filter')) return;
      setDatePicker(p => ({ ...p, open: false }));
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [datePicker.open]);

  if (booting) return <div className="app-loading">در حال بررسی نشست...</div>;

  return (
    <>
      <Toasts items={toasts} />

      {!authed ? (
        <LoginPage onLogin={doLogin} loading={loadingAuth} error={loginError} />
      ) : (
        <Shell user={user} page={page} setPage={setPage} orders={orders} onLogout={doLogout} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}>
          {page === 'finance' && <FinancePage dashboard={dashboard} orders={orders} onViewOrder={setDetailOrder} onPayOrder={setPayOrder} period={financePeriod} onPeriodChange={setFinancePeriod} />}
          {page === 'orders' && <OrdersPage orders={orders} onViewOrder={setDetailOrder} onPayOrder={setPayOrder} onDeliver={onDeliver} onCancel={onCancel} openDatePicker={openDatePicker} />}
          {page === 'menu' && (
            <MenuPage
              categories={categories}
              selectedCatId={selectedCatId}
              setSelectedCatId={setSelectedCatId}
              onAddCategory={() => setCatModal({ title: '', image_url: '', onUpload: async (file) => (await api.uploadCategoryImage(file)).image_url })}
              onEditCategory={cat => setCatModal({ ...cat, onUpload: async (file) => (await api.uploadCategoryImage(file)).image_url })}
              onDeleteCategory={deleteCategory}
              onAddItem={catId => setItemModal({ category_id: catId, title: '', price: '' })}
              onEditItem={item => setItemModal({ ...item })}
              onDeleteItem={deleteItem}
              onReorderItems={reorderItems}
            />
          )}
          {page === 'settings' && (
            <SettingsPage
              user={user}
              admins={admins}
              onChangePassword={changePassword}
              savingPassword={savingPassword}
              onAddAdmin={() => setAdminModal({ name: '', username: '', role: 'staff', password: '' })}
              onEditAdmin={admin => setAdminModal({ ...admin })}
              onDeleteAdmin={deleteAdmin}
            />
          )}
        </Shell>
      )}

      <OrderDetailModal order={detailOrder} onClose={() => setDetailOrder(null)} onPay={setPayOrder} />
      <PaymentModal order={payOrder} onClose={() => setPayOrder(null)} onSave={onSavePayment} />
      <CategoryModal state={catModal} onClose={() => setCatModal(null)} onSave={saveCategory} />
      <MenuItemModal state={itemModal} categories={categories} onClose={() => setItemModal(null)} onSave={saveItem} />
      <AdminModal state={adminModal} onClose={() => setAdminModal(null)} onSave={saveAdmin} />
      <ConfirmModal state={confirm} onClose={closeConfirm} />

      <JalaliPicker
        picker={datePicker}
        onSelect={setDatePicker}
        onClear={(iso, d) => {
          datePicker.onSelect?.(iso);
          setDatePicker(p => ({ ...p, open: false, selectedIso: iso }));
        }}
      />
    </>
  );
}
