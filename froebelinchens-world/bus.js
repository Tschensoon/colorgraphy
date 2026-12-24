// Nachrichten zwischen den Modulen, ohne three.js
const hoerer = {};
export const bus = { hoere(n, fn) { (hoerer[n] ||= []).push(fn); return () => { hoerer[n] = hoerer[n].filter((f) => f !== fn); }; }, sende(n, d = {}) { for (const fn of hoerer[n] || []) fn(d); } };
