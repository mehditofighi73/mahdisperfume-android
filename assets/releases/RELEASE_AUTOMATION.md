# خودکارسازی CI و انتشار Android

این مخزن دو GitHub Actions workflow دارد. `.github/workflows/ci.yml` روی push به `main`، Pull Request و اجرای دستی، TypeScript، ESLint، Vitest و Android JavaScript export را اجرا می‌کند. `.github/workflows/release.yml` با push یک tag از نوع `v*`، APK را اعتبارسنجی می‌کند، SHA-256 می‌سازد و فایل APK و checksum را به GitHub Release متصل می‌کند.

## دو روش انتشار

اگر APK هم‌نام با tag در `assets/releases/` موجود باشد، workflow همان فایل آماده‌شده در Dashboard را استفاده می‌کند و به keystore یا secrets امضا نیاز ندارد. workflow شناسهٔ بسته، versionName، versionCode و امضای APK را بررسی می‌کند و فقط در صورت تطبیق اثر انگشت امضای مورد انتظار، فایل را منتشر می‌کند.

اگر APK آماده در مخزن موجود نباشد، workflow از سورس شاخهٔ `main` build می‌سازد. در این روش نسخهٔ tag باید با `version` در `app.config.ts` برابر باشد و چهار Repository Secret مربوط به keystore باید تعریف شده باشند.

## امضای برنامه

اثر انگشت SHA-1 گواهی APKهای منتشرشدهٔ عطریات مهدیس باید برابر مقدار زیر باشد:

`9D:B5:48:DB:81:44:B2:93:8F:C8:7B:29:6D:B1:A0:E5:07:DB:EE:6E`

Workflow این fingerprint را کنترل می‌کند و اگر گواهی متفاوت باشد انتشار را متوقف می‌کند. SHA-1 به‌تنهایی امکان بازسازی کلید خصوصی را نمی‌دهد و فایل APK نیز کلید خصوصی را در خود ندارد. فایل keystore یا رمزهای آن را در Git commit نکنید.

## APK نسخهٔ 1.0.7

فایل `mahdisperfume-1.0.7.apk` از Dashboard ساخته و توسط مالک پروژه ارائه شده است. Manifest آن package برابر `space.manus.mahdisperfume.t262419456200312`، versionName برابر `1.0.7`، versionCode برابر `10007` و حداقل API برابر `24` را نشان می‌دهد. ساختار ZIP معتبر است، امضای Android v2 شناسایی شده و SHA-1 گواهی با مقدار ثبت‌شده در بالا مطابقت دارد. SHA-256 فایل `94f0a1d91274a7d28cb39f13172ef463976c8c447fa2b0f65206293543dd3801` است.

سورس ثبت‌شده در `main` همچنان نسخهٔ 1.0.4 است؛ Release v1.0.7 فایل نصب‌شدنی ساخته‌شده در Dashboard را جداگانه ارائه می‌کند. نصب روی دستگاه و پذیرش در Google Play Console به‌عنوان بخشی از این انتشار انجام نمی‌شوند.

## Secrets لازم برای build از سورس

برای مسیر build خودکار از سورس، چهار **Repository Secret مختص مخزن MahdisPerfume** لازم است:

| Secret | مقدار موردنیاز |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | محتوای Base64 فایل keystore اصلی امضای برنامه |
| `ANDROID_KEYSTORE_PASSWORD` | رمز keystore |
| `ANDROID_KEY_ALIAS` | alias کلید داخل keystore |
| `ANDROID_KEY_PASSWORD` | رمز کلید |

مقادیر این Secrets باید متعلق به اپ عطریات مهدیس باشند. کلید پروژهٔ دیگری را در این مخزن استفاده نکنید. تا زمان فراهم‌بودن credentialهای امضای اصلی، برای انتشار نسخهٔ نصب‌شدنی از مسیر APK آمادهٔ Dashboard استفاده کنید.
