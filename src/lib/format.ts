export const TODAY = new Date('2026-12-07T10:30:00');

const fix = (s: string) => s.replace(/\u202F/g, '\u00A0');

export function money(n: number, devise: 'USD' | 'CDF' = 'USD', compact = false): string {
  if (compact && Math.abs(n) >= 1000) {
    const v = Math.abs(n) >= 1_000_000 ? `${(n / 1_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} M` : `${(n / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} k`;
    return fix(devise === 'USD' ? `$${v}` : `${v} FC`);
  }
  const s = n.toLocaleString('fr-FR', { maximumFractionDigits: devise === 'USD' ? 2 : 0 });
  return fix(devise === 'USD' ? `$${s}` : `${s} FC`);
}

export function num(n: number): string {
  return fix(n.toLocaleString('fr-FR'));
}

export function date(d: string, withTime = false): string {
  const dt = new Date(d);
  const s = dt.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  return withTime ? `${s} · ${dt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}` : s;
}

export function daysFromToday(d: string): number {
  const a = new Date(d); a.setHours(0, 0, 0, 0);
  const b = new Date(TODAY); b.setHours(0, 0, 0, 0);
  return Math.round((a.getTime() - b.getTime()) / 86400000);
}

export function cn(...c: (string | false | null | undefined)[]): string {
  return c.filter(Boolean).join(' ');
}

export const TAUX_CDF = 2845; // 1 USD = 2 845 CDF (taux de démonstration)
