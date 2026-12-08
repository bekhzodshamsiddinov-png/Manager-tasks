# United IT Club — Menejer vazifalari platformasi

Menejerning kunlik / haftalik / oylik vazifalari, kunlik hisobot va direktor nazorat paneli.

- **Menejer**: "Bugun" ro‘yxati (9 ta kunlik vazifa, har biri o‘z formasi bilan), haftalik va oylik vazifalar, kunlik hisobotni topshirish, Telegram uchun nusxa.
- **Direktor**: bugungi bajarilish %, kechikishlar, to‘lovlar va qarzdorlik, haftalik grafik, oylik kalendar, hisobotlarga izoh, menejerga bir martalik topshiriqlar, vazifalar / xodimlar / dars jadvali sozlamalari, vazifani bosqichma-bosqich topshirish.

## Texnologiya
Vite + React + Tailwind CSS. Ma’lumotlar Vercel Blob (private) da, `api/data.ts` serverless funksiya orqali.

## Sozlash (Vercel environment variables)
- `MANAGER_PIN` — menejer kirish PIN-kodi
- `DIRECTOR_PIN` — direktor kirish PIN-kodi
- `BLOB_READ_WRITE_TOKEN` — Blob store ulanganda avtomatik qo‘shiladi

PIN-kodni o‘zgartirish: Vercel → Project → Settings → Environment Variables, keyin Redeploy.
