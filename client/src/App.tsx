import { Navigate, Route, Routes } from "react-router-dom";
import { RegistrarVendaPage } from "./pages/RegistrarVendaPage";
import { EntrarPage } from "./pages/EntrarPage";
import { PainelLayout } from "./pages/painel/PainelLayout";
import { DashboardPage } from "./pages/painel/DashboardPage";
import { RelatorioDiarioPage } from "./pages/painel/RelatorioDiarioPage";
import { RelatorioMensalPage } from "./pages/painel/RelatorioMensalPage";
import { UsuariosPage } from "./pages/painel/UsuariosPage";
import { HistoricoPage } from "./pages/painel/HistoricoPage";
import { PersonalizacaoPage } from "./pages/painel/PersonalizacaoPage";
import { TaxasDoCartaoPage } from "./pages/painel/TaxasDoCartaoPage";
import "./App.css";

function App() {
  return (
    <Routes>
      {/* Balcão: funcionários lançam as vendas, sem login */}
      <Route path="/" element={<RegistrarVendaPage />} />
      <Route path="/entrar" element={<EntrarPage />} />

      {/* Painel: precisa de login (master ou gerente) */}
      <Route path="/painel" element={<PainelLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="diario" element={<RelatorioDiarioPage />} />
        <Route path="mensal" element={<RelatorioMensalPage />} />
        <Route path="historico" element={<HistoricoPage />} />
        <Route path="usuarios" element={<UsuariosPage />} />
        <Route path="personalizacao" element={<PersonalizacaoPage />} />
        <Route path="taxas" element={<TaxasDoCartaoPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
