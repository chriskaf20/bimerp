import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '../lib/format';

type Tone = 'blue' | 'green' | 'amber' | 'red' | 'slate' | 'teal' | 'orange';

const TONES: Record<Tone, string> = {
  blue: 'bg-cobalt-50 text-cobalt ring-cobalt/15',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/15',
  slate: 'bg-slate-100 text-slate-600 ring-slate-500/15',
  teal: 'bg-teal-50 text-teal-700 ring-teal-600/15',
  orange: 'bg-terracotta-50 text-terracotta ring-terracotta/20',
};

export function Badge({ tone = 'slate', children, dot }: { tone?: Tone; children: ReactNode; dot?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset whitespace-nowrap', TONES[tone])}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

const STATUS_TONE: Record<string, Tone> = {
  'En cours': 'blue', Alerte: 'amber', Bloqué: 'red', Clôturé: 'green',
  Payée: 'green', 'En attente': 'slate', Partielle: 'amber', 'En retard': 'red',
  Brouillon: 'slate', Envoyée: 'blue', Acceptée: 'green', Refusée: 'red', Expirée: 'amber',
  'En voyage': 'blue', Disponible: 'green', Maintenance: 'amber',
  'En route': 'blue', 'Attente frontière': 'amber', Chargement: 'teal', Arrivé: 'green',
  Actif: 'green', Congé: 'amber', Mission: 'blue',
  Import: 'blue', Export: 'orange', Transit: 'teal', 'Admission temporaire': 'slate',
  Approuvé: 'green', Refusé: 'red', Approuvée: 'green', Livrée: 'green', Planifiée: 'slate', Terminée: 'green', Faite: 'green',
  Neuf: 'blue', Bon: 'green', 'À réparer': 'amber', 'Hors service': 'red', Endommagé: 'red', 'À inspecter': 'amber',
  'Au port': 'amber', 'En transit': 'blue', 'Chez le client': 'teal', 'Vide à restituer': 'orange', Restitué: 'green',
  Ouverte: 'blue', 'En attente client': 'amber', Résolue: 'green', 'En traitement': 'amber', Clôturée: 'green',
  Programmée: 'teal', 'À signer': 'orange', Signé: 'green', Rejeté: 'red', 'À traiter': 'orange', Traité: 'green',
  'À démarrer': 'slate', 'À faire': 'slate', Validée: 'green',
  Candidature: 'slate', Présélection: 'blue', Entretien: 'teal', 'Test pratique': 'amber', Offre: 'green',
  Nouveau: 'slate', Qualifié: 'blue', Proposition: 'teal', Négociation: 'amber', Gagné: 'green',
  Haute: 'red', Moyenne: 'amber', Basse: 'slate', Normale: 'slate',
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={STATUS_TONE[status] ?? 'slate'} dot>{status}</Badge>;
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('card m-nolift', className)}>{children}</div>;
}

export function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3">
      <div>
        <h3 className="text-[15px] font-bold text-ink">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({ title, subtitle, actions, eyebrow }: { title: string; subtitle?: string; actions?: ReactNode; eyebrow?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        {eyebrow && <div className="text-[13px] font-semibold text-terracotta mb-1.5">{eyebrow}</div>}
        <h1 className="font-display text-[36px] leading-none font-bold text-ink">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-2">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Kpi({ label, value, hint, icon, tone = 'blue', trend }: {
  label: string; value: string; hint?: string; icon: ReactNode; tone?: 'blue' | 'orange' | 'green' | 'red' | 'amber'; trend?: { v: string; up: boolean };
}) {
  const bg = { blue: 'bg-cobalt-50 text-cobalt', orange: 'bg-terracotta-50 text-terracotta', green: 'bg-emerald-50 text-emerald-600', red: 'bg-red-50 text-red-600', amber: 'bg-amber-50 text-amber-600' }[tone];
  return (
    <div className="card m-nolift p-5">
      <div className="flex items-start justify-between">
        <div className={cn('h-10 w-10 rounded-lg grid place-items-center', bg)}>{icon}</div>
        {trend && (
          <span className={cn('text-xs font-semibold rounded-full px-2 py-0.5', trend.up ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600')}>
            {trend.up ? '▲' : '▼'} {trend.v}
          </span>
        )}
      </div>
      <div className="mt-4 text-[26px] font-bold tracking-tight text-ink leading-none">{value}</div>
      <div className="mt-1.5 text-[13px] font-medium text-slate-600">{label}</div>
      {hint && <div className="mt-0.5 text-xs text-slate-400">{hint}</div>}
    </div>
  );
}

export function Progress({ value, tone = 'blue', className }: { value: number; tone?: 'blue' | 'orange' | 'green' | 'red' | 'amber'; className?: string }) {
  const c = { blue: 'bg-cobalt', orange: 'bg-terracotta', green: 'bg-emerald-500', red: 'bg-red-500', amber: 'bg-amber-500' }[tone];
  return (
    <div className={cn('h-1.5 w-full rounded-full bg-slate-100 overflow-hidden', className)}>
      <div className={cn('h-full rounded-full transition-all duration-500', c)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children, footer, wide }: {
  open: boolean; onClose: () => void; title: string; subtitle?: string; children: ReactNode; footer?: ReactNode; wide?: boolean;
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/40 backdrop-blur-[2px] p-4 pt-[6vh]" onClick={onClose}>
      <div className={cn('card m-nolift w-full shadow-pop animate-in', wide ? 'max-w-3xl' : 'max-w-lg')} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-ink">{title}</h2>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"><X size={18} /></button>
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50/60 rounded-b-xl">{footer}</div>}
      </div>
    </div>
  );
}

/** Tabs with one indicator that slides to the clicked tab by transform alone (taste-skill motion.md, Tabs). */
export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const prev = useRef<{ x: number; w: number } | null>(null);
  const [ind, setInd] = useState<{ x: number; w: number; sx: number; anim: boolean }>({ x: 0, w: 0, sx: 1, anim: false });

  useLayoutEffect(() => {
    const el = wrap.current?.querySelector<HTMLButtonElement>(`[data-tab="${value}"]`);
    if (!el) return;
    const next = { x: el.offsetLeft + 8, w: el.offsetWidth - 16 };
    const p = prev.current;
    if (!p) { setInd({ ...next, sx: 1, anim: false }); prev.current = next; return; }
    // take the new size at once, start scaled to the old width at the old place, then settle
    setInd({ x: p.x, w: next.w, sx: p.w / next.w, anim: false });
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setInd({ ...next, sx: 1, anim: true })));
    prev.current = next;
    return () => cancelAnimationFrame(id);
  }, [value, tabs.length]);

  return (
    <div ref={wrap} role="tablist" className="relative flex gap-1 border-b border-slate-200 mb-5 overflow-x-auto">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          data-tab={t.id}
          onClick={() => onChange(t.id)}
          className={cn('relative px-4 py-2.5 text-sm font-semibold whitespace-nowrap', value === t.id ? 'text-cobalt' : 'text-slate-500 hover:text-slate-800')}
          style={{ transition: 'color 240ms var(--ease)' }}
        >
          {t.label}
          {t.count !== undefined && <span className={cn('ml-2 rounded-full px-1.5 py-0.5 text-[10px]', value === t.id ? 'bg-cobalt-50' : 'bg-slate-100')}>{t.count}</span>}
        </button>
      ))}
      <span
        aria-hidden
        className="absolute left-0 -bottom-px h-0.5 rounded-full bg-cobalt motion-reduce:!transition-none"
        style={{
          width: ind.w,
          transformOrigin: '0 50%',
          transform: `translateX(${ind.x}px) scaleX(${ind.sx})`,
          transition: ind.anim ? 'transform 240ms var(--m-ease-io, cubic-bezier(.65,0,.35,1))' : 'none',
        }}
      />
    </div>
  );
}

