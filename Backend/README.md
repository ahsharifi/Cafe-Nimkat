# 🍽️ Laravel Restaurant Management API

A secure and scalable **RESTful API** built with **Laravel** for managing restaurant operations, including authentication, categories, menu items, orders, dashboard data, and online payments.

The project is designed primarily as a **backend API** and can be consumed by web, mobile, or other client applications.

---

## ✨ Features

* 🔐 Authentication with Laravel Sanctum
* 👤 Admin authentication and protected routes
* 📦 Order management
* 💳 Payment integration and payment callback handling
* 📊 Admin dashboard
* 🗂️ Category management
* 🍔 Menu item management
* 🛡️ Protected admin endpoints
* 🚦 Rate limiting for sensitive API endpoints
* ✅ RESTful API architecture
* 🔒 Authorization-ready architecture
* ⚡ Optimized for backend/API usage

---

## 🛠️ Tech Stack

* **Laravel**
* **PHP**
* **Laravel Sanctum**
* **MySQL / MariaDB**
* **REST API**
* **Composer**

---

# 🚀 Installation

## 1. Clone the project

```bash
git clone https://github.com/your-username/your-repository.git

cd your-repository
```

## 2. Install dependencies

```bash
composer install
```

For production:

```bash
composer install --no-dev --optimize-autoloader
```

## 3. Create environment file

```bash
cp .env.example .env
```

Configure your `.env` file:

```env
APP_NAME="Restaurant API"
APP_ENV=production
APP_KEY=
APP_DEBUG=false
APP_URL=https://example.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=restaurant
DB_USERNAME=root
DB_PASSWORD=

SANCTUM_STATEFUL_DOMAINS=
```

## 4. Generate application key

```bash
php artisan key:generate
```

## 5. Run migrations

```bash
php artisan migrate
```

If seeders are available:

```bash
php artisan db:seed
```

Or:

```bash
php artisan migrate --seed
```

## 6. Storage link

```bash
php artisan storage:link
```

## 7. Cache configuration

For production:

```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

---

# 🔐 Authentication

Authentication is handled using **Laravel Sanctum**.

After successful login, the API returns an authentication token.

The token should be sent with protected requests:

```http
Authorization: Bearer YOUR_TOKEN
```

---

# 📡 API Endpoints

> The exact API prefix depends on your Laravel route configuration.

For example:

```text
/api
```

---

## 🔑 Authentication

### Login

```http
POST /api/auth/login
```

This endpoint is protected by a dedicated rate limiter.

**Rate limit:**

```text
5 requests / minute
```

The limiter uses the client's IP address and login identifier.

---

### Logout

```http
POST /api/auth/logout
```

**Authentication required:**

```http
Authorization: Bearer YOUR_TOKEN
```

---

# 👨‍💼 Admin API

All admin endpoints require:

```http
Authorization: Bearer YOUR_TOKEN
```

and are protected by the `admin` rate limiter.

### Admin rate limit

```text
60 requests / minute
```

---

## 📦 Orders

### Get all orders

```http
GET /api/admin/orders
```

### Mark order as delivered

```http
POST /api/admin/orders/{order}/deliver
```

### Mark order as paid

```http
POST /api/admin/orders/{order}/pay
```

### Cancel order

```http
POST /api/admin/orders/{order}/cancel
```

---

# 📊 Dashboard

### Get dashboard data

```http
GET /api/admin/dashboard
```

Requires authentication.

---

# 🗂️ Categories

## Public

### Get all categories

```http
GET /api/categories
```

### Get category/menu items

```http
GET /api/categories/{id}
```

Public category endpoints are protected by the `api-public` rate limiter.

### Public API rate limit

```text
120 requests / minute / IP
```

---

## Admin

### Create category

```http
POST /api/admin/categories
```

Requires authentication.

---

# 🍔 Menu Items

## Create menu item

```http
POST /api/admin/menu-items
```

## Update menu item

```http
PUT /api/admin/menu-items/edit/{menuItem}
```

## Delete menu item

```http
DELETE /api/admin/menu-items/delete/{menuItem}
```

All of these endpoints require authentication.

---

# 🛒 Orders

### Create order

```http
POST /api/orders
```

This endpoint uses a dedicated rate limiter.

### Rate limit

```text
10 requests / minute / IP
```

---

# 💳 Payments

## Start payment

```http
GET /api/payment/{orderId}
```

### Rate limit

```text
10 requests / minute / IP
```

---

## Payment callback

```http
GET /api/payment/callback
```

The payment callback is intentionally not protected by a standard authentication middleware because the payment gateway needs to access this endpoint.

The callback handler should always:

1. Validate the callback data.
2. Verify the payment with the payment gateway.
3. Validate the transaction amount.
4. Validate the order.
5. Prevent duplicate payment processing.
6. Update the order status safely.

---

# 🚦 Rate Limiting

The API uses different rate limits depending on the sensitivity of each endpoint.

| Limiter      |   Limit | Used For          |
| ------------ | ------: | ----------------- |
| `login`      |   5/min | Login             |
| `orders`     |  10/min | Creating orders   |
| `payment`    |  10/min | Payment endpoints |
| `admin`      |  60/min | Admin API         |
| `api-public` | 120/min | Public endpoints  |

When the limit is exceeded, Laravel returns:

```http
429 Too Many Requests
```

---

# 🛡️ Security

This project uses several security layers:

```text
Client
  │
  ▼
