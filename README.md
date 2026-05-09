# 📖 WikiBot — Discord Wikipedia Search Bot

Bot Discord untuk mencari artikel Wikipedia langsung dari server, dengan dukungan bahasa Indonesia dan Inggris.

---

## ✨ Fitur

| Command | Deskripsi |
|---|---|
| `/wiki <topik> [bahasa]` | Ringkasan artikel + link lengkap, dengan **autocomplete** saat mengetik |
| `/search <query> [bahasa]` | Cari hingga 8 artikel sekaligus, pilih dari **dropdown menu** |

- 🔍 **Autocomplete** — saran artikel muncul otomatis saat mengetik di `/wiki`
- ⚡ **Cache** — hasil disimpan 10 menit, hemat request ke Wikipedia
- 🇮🇩 / 🇬🇧 **Dua bahasa** — Wikipedia Indonesia & Inggris, dipilih per command
- 🛡️ **Error handling** — pesan error yang ramah, bot tidak crash

---

## 🚀 Setup

### 1. Clone & install
```bash
git clone <repo-url>
cd wiki-bot
npm install
```

### 2. Konfigurasi `.env`
```bash
cp .env.example .env
```
Isi file `.env` dengan:
```env
DISCORD_TOKEN=token_bot_kamu
CLIENT_ID=client_id_aplikasi
GUILD_ID=id_server_discord
```

> Dapatkan token & client ID dari [Discord Developer Portal](https://discord.com/developers/applications)

### 3. Daftarkan slash commands (sekali saja)
```bash
npm run deploy
```

### 4. Jalankan bot
```bash
npm start
```

---

## 📁 Struktur Project

```
wiki-bot/
├── commands/
│   ├── wiki.js          # Command /wiki + autocomplete
│   └── search.js        # Command /search + dropdown handler
├── utils/
│   ├── cache.js         # In-memory TTL cache
│   ├── wikipedia.js     # Wikipedia API helper
│   └── embed.js         # Discord embed builder
├── index.js             # Entry point
├── deploy-commands.js   # Script pendaftaran slash commands
├── .env.example
└── package.json
```

---

## 🔧 Cara kerja Cache

- Setiap hasil search & summary disimpan **10 menit**
- Cache dibersihkan otomatis setiap **5 menit**
- Key format: `summary:id:soekarno`, `search:en:black hole:8`

---

## 📝 Catatan

- Slash commands didaftarkan per-server (guild), bukan global, agar update instan
- Untuk deploy ke semua server: ganti `applicationGuildCommands` → `applicationCommands` di `deploy-commands.js` (update butuh 1 jam)
