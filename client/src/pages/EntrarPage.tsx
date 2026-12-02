import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Aviso } from "../components/Aviso";
import { Marca } from "../components/Marca";
import { useRequisicao } from "../hooks/useRequisicao";
import { AutenticacaoService } from "../services/AutenticacaoService";
import { SessaoUsuario } from "../services/SessaoUsuario";

const autenticacao = new AutenticacaoService();
const verificarPrimeiroAcesso = () => autenticacao.precisaDeConfiguracaoInicial();

/**
 * Login com e-mail e senha. No primeiro acesso (ainda sem nenhuma conta),
 * a mesma tela pede os dados para criar a conta master.
 */
export function EntrarPage() {
  const navegar = useNavigate();
  const primeiroAcesso = useRequisicao(verificarPrimeiroAcesso);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (SessaoUsuario.estaAtiva()) {
    return <Navigate to="/painel" replace />;
  }

  const criandoMaster = primeiroAcesso.dados === true;

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    setErro("");
    if (criandoMaster && senha !== confirmacao) {
      setErro("As senhas não são iguais.");
      return;
    }
    setEnviando(true);
    try {
      if (criandoMaster) {
        await autenticacao.criarMasterInicial(nome, email, senha);
      } else {
        await autenticacao.entrar(email, senha);
      }
      navegar("/painel", { replace: true });
    } catch (e) {
      setErro((e as Error).message);
      setEnviando(false);
    }
  }

  return (
    <div className="pagina-entrar">
      {/* Lado da marca: no computador ocupa a metade esquerda; no celular vira o topo escuro. */}
      <aside className="entrar-marca">
        <Marca />
        <div className="entrar-chamada">
          <h2>O caderno de vendas da loja, agora no celular.</h2>
          <p>Cada venda registrada no balcão já entra no fechamento do dia, nos relatórios e no dashboard.</p>
        </div>
      </aside>

      <main className="cartao cartao-entrar">

        {primeiroAcesso.carregando && !primeiroAcesso.erro ? (
          <p className="texto-secundario">Carregando...</p>
        ) : (
          <form className="formulario" onSubmit={enviar}>
            <h1>{criandoMaster ? "Primeiro acesso" : "Entrar"}</h1>
            <p className="texto-secundario">
              {criandoMaster
                ? "Crie a conta master. Ela tem acesso a tudo e pode cadastrar outras contas."
                : "Acesse os relatórios e o dashboard da loja."}
            </p>

            {criandoMaster && (
              <>
                <label htmlFor="nome">Nome</label>
                <input id="nome" type="text" autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} required />
              </>
            )}

            <label htmlFor="email">E-mail</label>
            <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              autoComplete={criandoMaster ? "new-password" : "current-password"}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              minLength={criandoMaster ? 6 : undefined}
              required
            />

            {criandoMaster && (
              <>
                <label htmlFor="confirmacao">Repita a senha</label>
                <input
                  id="confirmacao"
                  type="password"
                  autoComplete="new-password"
                  value={confirmacao}
                  onChange={(e) => setConfirmacao(e.target.value)}
                  required
                />
              </>
            )}

            {(erro || primeiroAcesso.erro) && <Aviso tipo="erro">{erro || primeiroAcesso.erro}</Aviso>}

            <button type="submit" className="botao-primario botao-grande" disabled={enviando}>
              {enviando ? "Aguarde..." : criandoMaster ? "Criar conta master" : "Entrar"}
            </button>
          </form>
        )}

        <Link to="/" className="link-voltar">
          ← Voltar para registrar venda
        </Link>
      </main>
    </div>
  );
}