Rate Limiting
  │
  ▼
Authentication
  │
  ▼
Authorization
  │
  ▼
Validation
  │
  ▼
Controller
  │
  ▼
Database
```

### Recommended production configuration

Never use:

```env
APP_ENV=local
APP_DEBUG=true
```

in production.

Use:

```env
APP_ENV=production
APP_DEBUG=false
```

Also make sure `.env` is never publicly accessible.

---

# ⚠️ Authorization

Authentication alone does not guarantee that a user is allowed to modify an order.

For sensitive operations such as:

```text
/order/{id}/pay
/order/{id}/cancel
/order/{id}/deliver
```

the application should verify that the authenticated user has permission to perform the requested action.

Laravel Policies / Gates are recommended for this purpose.

---

# 🏗️ Project Structure

A simplified structure:

```text
app/
├── Http/
│   └── Controllers/
│       └── Api/
│           ├── AuthController.php
│           ├── CategoryController.php
│           ├── DashboardController.php
│           ├── MenuItemController.php
│           ├── OrderController.php
│           └── PaymentController.php
│
├── Models/
│
├── Policies/
│
└── Providers/
    └── AppServiceProvider.php

routes/
└── api.php

database/
├── migrations/
└── seeders/

storage/
bootstrap/
config/
public/
```

---

# 🌐 Deployment

The application can be deployed on a standard PHP hosting environment.

For production deployment:

```bash
composer install --no-dev --optimize-autoloader

php artisan migrate --force

