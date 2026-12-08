import { useMemo } from 'react';
import { CORRIDORS, FRONTIERES, VILLES, type Suivi } from '../lib/corridors';
import { cn } from '../lib/format';

/*
 * Carte en projection équirectangulaire : coordonnées réelles des villes, aucune frontière dessinée à la main.
 * Trois cadrages : l'ensemble des corridors, le Copperbelt (zoom) et le corridor Ouest.
 */
export type Vue = 'ensemble' | 'copperbelt' | 'ouest';

const W = 600;
const BORNES: Record<Vue, { lon0: number; lon1: number; lat0: number; lat1: number; lat: number }> = {
  ensemble: { lon0: 20, lon1: 41, lat0: -3, lat1: -31, lat: -17 },
  copperbelt: { lon0: 24.6, lon1: 30.2, lat0: -9.7, lat1: -14.6, lat: -12 },
  ouest: { lon0: 12.9, lon1: 15.9, lat0: -3.75, lat1: -6.35, lat: -5 },
};

export const VUES: { id: Vue; label: string }[] = [
  { id: 'ensemble', label: 'Tous les corridors' },
  { id: 'copperbelt', label: 'Copperbelt' },
  { id: 'ouest', label: 'Corridor Ouest' },
];

/** Cadrage qui montre le mieux une position. */
export function vuePour(lat: number, lon: number): Vue {
  if (lon < 18) return 'ouest';
  const b = BORNES.copperbelt;
  return lon >= b.lon0 && lon <= b.lon1 && lat <= b.lat0 && lat >= b.lat1 ? 'copperbelt' : 'ensemble';
}

function projection(v: Vue) {
  const b = BORNES[v];
  const cos = Math.cos((Math.abs(b.lat) * Math.PI) / 180);
  const k = W / ((b.lon1 - b.lon0) * cos);
  const H = (b.lat0 - b.lat1) * k;
  const p = (lat: number, lon: number): [number, number] => [(lon - b.lon0) * cos * k, (b.lat0 - lat) * k];
  return { p, H, k };
}

/* Encart du corridor Ouest dans la vue d'ensemble, en haut à gauche. */
const IN = { x: 12, y: 12, w: 220, h: 168, lon0: 12.95, lon1: 15.75, lat0: -3.95, lat1: -6.1 };
const KI = (IN.w - 28) / ((IN.lon1 - IN.lon0) * Math.cos((5 * Math.PI) / 180));
const pin = (lat: number, lon: number): [number, number] => [IN.x + 14 + (lon - IN.lon0) * Math.cos((5 * Math.PI) / 180) * KI, IN.y + 30 + (IN.lat0 - lat) * KI];

const OUEST = new Set(CORRIDORS.find((c) => c.id === 'ouest')!.villes);

type Etiq = { dx: number; dy: number; a?: 'start' | 'end' | 'middle' } | null;
/** Placement des noms de villes par cadrage ; null = nom masqué pour éviter les chevauchements. */
const ETIQ: Record<Vue, Record<string, Etiq>> = {
  ensemble: {
    Durban: { dx: 10, dy: 4 }, Johannesburg: { dx: -10, dy: 4, a: 'end' }, Beitbridge: { dx: 11, dy: 4 }, Harare: { dx: 10, dy: 4 },
    Chirundu: { dx: 11, dy: 12 }, Lusaka: { dx: -9, dy: 4, a: 'end' }, 'Kapiri Mposhi': { dx: 10, dy: 8 }, Ndola: null, Kitwe: null, Chingola: null,
    Kasumbalesa: { dx: 11, dy: 4 }, Lubumbashi: { dx: -10, dy: 15, a: 'end' }, Likasi: null, Kolwezi: { dx: -9, dy: -6, a: 'end' },
    'Dar es Salaam': { dx: 0, dy: 19, a: 'middle' }, Morogoro: null, Iringa: { dx: 0, dy: -10, a: 'middle' }, Mbeya: { dx: 0, dy: -10, a: 'middle' },
    Tunduma: { dx: -11, dy: 14, a: 'end' }, Mpika: { dx: 10, dy: 4 },
    Matadi: { dx: 0, dy: 17, a: 'middle' }, 'Mbanza-Ngungu': { dx: 8, dy: 13 }, Kasangulu: null, Kinshasa: { dx: -9, dy: -3, a: 'end' },
  },
  copperbelt: {
    Kolwezi: { dx: 0, dy: -12, a: 'middle' }, Likasi: { dx: 0, dy: -12, a: 'middle' }, Lubumbashi: { dx: -11, dy: 4, a: 'end' },
    Kasumbalesa: { dx: -12, dy: 4, a: 'end' }, Chingola: { dx: -10, dy: 12, a: 'end' }, Kitwe: { dx: -10, dy: 6, a: 'end' },
    Ndola: { dx: 11, dy: 4 }, 'Kapiri Mposhi': { dx: 11, dy: 4 }, Mpika: { dx: -10, dy: 4, a: 'end' },
  },
  ouest: {
    Matadi: { dx: 0, dy: 20, a: 'middle' }, 'Mbanza-Ngungu': { dx: 11, dy: 14 }, Kasangulu: { dx: 11, dy: 4 }, Kinshasa: { dx: -11, dy: -4, a: 'end' },
  },
};

