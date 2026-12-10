<p align="center">
  <img src="./assets/images/icon.png" alt="لوگوی عطریات مهدیس" width="120" />
</p>

<h1 align="center">عطریات مهدیس — اپلیکیشن Android</h1>

<p align="center">
  اپلیکیشن فارسی و راست‌چین فروشگاه <a href="https://mahdisperfume.com">mahdisperfume.com</a>؛ ترکیبی از امکانات بومی کشف و پیگیری عطر با دسترسی مستقیم به فروشگاه رسمی.
</p>

## نسخه‌ها و دریافت APK

**سورس اپ:** 1.0.4 · **آخرین APK نصب‌شدنی:** 1.0.7 · **شناسهٔ Android:** `space.manus.mahdisperfume.t262419456200312` · **حداقل نسخهٔ Android:** 7.0 (API 24)

- [دانلود مستقیم APK نسخهٔ 1.0.7](https://github.com/mehditofighi73/mahdisperfume-android/releases/download/v1.0.7/mahdisperfume-1.0.7.apk)
- [Release فایل نصب‌شدنی v1.0.7](https://github.com/mehditofighi73/mahdisperfume-android/releases/tag/v1.0.7)
- [نسخهٔ قبلی APK، 1.0.5](https://github.com/mehditofighi73/mahdisperfume-android/releases/download/v1.0.5/mahdisperfume-1.0.5.apk)
- [سورس و یادداشت‌های انتشار v1.0.4 — هدیه‌یاب عطر](https://github.com/mehditofighi73/mahdisperfume-android/releases/tag/v1.0.4)
- [نسخهٔ قبلی APK، 1.0.3](https://github.com/mehditofighi73/mahdisperfume-android/releases/download/v1.0.3/mahdisperfume-1.0.3.apk)
- [مشخصات و SHA-256 فایل‌های APK](./assets/releases/README.md)

کد سورس ثبت‌شده در `main` همچنان نسخهٔ 1.0.4 است؛ APK نسخهٔ 1.0.7 جداگانه در Dashboard ساخته و برای انتشار ارائه شده است. Manifest فایل، versionCode برابر 10007 و شناسهٔ برنامهٔ همین پروژه را نشان می‌دهد.

SHA-1 گواهی APK با اثر انگشت نسخهٔ 1.0.5 برابر است و امضای Android v2 در فایل وجود دارد. SHA-256 فایل `94f0a1d91274a7d28cb39f13172ef463976c8c447fa2b0f65206293543dd3801` است. ساختار APK و نسخهٔ آن بررسی شده‌اند؛ نصب روی دستگاه یا پذیرش در Play Console در این کار انجام نشده است. لینک دانلود مستقیم GitHub Release در بالای همین صفحه قرار دارد.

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

Workflow انتشار، اگر APK متناظر با tag از قبل در `assets/releases/` باشد، نسخه، package و گواهی آن را بررسی و APK و SHA-256 را منتشر می‌کند. در غیر این صورت، از سورس build می‌سازد و به secrets کلید امضا نیاز دارد. برای جزئیات keystore و پیش‌نیازها، راهنمای بالا را بخوانید.

## وضعیت انتشار

فایل‌های `assets/releases/mahdisperfume-1.0.3.apk`، `assets/releases/mahdisperfume-1.0.5.apk` و `assets/releases/mahdisperfume-1.0.7.apk` در مخزن نگهداری می‌شوند. Release v1.0.7 فایل نصب‌شدنی آخر را ارائه می‌کند؛ Release v1.0.5 نسخهٔ قبلی و Release v1.0.4 سورس ارتقای هدیه‌یاب را نگه می‌دارند. مشخصات، منشأ و checksum هر APK در [`assets/releases/README.md`](./assets/releases/README.md) ثبت شده است.
