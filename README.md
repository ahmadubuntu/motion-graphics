# Motion graphics (Remotion)

پروژه Remotion + TypeScript برای موشن‌گرافیک و خروجی گرفتن برای ادیتور ویدیو.

## شروع سریع

```bash
npm install
npm run studio
```

کامپوزیشن اصلی: **`FlinkCDC`** (~۱۱۶ث، ۱۹۲۰×۱۰۸۰ @ ۳۰fps · ۸ صحنه)

## راهنماها

| مخاطب | فایل |
| --- | --- |
| **ایجنت / ساخت موشن جدید** | [`AGENTS.md`](AGENTS.md) |
| **تولید صدا / رندر / خروجی نهایی** | [`docs/PRODUCTION.md`](docs/PRODUCTION.md) |

خلاصه مسیر FlinkCDC:

```bash
# صدا (متن در voiceover/flink-cdc/)
npm run voiceover:generate    # اختیاری — نیاز به ELEVENLABS_API_KEY
# یا MP3ها را دستی در public/voiceover/flink-cdc/ بگذارید

npm run voiceover:track       # ترک narration زمان‌بندی‌شده
npm run render:silent         # ویدیو بدون صدا
npm run render:final          # ویدیو نهایی = تصویر + روایت
```

| خروجی | مسیر |
| --- | --- |
| متن روایت | `voiceover/flink-cdc/script.json` |
| قطعات TTS | `public/voiceover/flink-cdc/*.mp3` |
| ویدیو بی‌صدا | `out/FlinkCDC-silent.mp4` |
| ویدیو نهایی | `out/FlinkCDC-final.mp4` |

## ساختار

```
src/                    # کد Remotion
voiceover/flink-cdc/    # متن روایت (برای TTS)
public/voiceover/       # فایل‌های صوتی تولیدشده
docs/PRODUCTION.md      # راهنمای تولید
archive/iran-travel-map/ # بکاپ موشن قبلی (نقشه ایران)
out/                    # خروجی رندر (gitignored)
```

## اسکریپت‌ها

| دستور | کار |
| --- | --- |
| `npm run studio` | پیش‌نمایش |
| `npm run voiceover:generate` | TTS با ElevenLabs |
| `npm run voiceover:track` | میکس narration زمان‌بندی‌شده |
| `npm run render:silent` | رندر بدون صدا |
| `npm run render:final` | میکس نهایی |
| `npm run lint` | eslint + tsc |

جزئیات رندر ProRes/PNG، تنظیم canvas، افزودن گرافیک جدید و عیب‌یابی → [`docs/PRODUCTION.md`](docs/PRODUCTION.md)
