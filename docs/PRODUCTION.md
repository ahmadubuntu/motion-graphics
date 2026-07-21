# دستورالعمل تولید — Motion Graphics (Remotion)

راهنمای عملی برای پیش‌نمایش، تولید صدا، رندر ویدیو بدون صدا، و ساخت خروجی نهایی.

---

## پیش‌نیازها

```bash
node -v          # پیشنهاد: v18+
npm install
ffmpeg -version  # برای میکس صدا و ویدیو نهایی
```

| ابزار | کاربرد |
| --- | --- |
| Node / npm | پروژه Remotion |
| Remotion Studio | پیش‌نمایش زنده |
| ffmpeg | چسباندن narration به ویدیو |
| ElevenLabs API (اختیاری) | TTS داخل پروژه |

---

## ۱) پیش‌نمایش زنده

```bash
npm run studio
```

- آدرس معمولاً: `http://localhost:3000` یا `3001`
- کامپوزیشن اصلی: **`FlinkCDC`** (~۱۱۶ ثانیه، ۱۹۲۰×۱۰۸۰، ۳۰fps · ۸ صحنه)
- props را از سایدبار می‌توانید زنده ویرایش کنید

بررسی کیفیت کد:

```bash
npm run lint
```

---

## ۲) تولید صدا (Voiceover / TTS)

متن روایت **روی تصویر نیست**. منبع واحد متن:

| فایل | کاربرد |
| --- | --- |
| [`voiceover/flink-cdc/script.json`](../voiceover/flink-cdc/script.json) | ساخت‌یافته — برای API / اسکریپت / AI |
| [`voiceover/flink-cdc/script.txt`](../voiceover/flink-cdc/script.txt) | متن ساده برای کپی‌پیست |

خروجی مورد انتظار بعد از TTS (**۸ فایل**):

```
public/voiceover/flink-cdc/
  intro.mp3       # 01 Overview
  capture.mp3     # 02 Capture
  pipeline.mp3    # 03 Pipeline
  operators.mp3   # 04 Operators
  sinks.mp3       # 05 Deliver
  fraud.mp3       # 06 Fraud Detection (مثال کاربردی)
  compare.mp3     # 07 Flink vs Debezium (مزایا/معایب)
  summary.mp3     # 08 Summary
```

| id | صحنه | بازه تقریبی | موضوع روایت |
| --- | --- | --- | --- |
| `intro` | 01 | 0–11s | CDC چیست |
| `capture` | 02 | 10–26s | WAL و changelog |
| `pipeline` | 03 | 25–40s | معماری سر‌به‌سر |
| `operators` | 04 | 39–56s | اپراتورها و checkpoint |
| `sinks` | 05 | 55–68s | fan-out به مقصدها |
| `fraud` | 06 | 67–85s | مثال Fraud Detection |
| `compare` | 07 | 84–105s | مزایا/معایب Flink در برابر Debezium |
| `summary` | 08 | 104–116s | جمع‌بندی |

متن کامل هر قطعه: `voiceover/flink-cdc/script.json` و `script.txt`.

### روش A — ElevenLabs داخل همین پروژه

```bash
export ELEVENLABS_API_KEY=your_key
# اختیاری:
# export ELEVENLABS_VOICE_ID=JBFqnCBsd6RMkjVDRZzb

npm run voiceover:generate
```

بدون کلید، اسکریپت فقط مسیرها را چاپ می‌کند و خارج می‌شود.  
اسکریپت همهٔ `scenes` داخل `script.json` را می‌سازد (از جمله `fraud` و `compare`).

### روش B — AI / سرویس دیگر

1. محتوای `script.json` یا `script.txt` را به مدل/سرویس TTS بدهید.
2. برای **هر** `id` (هر ۸ تا) یک فایل MP3 بسازید — نام فایل = همان `id`.
3. فایل‌ها را در `public/voiceover/flink-cdc/` قرار دهید.

اگر فقط دو صحنهٔ جدید را دوباره می‌سازید:

```text
public/voiceover/flink-cdc/fraud.mp3
public/voiceover/flink-cdc/compare.mp3
```

بقیه را دست نزنید؛ بعد `npm run voiceover:track` را دوباره اجرا کنید.

### ساخت یک ترک صوتی زمان‌بندی‌شده

بعد از داشتن **هر ۸ فایل** MP3:

```bash
npm run voiceover:track
```

خروجی: `out/audio/FlinkCDC-voiceover.m4a`  
(هر قطعه از `startSec` مربوط در `script.json` شروع می‌شود.)

**نکته:** اگر یک کلیپ از بازهٔ صحنه‌اش طولانی‌تر باشد، روی صحنهٔ بعد هم‌پوشانی می‌کند — کلیپ‌ها را کوتاه کنید یا `endSec`/`startSec` را در اسکریپت هماهنگ کنید.

---

## ۳) تولید ویدیو بدون صدا (Silent)

ویدیوی تصویر بدون هیچ ترک صوتی Remotion (SFX و narration هر دو حذف می‌شوند):

```bash
npm run render:silent
```

معادل:

```bash
npx remotion render FlinkCDC out/FlinkCDC-silent.mp4 \
  --codec=h264 --crf=18 --muted
```

خروجی: `out/FlinkCDC-silent.mp4`

