import { Routes, Route } from "react-router-dom";
import HomePage from "../pages/Home";
import CriarMesaPage from "../pages/CriarMesa";
import EntrarMesaPage from "../pages/EntrarMesa";
import MesaPage from "../pages/Mesa";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/criar-mesa" element={<CriarMesaPage />} />
      <Route path="/entrar-mesa" element={<EntrarMesaPage />} />
      <Route path="/mesa/:mesaId" element={<MesaPage />} />
    </Routes>
  );
}
