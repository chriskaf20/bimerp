import { ArrowLeft, Lock } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAccess, type Page } from '../lib/access';

/** Affiche la page seulement si le rôle connecté y a droit. */
export function Gate({ page, children }: { page: Page; children: ReactNode }) {
  const { canSee, home, profile } = useAccess();
  if (canSee(page)) return <>{children}</>;
  // Le tableau de bord n'existe pas pour ce rôle : on l'envoie sur son premier module.
  if (page === '') return <Navigate to={home} replace />;
  return (
    <div className="mx-auto mt-16 max-w-md text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-terracotta-50 text-terracotta"><Lock size={24} /></div>
      <h1 className="mt-5 font-display text-3xl font-bold text-ink">Accès réservé</h1>
      <p className="mt-2 text-sm text-slate-500">
        Le profil <b className="text-ink">{profile.role}</b> n’a pas accès à ce module.
        La demande d’accès passe par la direction générale et reste tracée dans le journal d’audit.
      </p>
      <Link to={home} className="btn-primary mt-6 inline-flex"><ArrowLeft size={16} /> Revenir à mes modules</Link>
    </div>
  );
}
