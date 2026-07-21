# Voiceover — FlinkCDC (فارسی)

منبع واحد **متن** روایت (روی تصویر نمایش داده نمی‌شود).

| فایل | کاربرد |
| --- | --- |
| `script.json` | ساخت‌یافته — برای اسکریپت / AI / API |
| `script.txt` | متن ساده برای کپی‌پیست |

مدت کل ویدیو ≈ **۱۱۶ ثانیه** · **۸ صحنه**

## مسیر کامل تولید

راهنمای اصلی:

**→ [`docs/PRODUCTION.md`](../../docs/PRODUCTION.md)**

```bash
# 1) برای هر id یک MP3 بساز (یا ElevenLabs)
npm run voiceover:generate   # نیاز به ELEVENLABS_API_KEY

# 2) ترک یکپارچه
npm run voiceover:track      # → out/audio/FlinkCDC-voiceover.m4a

# 3–4) ویدیو
npm run render:silent
npm run render:final
```

## نام فایل‌های صوتی (۸ قطعه)

```
public/voiceover/flink-cdc/
  intro.mp3
  capture.mp3
  pipeline.mp3
  operators.mp3
  sinks.mp3
  fraud.mp3      # جدید — مثال Fraud Detection
  compare.mp3    # جدید — Flink vs Debezium
  summary.mp3
```

اگر فقط دو صحنهٔ جدید را دوباره می‌سازید، همین دو فایل را کنار بقیه بگذارید و دوباره `npm run voiceover:track` بزنید.
