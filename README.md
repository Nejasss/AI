# NVIDIA NIM Terminal — Vercel Deploy

AI Chat interface untuk NVIDIA NIM API, dengan Vercel Serverless proxy
untuk menghindari CORS issue.

## Struktur Project

```
nim-vercel/
├── api/
│   └── chat.js          ← Serverless function (proxy ke NVIDIA)
├── public/
│   └── index.html       ← Frontend chat UI
├── package.json
└── vercel.json          ← Routing config
```

## Cara Deploy ke Vercel

### 1. Install Vercel CLI
```bash
npm install -g vercel
```

### 2. Login
```bash
vercel login
```

### 3. Deploy (dari folder nim-vercel/)
```bash
cd nim-vercel
vercel deploy --prod
```

### 4. Selesai!
Vercel akan kasih URL seperti:
`https://nim-terminal-xxxx.vercel.app`

---

## Cara Pakai

1. Buka URL project Vercel kamu
2. Daftar API key gratis di https://build.nvidia.com
3. Paste API key (prefix `nvapi-`) di sidebar kiri
4. Pilih model dari list (100+ model gratis)
5. Chat!

---

## Flow Request

```
Browser (index.html)
  → POST /api/chat  [X-Api-Key: nvapi-xxx]
    → Vercel Serverless Function (api/chat.js)
      → POST https://integrate.api.nvidia.com/v1/chat/completions
        ← Response JSON
      ← Forward response
    ← JSON ke browser
```

CORS issue solved karena request ke NVIDIA dilakukan server-side
oleh Vercel function, bukan langsung dari browser.

---

## Notes

- API key dikirim via `X-Api-Key` header (tidak masuk ke URL/log)
- Key disimpan di `sessionStorage` browser (hilang saat tab ditutup)
- Rate limit NVIDIA: 40 request/menit (free tier)
- Max tokens default: 1024 (bisa di-adjust via slider)
