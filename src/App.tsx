import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { Gate } from './components/Gate';
import { StoreProvider, useStore } from './lib/store';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Dossiers from './pages/Dossiers';
import DossierDetail from './pages/DossierDetail';
import Vehicules from './pages/Vehicules';
import Flotte from './pages/Flotte';
import Cotations from './pages/Cotations';
import Clients from './pages/Clients';
import Facturation from './pages/Facturation';
import Tresorerie from './pages/Tresorerie';
import RH from './pages/RH';
import Portail from './pages/Portail';
import Rapports from './pages/Rapports';
import Direction from './pages/Direction';
import Missions from './pages/Missions';
import Logistique from './pages/Logistique';
import RelationClient from './pages/RelationClient';
import Biens from './pages/Biens';
import Simulateur from './pages/Simulateur';

function Guarded() {
  const { user } = useStore();
  if (!user) return <Login />;
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Gate page=""><Dashboard /></Gate>} />
        <Route path="dossiers" element={<Gate page="dossiers"><Dossiers /></Gate>} />
        <Route path="dossiers/:id" element={<Gate page="dossiers"><DossierDetail /></Gate>} />
        <Route path="simulateur" element={<Gate page="simulateur"><Simulateur /></Gate>} />
        <Route path="vehicules" element={<Gate page="vehicules"><Vehicules /></Gate>} />
        <Route path="flotte" element={<Gate page="flotte"><Flotte /></Gate>} />
        <Route path="cotations" element={<Gate page="cotations"><Cotations /></Gate>} />
        <Route path="clients" element={<Gate page="clients"><Clients /></Gate>} />
        <Route path="facturation" element={<Gate page="facturation"><Facturation /></Gate>} />
        <Route path="tresorerie" element={<Gate page="tresorerie"><Tresorerie /></Gate>} />
        <Route path="rh" element={<Gate page="rh"><RH /></Gate>} />
        <Route path="portail" element={<Gate page="portail"><Portail /></Gate>} />
        <Route path="rapports" element={<Gate page="rapports"><Rapports /></Gate>} />
        <Route path="direction" element={<Gate page="direction"><Direction /></Gate>} />
        <Route path="missions" element={<Gate page="missions"><Missions /></Gate>} />
        <Route path="logistique" element={<Gate page="logistique"><Logistique /></Gate>} />
        <Route path="relation-client" element={<Gate page="relation-client"><RelationClient /></Gate>} />
        <Route path="biens" element={<Gate page="biens"><Biens /></Gate>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Guarded />
    </StoreProvider>
  );
}
