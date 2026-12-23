# Nimkat Cafe Platform

مونو-ریپوی پروژه «کافه نیمکت» شامل بک‌اند Laravel، فرانت‌اند مشتری (React + Vite + TS) و پنل ادمین (React + Vite).

## ساختار پروژه

```text
.
├── Backend/    # Laravel API (Sanctum, MySQL)
├── Frontend/   # وب‌اپ مشتری
├── Admin/      # پنل مدیریت (React)
└── README.md
```

> پوشه‌های محلی/غیرواردشده: `Files/` و `Nimkat admin/` (در `.gitignore` قرار دارند).

## پیش‌نیازها

- PHP 8.2+
- Composer
- Node.js + npm
- MySQL

## راه‌اندازی Backend

```bash
cd Backend
composer install
cp .env.example .env
php artisan key:generate
```

مقادیر دیتابیس را در `Backend/.env` تنظیم کنید، سپس:

```bash
php artisan migrate
php artisan serve
```

API به صورت پیش‌فرض روی `http://localhost:8000/api` در دسترس است.

### ساخت کاربر ادمین

برای ورود به پنل ادمین، یک کاربر بسازید:

```bash
cd Backend
php artisan admin:create
```

یا به صورت غیرتعاملی:

```bash
php artisan admin:create --name="مدیر اصلی" --username="admin" --password="123456" --role=owner
```

نقش‌ها:
- `owner`
- `staff`

## راه‌اندازی Frontend (مشتری)

```bash
cd Frontend
npm install
cp .env.example .env
npm run dev
```

نمونه `Frontend/.env`:

```env
VITE_API_URL=http://localhost:8000/api
```

## راه‌اندازی Admin Panel

```bash
cd Admin
npm install
cp .env.example .env
npm run dev
```

نمونه `Admin/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

## امکانات اصلی

### Backend API
- احراز هویت ادمین با Sanctum (`login/logout/me/change-password`)
- مدیریت سفارش‌ها (لیست، تحویل، ثبت پرداخت، لغو)
- داشبورد مدیریتی (آمار ماه جاری + روند فروش ۷ روزه)
- مدیریت دسته‌بندی‌ها و آیتم‌های منو (CRUD + مرتب‌سازی)
- مدیریت کاربران ادمین (CRUD)
- API عمومی منو/ثبت سفارش/پرداخت

### Admin Panel
- ورود ادمین
- داشبورد
- مدیریت سفارش‌ها
- مدیریت منو (دسته‌بندی/آیتم)
- تنظیمات (تغییر رمز، مدیریت مدیران)

### Frontend
- نمایش منو و دسته‌بندی‌ها
- ثبت سفارش
- اتصال به API بک‌اند

## نکات امنیتی

- فایل‌های `.env` در git نگه داشته نمی‌شوند.
- فقط فایل‌های `.env.example` commit شده‌اند.
- قبل از انتشار، مقادیر حساس (`APP_KEY`, رمز دیتابیس، کلیدهای پرداخت و ...) را فقط در محیط اجرا تنظیم کنید.

## توسعه

- Build پنل ادمین:

```bash
cd Admin
npm run build
```

- لیست route های API:

```bash
cd Backend
php artisan route:list --path=api
```
