<p align="center">
  <img src="./assets/images/icon.png" alt="لوگوی عطریات مهدیس" width="120" />
</p>

<h1 align="center">عطریات مهدیس — اپلیکیشن Android</h1>

<p align="center">
  اپلیکیشن فارسی و راست‌چین فروشگاه <a href="https://mahdisperfume.com">mahdisperfume.com</a>؛ ترکیبی از امکانات بومی کشف و پیگیری عطر با دسترسی مستقیم به فروشگاه رسمی.
</p>

## نسخه‌ها و دریافت APK

**سورس اپ:** 1.0.4 · **آخرین APK نصب‌شدنی:** 1.0.5 · **شناسهٔ Android:** `space.manus.mahdisperfume.t262419456200312` · **حداقل نسخهٔ Android:** 7.0 (API 24)

- [دانلود مستقیم APK نسخهٔ 1.0.5](https://github.com/mehditofighi73/mahdisperfume-android/releases/download/v1.0.5/mahdisperfume-1.0.5.apk)
- [Release فایل نصب‌شدنی v1.0.5](https://github.com/mehditofighi73/mahdisperfume-android/releases/tag/v1.0.5)
- [سورس و یادداشت‌های انتشار v1.0.4 — هدیه‌یاب عطر](https://github.com/mehditofighi73/mahdisperfume-android/releases/tag/v1.0.4)
- [نسخهٔ قبلی APK، 1.0.3](https://github.com/mehditofighi73/mahdisperfume-android/releases/download/v1.0.3/mahdisperfume-1.0.3.apk)
- [مشخصات و SHA-256 فایل‌های APK](./assets/releases/README.md)

کد سورس فعلی 1.0.4 است و Release v1.0.5 فایل APK ساخته‌شده در Dashboard را ارائه می‌کند. Manifest نسخهٔ 1.0.5، versionCode برابر 10005 و شناسهٔ برنامهٔ همین پروژه را نشان می‌دهد. SHA-1 گواهی داخل APK با اثر انگشت ارسالی برابر `9D:B5:48:DB:81:44:B2:93:8F:C8:7B:29:6D:B1:A0:E5:07:DB:EE:6E` است و امضای Android v2 در فایل وجود دارد. پذیرش آپلود در Google Play به تطبیق این گواهی با Upload key ثبت‌شده برای برنامه در Play Console بستگی دارد. مخزن خصوصی است؛ برای دانلود باید با حساب مجاز وارد شوید. SHA-256 فایل: `f46dcb9ce1fb07a0380a7f437b6b90ca33bd5046388c3d08f2711a2c1dce6288`.

## قابلیت‌ها

- رابط فارسی و راست‌چین، بهینه‌شده برای استفاده روی موبایل.
- جست‌وجو و مرور عطرها و دسترسی به صفحهٔ محصول فروشگاه.
- عطریاب دوحالتهٔ «برای خودم» و «برای هدیه» با میانبر مستقیم از خانه؛ پیشنهاد هدیه بر پایهٔ دادهٔ واقعی محصول، بودجه و دلیل قابل مشاهده.
- ذخیرهٔ علاقه‌مندی‌ها، مقایسهٔ هم‌زمان حداکثر سه عطر، یادداشت شخصی محصول و یادآور خرید.
- بخش حساب کاربری و پشتیبانی؛ ورود به حساب، سفارش‌ها و سبد خرید از مسیر رسمی فروشگاه.
- لینک‌های تماس، اینستاگرام و وب‌سایت رسمی.

## معماری و نگهداری داده

اپلیکیشن با React Native و Expo ساخته شده و مسیریابی صفحه‌ها را Expo Router انجام می‌دهد. برای تجربهٔ بومی Android، بخش‌هایی مانند عطریاب، مقایسه و علاقه‌مندی‌ها در خود اپ پیاده‌سازی شده‌اند؛ صفحات فروشگاهی نیز با WebView امن به دامنهٔ `https://mahdisperfume.com` متصل می‌شوند. اپلیکیشن نشانی‌های غیرمجاز یا ناامن را به‌عنوان صفحهٔ فروشگاه باز نمی‌کند.

ورود و تأیید حساب مطابق سازوکار فعلی فروشگاه در صفحهٔ رسمی حساب کاربری انجام می‌شود (`/my-account/`). اطلاعات ورود در اپ ذخیره نمی‌شود. مشاهده و مدیریت سبد خرید نیز به فروشگاه رسمی واگذار شده است؛ بنابراین اپ یک سامانهٔ جداگانه برای حساب، موجودی، قیمت یا سفارش‌ها ایجاد نمی‌کند.

داده‌های مخصوص تجربهٔ اپ — از جمله علاقه‌مندی‌ها، فهرست مقایسه، یادآورها، یادداشت‌های محصول و سابقهٔ ترجیحات عطریاب — با `AsyncStorage` به‌صورت محلی روی دستگاه نگهداری می‌شوند. پاسخ‌های حالت هدیه از پروفایل شخصی رایحه جدا هستند؛ این داده‌ها با حساب سایت همگام‌سازی نمی‌شوند و با حذف داده‌های اپ یا نصب مجدد ممکن است از بین بروند.

## فناوری‌ها

- **برنامه:** React Native 0.88، Expo SDK 58، TypeScript و Expo Router
- **اجزای رابط:** NativeWind، React Native WebView و Expo Notifications
- **لایهٔ ارتباطی/سرور:** tRPC و Express؛ لایهٔ پایگاه دادهٔ اختیاری با Drizzle ORM و MySQL
- **حالت محلی اپ:** React Context و AsyncStorage
- **سامانهٔ فروش:** وب‌سایت رسمی [mahdisperfume.com](https://mahdisperfume.com)

## ساختار مخزن

| مسیر | کاربرد |
| --- | --- |
| `app/` | صفحه‌ها و مسیرهای اپ، از جمله خانه، کاتالوگ، عطریاب، مقایسه، حساب و صفحهٔ فروشگاه |
| `components/` | اجزای رابط کاربری و WebView فروشگاه |
| `lib/` | وضعیت محلی، منطق پیشنهاد رایحه، دسترسی فروشگاه و ابزارهای مشترک |
| `server/` | سرور Express، روترهای tRPC و یکپارچه‌سازی‌های سمت سرور |
| `shared/` | انواع و قراردادهای مشترک بین کلاینت و سرور |
| `assets/` | آیکون‌ها، تصویرهای برنامه و فایل‌های انتشار Android |
| `tests/` | آزمون‌های پروژه |
| `drizzle/` | فایل‌های مرتبط با طرح و مهاجرت پایگاه داده |
| `plan.md`, `TODO.md`, `RESEARCH.md` | برنامه، کارهای ثبت‌شده و یادداشت‌های تحقیق پروژه |

## اجرای پروژه برای توسعه

### پیش‌نیازها

Node.js سازگار با Expo SDK 58، `pnpm` مطابق نسخهٔ قفل‌شدهٔ پروژه (`9.12.0`) و — برای اجرای Android — Android SDK به‌همراه شبیه‌ساز یا دستگاه متصل لازم است.

### نصب و اجرا

```bash
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` سرور توسعه و Metro برای وب را اجرا می‌کند. برای شروع محیط توسعهٔ Android روی دستگاه یا شبیه‌ساز:

```bash
pnpm android
```

### بررسی‌ها و دستورات متداول

```bash
pnpm check    # بررسی TypeScript
pnpm lint     # بررسی ESLint
pnpm test     # اجرای Vitest
pnpm build    # ساخت bundle سرور در dist/
pnpm start    # اجرای سرور ساخته‌شده
```

`pnpm android` فرمان اجرای توسعهٔ Expo است و `pnpm build` نیز bundle سرور را می‌سازد؛ هیچ‌کدام به‌تنهایی APK انتشار امضاشده تولید نمی‌کنند. برای نصب نسخهٔ آماده از لینک GitHub Releases در بالای این صفحه استفاده کنید.

## پیکربندی و امنیت

بسته به محیط اجرا، پیکربندی می‌تواند شامل شناسهٔ پروژه، نشانی‌های OAuth، نشانی API و تنظیمات اختیاری پایگاه داده باشد؛ برای نمونه `MANUS_PROJECT_ID`، `MANUS_OAUTH_PORTAL_URL`، `MANUS_OAUTH_API_URL`، `EXPO_PUBLIC_API_BASE_URL` و `DATABASE_URL`. متغیرهای لازم را در محیط توسعه یا میزبان امن تنظیم کنید. مقادیر محرمانه، کلید امضا و فایل‌های حاوی رمز را در Git قرار ندهید. مقادیر سمت‌سرور مانند `MANUS_JWT_SECRET` نباید وارد bundle عمومی کلاینت شوند.

## خودکارسازی تست و انتشار Android

- [راهنمای CI، امضای Release و Secrets](./assets/releases/RELEASE_AUTOMATION.md)
- Workflow بررسی سورس: [MahdisPerfume CI](./.github/workflows/ci.yml)
- Workflow ساخت APK امضاشده و انتشار GitHub: [Android Release](./.github/workflows/release.yml)

این workflowها برای حفظ دقیق گواهی نسخهٔ 1.0.5، fingerprint آن را قبل از انتشار کنترل می‌کنند. برای جزئیات keystore و پیش‌نیازهای فعال‌سازی، راهنمای بالا را بخوانید.

## وضعیت انتشار

فایل‌های `assets/releases/mahdisperfume-1.0.3.apk` و `assets/releases/mahdisperfume-1.0.5.apk` در مخزن حفظ شده‌اند. Release v1.0.5 فایل نصب‌شدنی 1.0.5 و Release v1.0.4 سورس ارتقای هدیه‌یاب را ارائه می‌کنند؛ مشخصات، منشأ و checksum هر APK در [`assets/releases/README.md`](./assets/releases/README.md) ثبت شده است.