/** Real file-type icon (taste-skill icons.mjs, VSCode Icons set, MIT) */
export function FileIcon({ type, size = 28 }: { type: 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'image' | 'zip'; size?: number }) {
  const alt = { pdf: 'PDF', docx: 'Document Word', xlsx: 'Classeur Excel', pptx: 'Présentation PowerPoint', image: 'Image', zip: 'Archive ZIP' }[type];
  return <img src={`/icons/${type}.svg`} alt={alt} width={size} height={size} className="shrink-0" />;
}

/** Real brand icon in its own colours (taste-skill icons.mjs, Gil Barbara logos, CC0) */
export function BrandIcon({ name, size = 18 }: { name: 'whatsapp' | 'gmail' | 'google-meet' | 'teams' | 'windows' | 'apple'; size?: number }) {
  const alt = { whatsapp: 'WhatsApp', gmail: 'Gmail', 'google-meet': 'Google Meet', teams: 'Microsoft Teams', windows: 'Windows', apple: 'Apple' }[name];
  return <img src={`/icons/${name}.svg`} alt={alt} height={size} style={{ height: size, width: 'auto' }} className="shrink-0" />;
}

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const initials = name.split(' ').filter((p) => /[A-ZÉ]/.test(p[0] ?? '')).slice(0, 2).map((p) => p[0]).join('');
  const hues = ['bg-cobalt', 'bg-terracotta', 'bg-emerald-600', 'bg-teal-600', 'bg-amber-600', 'bg-sky-600'];
  const h = hues[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % hues.length];
  return (
    <div className={cn('rounded-full grid place-items-center text-white font-bold shrink-0', h)} style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {initials || '?'}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

export function Empty({ text }: { text: string }) {
  return <div className="py-14 text-center text-sm text-slate-400">{text}</div>;
}