php artisan config:cache
php artisan route:cache
php artisan view:cache
```

The web server's document root should point to:

```text
/public
```

### Shared Hosting

If SSH access is unavailable, dependencies can be installed locally:

```bash
composer install --no-dev --optimize-autoloader
```

Then upload the Laravel project together with the generated `vendor` directory.

Make sure the following directories are writable:

```text
storage/
bootstrap/cache/
```

---

# 🧪 Testing

Run the test suite with:

```bash
php artisan test
```

Or:

```bash
./vendor/bin/phpunit
```

---

# 📌 API Response Convention

A consistent JSON response structure is recommended.

### Success

```json
{
    "success": true,
    "message": "Request completed successfully.",
    "data": {}
}
```

### Error

```json
{
    "success": false,
    "message": "Something went wrong.",
    "errors": {}
}
```

## 📡 API Reference

| Method | Endpoint | Authentication | Rate Limit | Description |
|---|---|---|---|---|
| `POST` | `/api/auth/login` | ❌ Public | `5/min` | Login and receive Sanctum Token |
| `POST` | `/api/auth/logout` | ✅ Sanctum | `120/min` | Logout and revoke authentication token |
| `GET` | `/api/categories` | ❌ Public | `120/min` | Get all categories |
| `GET` | `/api/categories/{id}` | ❌ Public | `120/min` | Get menu items of a category |
| `POST` | `/api/orders` | ❌ Public | `10/min` | Create a new order |
| `GET` | `/api/payment/{orderId}` | ❌ Public | `10/min` | Start payment process for an order |
| `GET` | `/api/payment/callback` | ❌ Gateway | `—` | Handle payment gateway callback and verify payment |
| `GET` | `/api/admin/orders` | ✅ Sanctum | `60/min` | Get all orders for admin |
| `POST` | `/api/admin/orders/{order}/deliver` | ✅ Sanctum | `60/min` | Mark an order as delivered |
| `POST` | `/api/admin/orders/{order}/pay` | ✅ Sanctum | `60/min` | Mark an order as paid |
| `POST` | `/api/admin/orders/{order}/cancel` | ✅ Sanctum | `60/min` | Cancel an order |
| `GET` | `/api/admin/dashboard` | ✅ Sanctum | `60/min` | Get admin dashboard data |
| `POST` | `/api/admin/categories` | ✅ Sanctum | `60/min` | Create a new category |
| `POST` | `/api/admin/menu-items` | ✅ Sanctum | `60/min` | Create a new menu item |
| `PUT` | `/api/admin/menu-items/edit/{menuItem}` | ✅ Sanctum | `60/min` | Update a menu item |
| `DELETE` | `/api/admin/menu-items/delete/{menuItem}` | ✅ Sanctum | `60/min` | Delete a menu item |

---

# 📄 License

This project is private/proprietary unless otherwise specified.

---

# 🇮🇷 نسخه فارسی

# 🍽️ API مدیریت رستوران با Laravel

این پروژه یک **RESTful API** امن و قابل توسعه است که با **Laravel** ساخته شده و برای مدیریت بخش‌های مختلف یک سیستم رستورانی استفاده می‌شود.

این پروژه عمدتاً به‌عنوان **Backend / API** طراحی شده و می‌تواند توسط اپلیکیشن وب، موبایل یا سایر Clientها مصرف شود.

---

## ✨ امکانات

* 🔐 احراز هویت با Laravel Sanctum
* 👤 احراز هویت و محافظت از APIهای ادمین
* 📦 مدیریت سفارش‌ها
* 💳 مدیریت پرداخت و Callback درگاه
* 📊 داشبورد مدیریت
* 🗂️ مدیریت دسته‌بندی‌ها
* 🍔 مدیریت آیتم‌های منو
* 🛡️ محافظت از Endpointهای مدیریتی
* 🚦 Rate Limiting برای APIهای حساس
* ✅ معماری RESTful
* 🔒 قابلیت پیاده‌سازی Authorization با Policy
* ⚡ مناسب برای استفاده به‌عنوان Backend

---

# 🛠️ تکنولوژی‌ها

* **Laravel**
* **PHP**
* **Laravel Sanctum**
* **MySQL / MariaDB**
* **REST API**
* **Composer**

---

# 🚀 نصب و راه‌اندازی

## 1. دریافت پروژه

```bash
git clone https://github.com/your-username/your-repository.git

cd your-repository
```

## 2. نصب Dependencyها

```bash
composer install
```

برای محیط Production:

```bash
composer install --no-dev --optimize-autoloader
```

## 3. ساخت فایل `.env`

```bash
cp .env.example .env
```

سپس اطلاعات دیتابیس و تنظیمات پروژه را وارد کنید.

## 4. ساخت Application Key

```bash
php artisan key:generate
```

## 5. اجرای Migration

```bash
php artisan migrate
```

در صورت وجود Seeder:

```bash
php artisan migrate --seed
```

## 6. ساخت Storage Link

```bash
php artisan storage:link
```

## 7. Cache کردن تنظیمات

در Production:

```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

---

# 🔐 احراز هویت

احراز هویت API با **Laravel Sanctum** انجام می‌شود.

بعد از Login موفق، Token دریافت می‌شود و برای درخواست‌های محافظت‌شده باید به شکل زیر ارسال شود:

```http
Authorization: Bearer YOUR_TOKEN
```

---

# 📡 APIها

## 🔑 Authentication

### ورود

```http
POST /api/auth/login
```

این Endpoint دارای Rate Limit اختصاصی است.

