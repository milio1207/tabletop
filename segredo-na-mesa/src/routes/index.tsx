import { Routes, Route } from "react-router-dom";
import HomePage from "../pages/Home";
import CriarMesaPage from "../pages/CriarMesa";
import EntrarMesaPage from "../pages/EntrarMesa";
import MesaPage from "../pages/Mesa";
import MinhasMesasPage from "../pages/MinhasMesas";
import FichaJogadorPage from "../pages/FichaJogador";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/criar-mesa" element={<CriarMesaPage />} />
      <Route path="/entrar-mesa" element={<EntrarMesaPage />} />
      <Route path="/mesas" element={<MinhasMesasPage />} />
      <Route path="/mesa/:mesaId" element={<MesaPage />} />
      <Route path="/mesa/:mesaId/personagem/:personagemId" element={<FichaJogadorPage />}/>
    </Routes>
  );
}