const PAYS: Record<Vue, [string, number, number][]> = {
  ensemble: [['RDC', -8.3, 29.6], ['ZAMBIE', -14.9, 24.6], ['TANZANIE', -4.9, 33.6], ['ZIMBABWE', -19.6, 26.2],
    ['AFRIQUE DU SUD', -28.3, 23.4], ['BOTSWANA', -23.0, 23.0], ['MOZAMBIQUE', -17.6, 36.0], ['Océan Indien', -25.5, 37.5]],
  copperbelt: [['RDC', -10.5, 28.6], ['ZAMBIE', -13.6, 26.0]],
  ouest: [['RDC', -5.0, 14.45]],
};

export function CorridorMap({ suivis, selected, onSelect, vue = 'ensemble', className }: {
  suivis: Suivi[]; selected?: string; onSelect?: (id: string) => void; vue?: Vue; className?: string;
}) {
  const { p, H } = useMemo(() => projection(vue), [vue]);
  const encart = vue === 'ensemble';
  const proj = (lat: number, lon: number) => (encart && lon < 18 ? pin(lat, lon) : p(lat, lon));
  const ligne = (pts: [number, number][]) => pts.map(([la, lo], i) => `${i ? 'L' : 'M'}${proj(la, lo).map((n) => n.toFixed(1)).join(',')}`).join(' ');
  const sel = suivis.find((s) => s.v.id === selected);
  const zoom = vue !== 'ensemble';

  const graticule = useMemo(() => {
    const b = BORNES[vue]; const pas = vue === 'ensemble' ? 5 : 1; const out: string[] = [];
    for (let lon = Math.ceil(b.lon0 / pas) * pas; lon <= b.lon1; lon += pas) out.push(`M${p(b.lat0, lon).join(',')} L${p(b.lat1, lon).join(',')}`);
    for (let lat = Math.floor(b.lat0 / pas) * pas; lat >= b.lat1; lat -= pas) out.push(`M${p(lat, b.lon0).join(',')} L${p(lat, b.lon1).join(',')}`);
    return out.join(' ');
  }, [vue, p]);

  return (
    <svg viewBox={`0 0 ${W} ${H.toFixed(0)}`} overflow="hidden" className={cn('w-full h-auto select-none', className)} role="img" aria-label="Carte des corridors routiers et position des camions">
      <rect width={W} height={H} fill="#F8FAFC" />
      <path d={graticule} stroke="#E2E8F0" strokeWidth={0.8} fill="none" />
      {PAYS[vue].map(([n, la, lo]) => {
        const ocean = n.startsWith('Océan');
        return <text key={n} x={p(la, lo)[0]} y={p(la, lo)[1]} textAnchor="middle" fontSize={ocean ? 12 : zoom ? 14 : 11.5} letterSpacing={ocean ? 0 : 3}
          className={ocean ? 'fill-sky-300 italic' : 'fill-slate-300 font-bold'}>{n}</text>;
      })}

      {encart && <>
        <rect x={IN.x} y={IN.y} width={IN.w} height={IN.h} rx={10} fill="#FFFFFF" stroke="#E2E8F0" />
        <text x={IN.x + 14} y={IN.y + 19} fontSize={11} className="fill-slate-500 font-bold">Corridor Ouest · Matadi → Kinshasa</text>
      </>}

      {CORRIDORS.map((c) => (
        <path key={c.id} d={ligne(c.villes.map((v) => [VILLES[v].lat, VILLES[v].lon]))} fill="none" stroke="#CBD5E1" strokeWidth={zoom ? 6 : 4.5} strokeLinecap="round" strokeLinejoin="round" />
      ))}

      {sel && <>
        <path d={ligne(sel.fait)} fill="none" stroke="#0042BD" strokeWidth={zoom ? 6 : 4.5} strokeLinecap="round" strokeLinejoin="round" />
        <path d={ligne(sel.reste)} fill="none" stroke="#D94E2A" strokeWidth={zoom ? 4 : 3.2} strokeDasharray="1 8" strokeLinecap="round" strokeLinejoin="round" />
      </>}

      {Object.values(VILLES).map((v) => {
        const [x, y] = proj(v.lat, v.lon);
        const e = ETIQ[vue][v.nom];
        const f = FRONTIERES.find((b) => b.nom === v.nom);
        const surTrajet = sel?.chemin.includes(v.nom);
        const fs = zoom ? 13.5 : 11.5;
        return (
          <g key={v.nom}>
            {v.frontiere
              ? <rect x={x - 6} y={y - 6} width={12} height={12} transform={`rotate(45 ${x} ${y})`} fill="#FFFFFF" stroke={f && f.attente >= 2 ? '#D94E2A' : '#64748B'} strokeWidth={2.2} />
              : <circle cx={x} cy={y} r={zoom ? 4.5 : OUEST.has(v.nom) ? 3.8 : 3.4} fill={surTrajet ? '#0B1B33' : '#94A3B8'} />}
            {e && <text x={x + e.dx} y={y + e.dy} textAnchor={e.a ?? 'start'} fontSize={fs} className={cn(surTrajet ? 'fill-ink font-bold' : 'fill-slate-500 font-medium')}>
              {v.nom}{f && <tspan className={f.attente >= 2 ? 'fill-terracotta font-bold' : 'fill-slate-400'}>{` · ${f.attente.toLocaleString('fr-FR')} j`}</tspan>}
            </text>}
          </g>
        );
      })}

      {suivis.map((s) => {
        const [x, y] = proj(s.pos[0], s.pos[1]);
        const isSel = s.v.id === selected;
        const fill = s.aLaFrontiere ? '#D97706' : s.retardJours > 0.5 ? '#D94E2A' : '#0042BD';
        const r = (isSel ? 10 : 8) * (zoom ? 1.15 : 1);
        return (
          <g key={s.v.id} onClick={() => onSelect?.(s.v.id)} className={onSelect ? 'cursor-pointer' : ''}>
            <title>{`${s.v.camion} · ${s.v.origine} → ${s.v.destination}`}</title>
            {isSel && <circle cx={x} cy={y} r={r * 2} fill={fill} opacity={0.2} className="map-pulse" style={{ transformOrigin: `${x}px ${y}px` }} />}
            <circle cx={x} cy={y} r={r} fill={fill} stroke="#FFFFFF" strokeWidth={2.5} />
            <rect x={x - r * 0.38} y={y - r * 0.26} width={r * 0.76} height={r * 0.52} rx={1} fill="#FFFFFF" />
            {isSel && zoom && <g>
              <rect x={x + 16} y={y - 30} width={s.v.camion.length * 7.6 + 18} height={24} rx={6} fill="#0B1B33" />
              <text x={x + 25} y={y - 13.5} fontSize={13} className="fill-white font-bold">{s.v.camion}</text>
            </g>}
          </g>
        );
      })}
    </svg>
  );
}