```text
5 درخواست در دقیقه
```

---

### خروج

```http
POST /api/auth/logout
```

نیازمند Authentication است:

```http
Authorization: Bearer YOUR_TOKEN
```

---

# 👨‍💼 API مدیریت

تمام Endpointهای زیر نیازمند Authentication هستند.

```http
Authorization: Bearer YOUR_TOKEN
```

Rate Limit مربوط به Admin:

```text
60 درخواست در دقیقه
```

---

# 📦 سفارش‌ها

### دریافت سفارش‌ها

```http
GET /api/admin/orders
```

### تحویل سفارش

```http
POST /api/admin/orders/{order}/deliver
```

### پرداخت سفارش

```http
POST /api/admin/orders/{order}/pay
```

### لغو سفارش

```http
POST /api/admin/orders/{order}/cancel
```

---

# 📊 داشبورد

```http
GET /api/admin/dashboard
```

نیازمند Authentication است.

---

# 🗂️ دسته‌بندی‌ها

## عمومی

### دریافت همه دسته‌بندی‌ها

```http
GET /api/categories
```

### دریافت آیتم‌های یک دسته‌بندی

```http
GET /api/categories/{id}
```

Rate Limit API عمومی:

```text
120 درخواست در دقیقه برای هر IP
```

---

## مدیریت دسته‌بندی

### ایجاد دسته‌بندی

```http
POST /api/admin/categories
```

نیازمند Authentication است.

---

# 🍔 آیتم‌های منو

### ایجاد

```http
POST /api/admin/menu-items
```

### ویرایش

```http
PUT /api/admin/menu-items/edit/{menuItem}
```

### حذف

```http
DELETE /api/admin/menu-items/delete/{menuItem}
```

تمام این Endpointها نیازمند Authentication هستند.

---

# 🛒 سفارش

### ایجاد سفارش

```http
POST /api/orders
```

Rate Limit:

```text
10 درخواست در دقیقه برای هر IP
```

---

# 💳 پرداخت

### شروع پرداخت

```http
GET /api/payment/{orderId}
```

Rate Limit:

```text
10 درخواست در دقیقه برای هر IP
```

---

### Callback درگاه

```http
GET /api/payment/callback
```

این Endpoint عمداً با `auth:sanctum` محافظت نشده است، زیرا درگاه پرداخت باید بتواند Callback ارسال کند.

با این حال، داخل Controller باید موارد زیر بررسی شوند:

* اعتبار Callback
* Verify تراکنش با درگاه
* مبلغ تراکنش
* اعتبار سفارش
* جلوگیری از پردازش دوباره تراکنش
* تغییر امن وضعیت سفارش

---

# 🚦 Rate Limiting

برای Endpointهای مختلف، محدودیت‌های متفاوتی تعریف شده است:

| Limiter      |      محدودیت | کاربرد        |
| ------------ | -----------: | ------------- |
| `login`      |   ۵ در دقیقه | Login         |
| `orders`     |  ۱۰ در دقیقه | ایجاد سفارش   |
| `payment`    |  ۱۰ در دقیقه | پرداخت        |
| `admin`      |  ۶۰ در دقیقه | APIهای مدیریت |
| `api-public` | ۱۲۰ در دقیقه | APIهای عمومی  |

در صورت عبور از محدودیت:

```http
429 Too Many Requests
```

برگردانده می‌شود.

---

# 🛡️ امنیت

ساختار امنیتی پیشنهادی پروژه:

```text
Client
  │
  ▼
Rate Limiting
  │
  ▼
Authentication
  │
  ▼
Authorization
  │
  ▼
Validation
  │
  ▼
Controller
  │
  ▼
Database
```

در Production حتماً:

```env
APP_ENV=production
APP_DEBUG=false
```

باشد.

همچنین فایل `.env` نباید از طریق Web قابل دسترسی باشد.

---

# ⚠️ Authorization

داشتن Token به این معنی نیست که کاربر اجازه انجام تمام عملیات را دارد.

برای عملیات حساس مانند:

```text
pay
cancel
deliver
```

باید بررسی شود که کاربر فعلی اجازه انجام عملیات موردنظر روی سفارش را دارد.

