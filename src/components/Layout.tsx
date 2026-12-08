import {
  BarChart3, Bell, Briefcase, Building2, Car, ChevronDown, CircleCheck, FileText, FolderKanban, Globe2, LayoutDashboard,
  LogOut, Menu, Receipt, RotateCcw, Search, Settings, Truck, Users, Wallet, X, AlertTriangle, Info,
  Landmark, Flag, Warehouse, MessagesSquare, Laptop, UserRoundCog, Check, Calculator,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { HUBS } from '../data/types';
import { NOTIFICATIONS } from '../data/mock';
import { useStore } from '../lib/store';
import { PROFILES, useAccess } from '../lib/access';
import { cn } from '../lib/format';
import { Avatar } from './ui';

const NAV = [
  { section: 'Pilotage', items: [
    { to: '/', label: 'Tableau de bord', icon: LayoutDashboard },
    { to: '/direction', label: 'Direction générale', icon: Landmark },
    { to: '/missions', label: 'Missions & objectifs', icon: Flag },
    { to: '/rapports', label: 'Rapports & analyses', icon: BarChart3 },
  ] },
  { section: 'Opérations', items: [
    { to: '/dossiers', label: 'Dossiers de transit', icon: FolderKanban, badge: 'dossiers' as const },
    { to: '/simulateur', label: 'Simulateur droits & taxes', icon: Calculator },
    { to: '/logistique', label: 'Logistique & entrepôts', icon: Warehouse },
    { to: '/flotte', label: 'Flotte & voyages', icon: Truck },
    { to: '/vehicules', label: 'Véhicules & immatriculation', icon: Car },
  ] },
  { section: 'Clients & marketing', items: [
    { to: '/relation-client', label: 'Relation client', icon: MessagesSquare },
    { to: '/cotations', label: 'Cotations', icon: FileText },
    { to: '/clients', label: 'Clients', icon: Building2 },
    { to: '/portail', label: 'Portail client', icon: Globe2 },
  ] },
  { section: 'Finance', items: [
    { to: '/facturation', label: 'Facturation', icon: Receipt },
    { to: '/tresorerie', label: 'Trésorerie & caisses', icon: Wallet },
  ] },
  { section: 'Ressources', items: [
    { to: '/rh', label: 'Ressources humaines', icon: Users },
    { to: '/biens', label: 'Biens & équipements', icon: Laptop },
  ] },
];

const TITLES: Record<string, string> = {
  '': 'Tableau de bord', dossiers: 'Dossiers de transit', vehicules: 'Véhicules & immatriculation', flotte: 'Flotte & voyages',
  cotations: 'Cotations', clients: 'Clients', facturation: 'Facturation', tresorerie: 'Trésorerie & caisses', rh: 'Ressources humaines',
  portail: 'Portail client', rapports: 'Rapports & analyses', direction: 'Direction générale', missions: 'Missions & objectifs',
  simulateur: 'Simulateur droits & taxes', logistique: 'Logistique & entrepôts', 'relation-client': 'Relation client', biens: 'Biens & équipements',
};

export default function Layout() {
  const { user, login, logout, hub, setHub, dossiers, toasts, resetDemo } = useStore();
  const { canSee, role, profile } = useAccess();
  const isClient = role === 'client';
  const nav = NAV.map((g) => ({ ...g, items: g.items.filter((it) => canSee(it.to.slice(1))) })).filter((g) => g.items.length > 0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [q, setQ] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const actifs = dossiers.filter((d) => d.statut !== 'Clôturé').length;
  const crumb = isClient ? 'Espace client' : TITLES[location.pathname.split('/')[1] ?? ''] ?? '';
  const switchTo = (i: number) => { const p = PROFILES[i]; setUserOpen(false); setHub('Tous'); login(p.nom, p.role); navigate('/'); };

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const v = q.trim().toUpperCase();
    if (!v) return;
    const hit = dossiers.find((d) => d.id.includes(v) || d.conteneurs.some((c) => c.replace(/\s/g, '').includes(v.replace(/\s/g, ''))));
    navigate(hit ? `/dossiers/${hit.id}` : `/dossiers?q=${encodeURIComponent(q.trim())}`);
    setQ('');
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-slate-300">
      <div className="flex items-center gap-3 px-5 h-16 border-b border-white/5">
        <div className="h-9 w-9 rounded-lg bg-white grid place-items-center p-1">
          <img src="/images/bim-trans-emblem.png" alt="" className="max-h-full" />
        </div>
        <div className="leading-tight">
          <div className="font-display text-[19px] font-bold text-white">BIM TRANS</div>
          <div className="text-[10px] font-semibold text-slate-400">ERP · Logistique</div>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4 space-y-5">
        {nav.map((g) => (
          <div key={g.section}>
            <div className="px-3 mb-1.5 text-[10px] font-bold text-slate-500">{g.section}</div>
            <div className="space-y-0.5">
              {g.items.map((it) => (
                <NavLink
                  key={it.to}
                  to={it.to}
                  end={it.to === '/'}
                  className={({ isActive }) => cn(
                    'group flex items-center gap-3 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors',
                    isActive ? 'bg-cobalt text-white shadow-[0_6px_18px_-6px_rgba(0,66,189,.7)]' : 'hover:bg-white/5 hover:text-white',
                  )}
                >
                  <it.icon size={17} strokeWidth={2} />
                  <span className="flex-1">{it.label}</span>
                  {'badge' in it && <span className="rounded-md bg-terracotta px-1.5 py-0.5 text-[10px] font-bold text-white">{actifs}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="m-3 rounded-xl bg-white/5 p-3.5 ring-1 ring-white/10">
        <div className="flex items-center gap-2 text-xs font-semibold text-white"><span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" /> Permanence opérations 24/7</div>
        <div className="mt-1 text-[11px] text-slate-400">5 hubs connectés · synchronisé il y a 1 min</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* Sidebar desktop */}
      {!isClient && <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>}
      {/* Sidebar mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64">{sidebar}</aside>
          <button className="absolute left-[268px] top-4 text-white" onClick={() => setMobileOpen(false)}><X /></button>
        </div>
      )}

      <div className={isClient ? '' : 'lg:pl-64'}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur lg:px-8">
          {isClient ? <img src="/images/bim-trans-logo.png" alt="BIM TRANS" className="h-9" /> : <button className="lg:hidden rounded-md p-2 hover:bg-slate-100" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>}
          <div className="hidden md:block text-sm text-slate-400">
            BIM TRANS SARL <span className="mx-1.5">/</span><span className="font-semibold text-ink">{crumb}</span>
          </div>
          {isClient && <div className="ml-auto" />}
          {canSee('dossiers') && <form onSubmit={search} className="ml-auto relative w-full max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="N° dossier, conteneur…" className="m-input input pl-9 bg-slate-50" />
          </form>}
          {!canSee('dossiers') && !isClient && <div className="ml-auto" />}
          {!isClient && <div className="relative">
            <Building2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-cobalt pointer-events-none" />
            <select value={hub} onChange={(e) => setHub(e.target.value as typeof hub)} className="m-input input pl-8 pr-8 font-semibold text-ink bg-white appearance-none cursor-pointer w-auto">
              <option value="Tous">Tous les hubs</option>
              {HUBS.map((h) => <option key={h}>{h}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>}

          {!isClient && <div className="relative" ref={notifRef}>
            <button onClick={() => setNotifOpen((o) => !o)} className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100">
              <Bell size={19} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-terracotta ring-2 ring-white" />
            </button>
            {notifOpen && (
              <div className="absolute right-0 mt-2 w-[360px] card shadow-pop animate-in overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                  <span className="font-bold text-sm">Notifications</span>
                  <span className="text-xs text-cobalt font-semibold">{NOTIFICATIONS.length} nouvelles</span>
                </div>
                {NOTIFICATIONS.map((n) => (
                  <div key={n.id} className="flex gap-3 px-4 py-3 border-b border-slate-50 hover:bg-slate-50">
                    <div className={cn('mt-0.5 h-7 w-7 rounded-full grid place-items-center shrink-0',
                      n.type === 'danger' ? 'bg-red-50 text-red-600' : n.type === 'warning' ? 'bg-amber-50 text-amber-600' : n.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-cobalt-50 text-cobalt')}>
                      {n.type === 'success' ? <CircleCheck size={15} /> : n.type === 'info' ? <Info size={15} /> : <AlertTriangle size={15} />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold">{n.titre}</div>
                      <div className="text-xs text-slate-500">{n.texte}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{n.temps}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>}

          <div className="relative" ref={userRef}>
            <button onClick={() => setUserOpen((o) => !o)} className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 hover:bg-slate-100">
              <Avatar name={user?.nom ?? 'U'} size={34} />
              <div className="hidden xl:block text-left leading-tight">
                <div className="text-[13px] font-semibold text-ink">{user?.nom}</div>
                <div className="text-[11px] text-slate-500">{user?.role}</div>
              </div>
              <ChevronDown size={14} className="text-slate-400" />
            </button>
            {userOpen && (
              <div className="absolute right-0 mt-2 w-72 card shadow-pop p-1.5 animate-in">
                <div className="px-3 pt-2 pb-1 text-[11px] font-semibold text-slate-400 flex items-center gap-1.5"><UserRoundCog size={13} /> Voir la démo avec un autre profil</div>
                {PROFILES.map((p, i) => (
                  <button key={p.id} onClick={() => switchTo(i)} className={cn('flex w-full items-center gap-2.5 rounded-md px-3 py-1.5 text-left hover:bg-slate-50', p.id === profile.id && 'bg-cobalt-50')}>
                    <Avatar name={p.nom} size={26} />
                    <span className="min-w-0 flex-1 leading-tight"><span className="block text-[13px] font-semibold text-ink">{p.nom}</span><span className="block text-[11px] text-slate-500">{p.role}</span></span>
                    {p.id === profile.id && <Check size={14} className="text-cobalt" />}
                  </button>
                ))}
                <div className="my-1 border-t border-slate-100" />
                <button className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm hover:bg-slate-50"><Briefcase size={15} /> Mon profil</button>
                <button className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm hover:bg-slate-50"><Settings size={15} /> Paramètres</button>
                <button onClick={() => { resetDemo(); setUserOpen(false); }} className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm hover:bg-slate-50"><RotateCcw size={15} /> Réinitialiser la démo</button>
                <div className="my-1 border-t border-slate-100" />
                <button onClick={logout} className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50"><LogOut size={15} /> Se déconnecter</button>
              </div>
            )}
          </div>
        </header>

        <main className={cn('px-4 py-7 lg:px-8 max-w-[1600px]', isClient && 'mx-auto')}>
          <Outlet />
        </main>
      </div>

      {/* Toasts */}
      <div className="fixed bottom-5 right-5 z-[60] space-y-2">
        {toasts.map((t) => (
          <div key={t.id} className={cn('flex items-center gap-2.5 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-pop animate-in',
            t.tone === 'success' ? 'bg-ink' : t.tone === 'danger' ? 'bg-red-600' : 'bg-cobalt')}>
            <CircleCheck size={16} className={t.tone === 'success' ? 'text-emerald-400' : ''} /> {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
