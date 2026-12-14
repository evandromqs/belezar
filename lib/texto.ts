export const limpar = (v: FormDataEntryValue | null | undefined, max = 200) =>
  String(v ?? "").trim().replace(/\s+/g, " ").slice(0, max);

export const emailValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

export function slugify(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "salao";
}

/** "45,90" | "45.90" | "R$ 1.234,50" -> centavos */
export function reaisParaCentavos(s: string): number | null {
  let t = s.replace(/[R$\s]/g, "");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  const n = Number(t);
  if (!isFinite(n) || n < 0 || n > 100000) return null;
  return Math.round(n * 100);
}
