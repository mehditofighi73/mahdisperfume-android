# خودکارسازی CI و انتشار Android

این مخزن اکنون دو GitHub Actions workflow دارد:

- `.github/workflows/ci.yml`: روی push به `main`، Pull Request و اجرای دستی، نصب قفل‌شدهٔ وابستگی‌ها، TypeScript، ESLint، Vitest و Android JavaScript export را اجرا می‌کند.
- `.github/workflows/release.yml`: با push یک tag از نوع `v*`، تست‌ها را دوباره اجرا می‌کند، پروژهٔ Native اندروید را با Expo Prebuild می‌سازد، APK Release را امضا و بررسی می‌کند، SHA-256 می‌سازد و هر دو فایل را به GitHub Release متصل می‌کند.

## نکتهٔ حیاتی امضا

نسخهٔ نصب‌شدنی فعلی v1.0.5 با SHA-1 گواهی زیر امضا شده است:

`9D:B5:48:DB:81:44:B2:93:8F:C8:7B:29:6D:B1:A0:E5:07:DB:EE:6E`

Workflow همین fingerprint را به‌صورت ثابت کنترل می‌کند و اگر امضا متفاوت باشد، انتشار را متوقف می‌کند. بنابراین حتی اگر یک keystore اشتباه در Secrets قرار گیرد، APK با هویت امضای متفاوت منتشر نخواهد شد.

برای فعال شدن Release باید چهار **Repository Secret مختص MahdisPerfume** در تنظیمات GitHub این مخزن تعریف شوند:

| Secret | مقدار موردنیاز |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | محتوای Base64 فایل keystore اصلی که APK نسخهٔ 1.0.5 را امضا کرده است |
| `ANDROID_KEYSTORE_PASSWORD` | رمز keystore اصلی |
| `ANDROID_KEY_ALIAS` | alias کلید داخل همان keystore |
| `ANDROID_KEY_PASSWORD` | رمز کلید |

کلید Gereh متعلق به برنامهٔ دیگری است و نباید در این مخزن استفاده شود. نام Secretها ممکن است یکسان باشد، اما مقدارها باید از keystore مهدیس باشند. SHA-1 به‌تنهایی امکان بازسازی کلید خصوصی را نمی‌دهد و APK نیز کلید خصوصی را در خود ندارد. فایل keystore یا رمزها را در Git commit نکنید.

## نسخه و tag

Workflow نسخهٔ tag را با `version` در `app.config.ts` تطبیق می‌دهد و package ID را نیز کنترل می‌کند. در وضعیت فعلی، سورس شاخهٔ main نسخهٔ 1.0.4 است، در حالی که آخرین APK نصب‌شدنی 1.0.5 است. پس برای Release بعدی ابتدا باید سورس به نسخهٔ بعدی و versionCode یکتا ارتقا یابد؛ tag موجود یا نسخهٔ قبلی را دوباره منتشر نکنید.

## وضعیت فعلی

اضافه شدن workflowها و اسکریپت پیکربندی امضای موقت در مخزن ثبت شده است. این تغییر به‌خودی‌خود به معنی موفق بودن اجرای CI، در دسترس بودن keystore یا ساخته شدن APK جدید نیست. تا زمان تأمین keystore اصلی مهدیس و اجرای موفق workflow، APK نسخهٔ 1.0.5 همان آخرین خروجی نصب‌شدنی تأییدشده باقی می‌ماند.
