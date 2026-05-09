// utils/cache.js
// Cache sederhana berbasis Map dengan TTL (Time To Live)

class TTLCache {
  constructor(ttlMs = 10 * 60 * 1000) { // default 10 menit
    this.store = new Map();
    this.ttl = ttlMs;
  }

  set(key, value) {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + this.ttl
    });
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  has(key) {
    return this.get(key) !== null;
  }

  // Bersihkan entri kadaluarsa secara periodik
  startCleanup(intervalMs = 5 * 60 * 1000) {
    setInterval(() => {
      const now = Date.now();
      for (const [key, entry] of this.store.entries()) {
        if (now > entry.expiresAt) this.store.delete(key);
      }
    }, intervalMs);
  }
}

module.exports = new TTLCache();
