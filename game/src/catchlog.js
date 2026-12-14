// catchlog.js — the day's counted catch: every fish weighed, priced and listed,
// the coin purse, and the species collection. This is what the day was worth.
export function makeLog() {
  return {
    day: 1, coins: 40, entries: [], collection: {}, best: null,
    totalFish: 0, totalKg: 0, totalCoins: 0,
    add(sp, kg) {
      const coins = Math.max(2, Math.round(kg * sp.coinsPerKg));
      const e = { id: sp.id, name: sp.name, kg, coins };
      this.entries.unshift(e);
      this.coins += coins;
      this.totalFish += 1; this.totalKg += kg; this.totalCoins += coins;
      this.collection[sp.id] = (this.collection[sp.id] || 0) + 1;
      if (!this.best || kg > this.best.kg) this.best = e;
      return e;
    },
    spend(n) { if (this.coins < n) return false; this.coins -= n; return true; },
    newDay() {
      this.day += 1; this.entries = []; this.best = null;
      this.totalFish = 0; this.totalKg = 0; this.totalCoins = 0;
    },
    speciesSeen() { return Object.keys(this.collection).length; },
  };
}
