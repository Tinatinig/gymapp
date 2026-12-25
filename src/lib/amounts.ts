const VULGAR: Record<string, number> = { "⅛": 1 / 8, "¼": 1 / 4, "⅓": 1 / 3, "½": 1 / 2, "⅔": 2 / 3, "¾": 3 / 4 };
const BIG: Record<string, string> = { kg: "g", l: "ml", კგ: "გ", ლ: "მლ" };

function valueOf(text: string) {
  const glyph = text.match(/[⅛¼⅓½⅔¾]/)?.[0];
  if (glyph) return (Number(text.replace(glyph, "")) || 0) + VULGAR[glyph];
  const [, whole, top, bottom] = text.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/) ?? [];
  return bottom ? Number(whole ?? 0) + Number(top) / Number(bottom) : Number(text.replace(",", "."));
}
function spoken(n: number) {
  const whole = Math.floor(n), rest = n - whole;
  const [mark] = ([["", 0], ...Object.entries(VULGAR), ["+", 1]] as [string, number][]).reduce((a, b) => (Math.abs(b[1] - rest) < Math.abs(a[1] - rest) ? b : a));
  return mark === "+" ? `${whole + 1}` : `${whole || ""}${mark}` || "⅛";
}

/**
 * One ingredient line for a bigger or smaller portion: "50 g oats" at 1.25 gives "65 g oats".
 * shortcut: amounts written as words ("half an avocado") stay as they are, handle them if recipes start using them.
 */
export function scaled(line: string, portion: number) {
  if (portion === 1) return line;
  const m = line.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d*\s?[⅛¼⅓½⅔¾]|\d+(?:[.,]\d+)?)(?:(\s*)(kg|g|ml|l|კგ|გ|მლ|ლ)(?=\s))?(\s[^\d⅛¼⅓½⅔¾]*)$/);
  // A line such as "1 tin (120 g)" has two amounts, so the sum is left visible instead of guessed.
  if (!m) return /[\d⅛¼⅓½⅔¾]/.test(line) ? `${line} × ${portion}` : line;
  const [, amount, space, unit, rest] = m;
  if (!unit) return spoken(valueOf(amount) * portion) + rest;
  const small = BIG[unit];
  // "1,000 ml" and "1.000 g" are a thousand, not one.
  const n = (small ? valueOf(amount) * 1000 : /^\d{1,3}[.,]\d{3}$/.test(amount) ? Number(amount.replace(/[.,]/, "")) : valueOf(amount)) * portion;
  return `${n < 20 ? Math.max(1, Math.round(n)) : Math.round(n / 5) * 5}${space}${small ?? unit}${rest}`;
}