برای این قسمت استفاده از:

```text
Laravel Policies
Laravel Gates
```

توصیه می‌شود.

---

# 🏗️ ساختار پروژه

ساختار کلی پروژه:

```text
app/
├── Http/
│   └── Controllers/
│       └── Api/
│           ├── AuthController.php
│           ├── CategoryController.php
│           ├── DashboardController.php
│           ├── MenuItemController.php
│           ├── OrderController.php
│           └── PaymentController.php
│
├── Models/
├── Policies/
└── Providers/
    └── AppServiceProvider.php

routes/
└── api.php

database/
├── migrations/
└── seeders/

storage/
bootstrap/
config/
public/
```

---

# 🌐 دیپلوی روی هاست

این پروژه را می‌توان روی هاست‌های معمولی PHP نیز Deploy کرد.

برای Production:

```bash
composer install --no-dev --optimize-autoloader

php artisan migrate --force

php artisan config:cache
php artisan route:cache
php artisan view:cache
```

Document Root وب‌سرور باید روی:

```text
/public
```

قرار بگیرد.

### هاست بدون SSH

اگر هاست SSH ندارد، می‌توانید روی سیستم شخصی خود Dependencyها را نصب کنید:

```bash
composer install --no-dev --optimize-autoloader
```

سپس کل پروژه را به همراه پوشه:

```text
vendor/
```

روی هاست Upload کنید.

پوشه‌های زیر نیز باید قابلیت Write داشته باشند:

```text
storage/
bootstrap/cache/
```

---

# 🧪 تست

اجرای تست‌ها:

```bash
php artisan test
```

یا:

```bash
./vendor/bin/phpunit
```

## 🇮🇷 مرجع API

| متد | Endpoint | احراز هویت | Rate Limit | کاربرد |
|---|---|---|---|---|
| `POST` | `/api/auth/login` | ❌ عمومی | `5/min` | ورود کاربر و دریافت Sanctum Token |
| `POST` | `/api/auth/logout` | ✅ Sanctum | `120/min` | خروج کاربر و باطل کردن Token |
| `GET` | `/api/categories` | ❌ عمومی | `120/min` | دریافت لیست دسته‌بندی‌ها |
| `GET` | `/api/categories/{id}` | ❌ عمومی | `120/min` | دریافت آیتم‌های یک دسته‌بندی |
| `POST` | `/api/orders` | ❌ عمومی | `10/min` | ایجاد سفارش جدید |
| `GET` | `/api/payment/{orderId}` | ❌ عمومی | `10/min` | شروع فرآیند پرداخت سفارش |
| `GET` | `/api/payment/callback` | ❌ درگاه | `—` | دریافت Callback و تأیید پرداخت |
| `GET` | `/api/admin/orders` | ✅ Sanctum | `60/min` | دریافت لیست سفارش‌ها برای مدیریت |
| `POST` | `/api/admin/orders/{order}/deliver` | ✅ Sanctum | `60/min` | ثبت تحویل سفارش |
| `POST` | `/api/admin/orders/{order}/pay` | ✅ Sanctum | `60/min` | ثبت پرداخت سفارش |
| `POST` | `/api/admin/orders/{order}/cancel` | ✅ Sanctum | `60/min` | لغو سفارش |
| `GET` | `/api/admin/dashboard` | ✅ Sanctum | `60/min` | دریافت اطلاعات داشبورد مدیریت |
| `POST` | `/api/admin/categories` | ✅ Sanctum | `60/min` | ایجاد دسته‌بندی جدید |
| `POST` | `/api/admin/menu-items` | ✅ Sanctum | `60/min` | ایجاد آیتم منوی جدید |
| `PUT` | `/api/admin/menu-items/edit/{menuItem}` | ✅ Sanctum | `60/min` | ویرایش آیتم منو |
| `DELETE` | `/api/admin/menu-items/delete/{menuItem}` | ✅ Sanctum | `60/min` | حذف آیتم منو |

---

# 📄 License

این پروژه در حالت پیش‌فرض Private / Proprietary در نظر گرفته می‌شود، مگر اینکه License دیگری برای آن تعیین شده باشد.
