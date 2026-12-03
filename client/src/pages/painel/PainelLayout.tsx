import { useEffect, useState } from "react";
import { Link, Navigate, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  IconeAdicionar,
  IconeCalendario,
  IconeFechar,
  IconeFormaDePagamento,
  IconeGrafico,
  IconeHistorico,
  IconeInicio,
  IconeMenu,
  IconePincel,
  IconeSair,
  IconeUsuarios,
} from "../../components/Icones";
import { Marca } from "../../components/Marca";
import { AutenticacaoService } from "../../services/AutenticacaoService";
import { SessaoUsuario } from "../../services/SessaoUsuario";

const autenticacao = new AutenticacaoService();

/** Iniciais para o "avatar" do rodapé do menu (ex: "Maria Souza" → "MS"). */
function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  const letras = partes.length > 1 ? partes[0][0] + partes[partes.length - 1][0] : (partes[0] ?? "?").slice(0, 2);
  return letras.toUpperCase();
}

/**
 * Moldura do painel (área com login), com o menu numa barra lateral.
 *  - Computador (a partir de 900 px): o menu fica fixo à esquerda, sempre visível.
 *  - Celular e tablet: o menu fica escondido e abre pelo botão ☰ do topo, deslizando
 *    da esquerda por cima da tela. Fecha ao escolher uma opção, tocar fora, no × ou com Esc.
 */
export function PainelLayout() {
  const navegar = useNavigate();
  const [menuAberto, setMenuAberto] = useState(false);

  // Com o menu aberto no celular: Esc fecha e a página de trás não rola.
  useEffect(() => {
    if (!menuAberto) {
      return;
    }
    const aoTeclar = (evento: KeyboardEvent) => evento.key === "Escape" && setMenuAberto(false);
    window.addEventListener("keydown", aoTeclar);
    document.body.classList.add("sem-rolagem");
    return () => {
      window.removeEventListener("keydown", aoTeclar);
      document.body.classList.remove("sem-rolagem");
    };
  }, [menuAberto]);

  if (!SessaoUsuario.estaAtiva()) {
    return <Navigate to="/entrar" replace />;
  }

  const ehMaster = SessaoUsuario.ehMaster();
  const nome = SessaoUsuario.getNome();
  const perfil = ehMaster ? "Master" : "Gerente";
  const fechar = () => setMenuAberto(false);

  function sair() {
    autenticacao.sair();
    navegar("/entrar", { replace: true });
  }

  const classe = ({ isActive }: { isActive: boolean }) => (isActive ? "lateral-item ativo" : "lateral-item");

  return (
    <div className="pagina-painel">
      <aside id="menu-lateral" className={menuAberto ? "lateral aberta" : "lateral"} aria-label="Menu do painel">
        <div className="lateral-topo">
          <Marca />
          <button type="button" className="lateral-fechar" onClick={fechar} aria-label="Fechar menu">
            <IconeFechar tamanho={22} />
          </button>
        </div>

        <nav className="lateral-nav" onClick={fechar}>
          <NavLink to="/painel" end className={classe}>
            <IconeInicio /> Dashboard
          </NavLink>

          <span className="lateral-grupo">Relatórios</span>
          <NavLink to="/painel/diario" className={classe}>
            <IconeCalendario /> Relatório diário
          </NavLink>
          <NavLink to="/painel/mensal" className={classe}>
            <IconeGrafico /> Relatório mensal
          </NavLink>
          <NavLink to="/painel/historico" className={classe}>
            <IconeHistorico /> Histórico
          </NavLink>

          {ehMaster && (
            <>
              <span className="lateral-grupo">Administração</span>
              <NavLink to="/painel/usuarios" className={classe}>
                <IconeUsuarios /> Usuários
              </NavLink>
              <NavLink to="/painel/personalizacao" className={classe}>
                <IconePincel /> Personalização
              </NavLink>
              <NavLink to="/painel/taxas" className={classe}>
                <IconeFormaDePagamento forma="CARTAO_CREDITO" /> Taxas do cartão
              </NavLink>
            </>
          )}
        </nav>

        <Link to="/" className="botao-primario lateral-registrar">
          <IconeAdicionar /> Registrar venda
        </Link>

        <div className="lateral-rodape">
          <span className="avatar" aria-hidden="true">
            {iniciais(nome)}
          </span>
          <span className="lateral-usuario">
            <strong>{nome}</strong>
            <span>{perfil}</span>
          </span>
          <button type="button" className="lateral-sair" onClick={sair} aria-label="Sair da conta" title="Sair da conta">
            <IconeSair />
          </button>
        </div>
      </aside>

      {menuAberto && <div className="lateral-fundo" onClick={fechar} aria-hidden="true" />}

      <div className="painel-corpo">
        <header className="topo-painel-movel">
          <button
            type="button"
            className="botao-menu"
            onClick={() => setMenuAberto(true)}
            aria-label="Abrir menu"
            aria-expanded={menuAberto}
            aria-controls="menu-lateral"
          >
            <IconeMenu tamanho={24} />
          </button>
          <Marca />
          <span className="etiqueta">{perfil}</span>
        </header>

        <main className="conteudo-painel">
          <Outlet />
        </main>

        {/* Celular: atalho sempre à mão para registrar uma venda. */}
        <Link to="/" className="botao-flutuante" aria-label="Registrar venda" title="Registrar venda">
          <IconeAdicionar tamanho={26} />
        </Link>
      </div>
    </div>
  );
}