مناسب برای:
- ادیت در Premiere / DaVinci / Final Cut
- میکس جداگانه با narration
- ریویو تصویر بدون حواس‌پرتی صدا

---

## ۴) تولید ویدیو نهایی (تصویر + روایت)

ترتیب پیشنهادی:

```bash
# 1) صداها را بسازید / کپی کنید → public/voiceover/flink-cdc/*.mp3
npm run voiceover:generate          # اگر کلید ElevenLabs دارید

# 2) ترک narration یکپارچه
npm run voiceover:track

# 3) ویدیوی بی‌صدا
npm run render:silent

# 4) میکس نهایی
npm run render:final
```

خروجی نهایی: `out/FlinkCDC-final.mp4`

`render:final` اگر فایل‌های لازم نباشد، پیام خطای واضح می‌دهد.

دستی با ffmpeg:

```bash
ffmpeg -y \
  -i out/FlinkCDC-silent.mp4 \
  -i out/audio/FlinkCDC-voiceover.m4a \
  -map 0:v:0 -map 1:a:0 \
  -c:v copy -c:a aac -b:a 192k \
  -shortest \
  out/FlinkCDC-final.mp4
```

---

## ۵) رندرهای دیگر

### MP4 معمولی (با SFX داخل Remotion، بدون narration فایل‌های VO)

```bash
npx remotion render FlinkCDC out/FlinkCDC.mp4 --codec=h264 --crf=18
```

### هنوز یک فریم (برای چک طراحی)

```bash
npx remotion still FlinkCDC out/preview-frame.png --frame=400
```

### شفاف / ادیتور (کامپوزیشن‌های overlay)

```bash
# ProRes + alpha
npx remotion render TransparentOverlay out/TransparentOverlay.mov --codec=prores \
  --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png

# PNG sequence
npx remotion render TransparentOverlay out/TransparentOverlay/frame-%04d.png \
  --image-format=png
```

### لیست کامپوزیشن‌ها

```bash
npx remotion compositions
```

---

## ۶) تنظیمات تصویر

فایل: `src/lib/video.ts`

پیش‌فرض: **۱۹۲۰×۱۰۸۰ @ ۳۰fps**  
برای 4K / 60fps همان فایل را عوض کنید (مدت فریم‌ها با `seconds()` و `scenes.ts` هماهنگ بماند).

تایم‌لاین فصل‌های FlinkCDC: `src/compositions/FlinkCDC/scenes.ts`  
متن روایت: `voiceover/flink-cdc/script.json` (باید با بازه‌های زمانی هماهنگ بماند).

---

## ۷) ساختار خروجی‌ها

```
out/
  FlinkCDC-silent.mp4       # ویدیو بدون صدا
  FlinkCDC-final.mp4        # ویدیو نهایی
  audio/
    FlinkCDC-voiceover.m4a  # ترک روایت یکپارچه
  preview-*.png             # اختیاری — stillها

public/voiceover/flink-cdc/
  intro.mp3 … summary.mp3   # قطعات TTS خام

voiceover/flink-cdc/
  script.json / script.txt  # منبع متن (نه صدا)
```

پوشهٔ `out/` در git نادیده گرفته می‌شود.

---

## ۸) اسکریپت‌های npm

| دستور | کار |
| --- | --- |
| `npm run studio` | پیش‌نمایش |
| `npm run lint` | eslint + tsc |
| `npm run voiceover:generate` | TTS با ElevenLabs (نیاز به API key) |
| `npm run voiceover:track` | ساخت ترک narration زمان‌بندی‌شده |
| `npm run render:silent` | رندر ویدیو بدون صدا |
| `npm run render:final` | میکس silent + voiceover → نهایی |
| `npm run build` | bundle پروژه |
| `npm run upgrade` | ارتقای Remotion |

---

## ۹) عیب‌یابی سریع

| مشکل | راه‌حل |
| --- | --- |
| Studio بالا نمی‌آید | پورت را چک کنید؛ `npm run studio` دوباره |
| `voiceover:generate` کاری نمی‌کند | `ELEVENLABS_API_KEY` ست نشده |
| `voiceover:track` خطا می‌دهد | هر ۶ فایل `*.mp3` در `public/voiceover/flink-cdc/` باشد |
| `render:final` خطا می‌دهد | اول `render:silent` و `voiceover:track` |
| صدا از تصویر جلو/عقب است | `startSec` در `script.json` یا طول کلیپ‌ها را تنظیم کنید |
| فونت/رندر timeout | در `fonts.ts` فقط weight/subset لازم را لود کنید |
| شفافیت دیده نمی‌شود | در Studio چکربورد را روشن کنید؛ با ProRes/PNG خروجی بگیرید |

---

## ۱۰) آرشیو پروژه قبلی

نقشهٔ ایران / مسیر دوچرخه: `archive/iran-travel-map/`  
نحوهٔ برگرداندن: `archive/iran-travel-map/README.md`

---

## ۱۱) افزودن گرافیک جدید (خلاصه)

1. کامپوننت در `src/compositions/`
2. ثبت در `src/Root.tsx` با `id`، مدت، `schema`، `defaultProps`
3. در صورت نیاز narration: پوشهٔ `voiceover/<id>/` مشابه FlinkCDC
4. رندر: `npx remotion render <id> out/<id>.mp4 --codec=h264 --crf=18`
