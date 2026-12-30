/** Input coercion for server actions. Everything a browser sends goes through these before it reaches MongoDB. */
export const str = (v, max = 200) =>
  (typeof v === "string" || typeof v === "number" ? String(v) : "").trim().slice(0, max);

export const email = (v) => {
  const s = str(v, 200).toLowerCase();
  return /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/.test(s) ? s : "";
};

export const phone = (v) => {
  const digits = str(v, 30).replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : "";
};

export const pincode = (v) => (/^[1-9]\d{5}$/.test(str(v, 10)) ? str(v, 10) : "");

export const money = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0;
};

export const int = (v, min = 0, max = 1e6) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
};

export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
