import { useState } from "react";
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  IconeAdicionar,
  IconeCalendario,
  IconeGrafico,
  IconeHistorico,
  IconeInicio,
  IconeMais,
  IconePincel,
  IconeSair,
  IconeUsuarios,
} from "../../components/Icones";
import { Marca } from "../../components/Marca";
import { Modal } from "../../components/Modal";
import { AutenticacaoService } from "../../services/AutenticacaoService";
import { SessaoUsuario } from "../../services/SessaoUsuario";

const autenticacao = new AutenticacaoService();

/**
 * Moldura do painel (área com login).
 *  - No computador: menu em abas no topo.
 *  - No celular: barra fixa embaixo, como num aplicativo (Início, Dia, Mês,
 *    Histórico e "Mais", que abre o resto: usuários, personalização, registrar venda e sair).
 */
export function PainelLayout() {
  const navegar = useNavigate();
  const { pathname } = useLocation();
  const [maisAberto, setMaisAberto] = useState(false);

  if (!SessaoUsuario.estaAtiva()) {
    return <Navigate to="/entrar" replace />;
  }

  const ehMaster = SessaoUsuario.ehMaster();
  const perfil = ehMaster ? "Master" : "Gerente";

  function sair() {
    autenticacao.sair();
    navegar("/entrar", { replace: true });
  }

  const classe = ({ isActive }: { isActive: boolean }) => (isActive ? "menu-item ativo" : "menu-item");
  const classeInferior = ({ isActive }: { isActive: boolean }) => (isActive ? "aba-inferior ativa" : "aba-inferior");
  const maisEstaAtivo = pathname.startsWith("/painel/usuarios") || pathname.startsWith("/painel/personalizacao");

  return (
    <div className="pagina-painel">
      <header className="topo-painel">
        <div className="topo-painel-linha">
          <Marca />
          <div className="usuario-logado">
            <span className="usuario-nome">{SessaoUsuario.getNome()}</span>
            <span className="etiqueta">{perfil}</span>
            <button type="button" className="botao-texto so-desktop" onClick={sair}>
              Sair
            </button>
          </div>
        </div>
        <nav className="menu so-desktop" aria-label="Menu do painel">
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
          {ehMaster && (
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

      <nav className="barra-inferior so-celular" aria-label="Menu do painel">
        <NavLink to="/painel" end className={classeInferior}>
          <IconeInicio tamanho={22} />
          <span>Início</span>
        </NavLink>
        <NavLink to="/painel/diario" className={classeInferior}>
          <IconeCalendario tamanho={22} />
          <span>Dia</span>
        </NavLink>
        <NavLink to="/painel/mensal" className={classeInferior}>
          <IconeGrafico tamanho={22} />
          <span>Mês</span>
        </NavLink>
        <NavLink to="/painel/historico" className={classeInferior}>
          <IconeHistorico tamanho={22} />
          <span>Histórico</span>
        </NavLink>
        <button
          type="button"
          className={maisEstaAtivo ? "aba-inferior ativa" : "aba-inferior"}
          onClick={() => setMaisAberto(true)}
          aria-haspopup="dialog"
        >
          <IconeMais tamanho={22} />
          <span>Mais</span>
        </button>
      </nav>

      {maisAberto && (
        <Modal titulo="Mais opções" onFechar={() => setMaisAberto(false)}>
          <p className="texto-secundario texto-pequeno">
            {SessaoUsuario.getNome()} · {perfil}
          </p>
          <ul className="lista-mais" onClick={() => setMaisAberto(false)}>
            <li>
              <Link to="/">
                <IconeAdicionar /> Registrar venda
              </Link>
            </li>
            {ehMaster && (
              <>
                <li>
                  <Link to="/painel/usuarios">
                    <IconeUsuarios /> Usuários
                  </Link>
                </li>
                <li>
                  <Link to="/painel/personalizacao">
                    <IconePincel /> Personalização
                  </Link>
                </li>
              </>
            )}
            <li>
              <button type="button" className="perigo" onClick={sair}>
                <IconeSair /> Sair da conta
              </button>
            </li>
          </ul>
        </Modal>
      )}
    </div>
  );
}
