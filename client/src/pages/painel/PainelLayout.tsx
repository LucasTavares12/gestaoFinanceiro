import { Navigate, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Marca } from "../../components/Marca";
import { AutenticacaoService } from "../../services/AutenticacaoService";
import { SessaoUsuario } from "../../services/SessaoUsuario";

const autenticacao = new AutenticacaoService();

/** Moldura do painel (área com login): menu no topo e a página escolhida embaixo. */
export function PainelLayout() {
  const navegar = useNavigate();

  if (!SessaoUsuario.estaAtiva()) {
    return <Navigate to="/entrar" replace />;
  }

  function sair() {
    autenticacao.sair();
    navegar("/entrar", { replace: true });
  }

  const classe = ({ isActive }: { isActive: boolean }) => (isActive ? "menu-item ativo" : "menu-item");

  return (
    <div className="pagina-painel">
      <header className="topo-painel">
        <div className="topo-painel-linha">
          <Marca />
          <div className="usuario-logado">
            <span>
              {SessaoUsuario.getNome()}{" "}
              <span className="etiqueta">{SessaoUsuario.ehMaster() ? "Master" : "Gerente"}</span>
            </span>
            <button type="button" className="botao-texto" onClick={sair}>
              Sair
            </button>
          </div>
        </div>
        <nav className="menu" aria-label="Menu do painel">
          <NavLink to="/painel" end className={classe}>
            Dashboard
          </NavLink>
          <NavLink to="/painel/diario" className={classe}>
            Relatório diário
          </NavLink>
          <NavLink to="/painel/mensal" className={classe}>
            Relatório mensal
          </NavLink>
          <NavLink to="/painel/historico" className={classe}>
            Histórico
          </NavLink>
          {SessaoUsuario.ehMaster() && (
            <>
              <NavLink to="/painel/usuarios" className={classe}>
                Usuários
              </NavLink>
              <NavLink to="/painel/personalizacao" className={classe}>
                Personalização
              </NavLink>
            </>
          )}
          <NavLink to="/" className="menu-item menu-item-acao">
            + Registrar venda
          </NavLink>
        </nav>
      </header>

      <main className="conteudo-painel">
        <Outlet />
      </main>
    </div>
  );
}
