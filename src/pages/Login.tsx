import { ArrowRight, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../lib/store';
import { cn } from '../lib/format';
import { PROFILES } from '../lib/access';


export default function Login() {
  const { login } = useStore();
  const [p, setP] = useState(0);
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => login(PROFILES[p].nom, PROFILES[p].role), 650);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.1fr_1fr] bg-white">
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-ink p-12 text-white">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)', backgroundSize: '44px 44px' }} />
        <div className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-cobalt/40 blur-3xl" />
        <div className="absolute -bottom-48 -left-24 h-[420px] w-[420px] rounded-full bg-terracotta/25 blur-3xl" />
        <div className="relative">
          <div className="inline-flex rounded-2xl bg-white px-5 py-3 shadow-pop">
            <img src="/images/bim-trans-logo.png" alt="BIM TRANS SARL" className="h-20" />
          </div>
        </div>
        <div className="relative max-w-lg">
          <div className="text-[11px] font-bold text-terracotta">Transport • Douane • Logistique</div>
          <h1 className="mt-4 font-display text-6xl font-bold leading-[0.95]">ERP transit, douane et transport de BIM TRANS</h1>
          <p className="mt-5 text-slate-300 leading-relaxed">
            Transit, dédouanement, immatriculation, flotte et finance réunis dans une seule plateforme connectée à vos 5 hubs :
            Kinshasa, Lubumbashi, Matadi, Kasumbalesa et Kolwezi.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {[['5', 'hubs en RDC'], ['6', 'corridors suivis'], ['24/7', 'permanence opérations']].map(([v, l]) => (
              <div key={l} className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
                <div className="font-display text-3xl font-bold">{v}</div>
                <div className="text-xs text-slate-400">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative text-xs text-slate-500">© 2026 BIM TRANS SARL — Version de démonstration</div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <form onSubmit={submit} className="w-full max-w-md animate-in">
          <img src="/images/bim-trans-logo.png" alt="BIM TRANS" className="h-14 mb-8 lg:hidden" />
          <h2 className="text-2xl font-bold text-ink">Connexion à l’ERP</h2>
          <p className="mt-1 text-sm text-slate-500">Chaque profil n’ouvre que les modules de son poste. Le client ne voit que ses propres expéditions.</p>

          <div className="mt-6 space-y-1.5">
            {PROFILES.map((pr, i) => (
              <button
                type="button"
                key={pr.email}
                onClick={() => setP(i)}
                className={cn('flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-left transition-all',
                  p === i ? 'border-cobalt bg-cobalt-50/60 ring-2 ring-cobalt/15' : 'border-slate-200 hover:border-slate-300')}
              >
                <div>
                  <div className="text-sm font-semibold text-ink">{pr.nom}</div>
                  <div className="text-xs text-slate-500">{pr.role}</div>
                </div>
                <span className={cn('h-4 w-4 rounded-full border-2', p === i ? 'border-cobalt bg-cobalt shadow-[inset_0_0_0_2px_white]' : 'border-slate-300')} />
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-4">
            <label className="block">
              <span className="label">Adresse e-mail</span>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="m-input input pl-9" value={PROFILES[p].email} readOnly />
              </div>
            </label>
            <label className="block">
              <span className="label">Mot de passe</span>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="m-input input pl-9" type="password" value="demo-bimtrans" readOnly />
              </div>
            </label>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full mt-6 py-3">
            {loading ? 'Connexion…' : <>Se connecter <ArrowRight size={16} /></>}
          </button>
          <div className="mt-5 flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck size={14} /> Authentification à deux facteurs et journal d’audit activés en production.
          </div>
        </form>
      </div>
    </div>
  );
}
