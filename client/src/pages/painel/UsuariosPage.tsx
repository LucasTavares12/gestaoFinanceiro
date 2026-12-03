import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Aviso } from "../../components/Aviso";
import { IconeBaixar } from "../../components/Icones";
import { Modal } from "../../components/Modal";
import { BackupService } from "../../services/BackupService";
import { useRequisicao } from "../../hooks/useRequisicao";
import { SessaoUsuario } from "../../services/SessaoUsuario";
import { UsuarioService } from "../../services/UsuarioService";
import type { CodigoPerfil, UsuarioDTO } from "../../services/types";

const usuarioService = new UsuarioService();
const backupService = new BackupService();
const buscarUsuarios = () => usuarioService.listar();

const DESCRICAO_PERFIL: Record<CodigoPerfil, string> = {
  MASTER: "Acesso a tudo: relatórios, corrigir e apagar vendas e gerenciar usuários.",
  GERENTE: "Vê o dashboard e os relatórios, mas não altera vendas nem usuários.",
};

/** Contas que entram com e-mail e senha. Só o master acessa. */
export function UsuariosPage() {
  const { dados, erro, recarregar } = useRequisicao(buscarUsuarios);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [perfil, setPerfil] = useState<CodigoPerfil>("GERENTE");
  const [mensagem, setMensagem] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [trocandoSenha, setTrocandoSenha] = useState<UsuarioDTO | null>(null);
  const [baixandoBackup, setBaixandoBackup] = useState(false);

  if (!SessaoUsuario.ehMaster()) {
    return <Navigate to="/painel" replace />;
  }

  async function criar(evento: React.FormEvent) {
    evento.preventDefault();
    setSalvando(true);
    setMensagem(null);
    try {
      const novo = await usuarioService.criar({ nome, email, senha, perfil });
      setMensagem({ tipo: "sucesso", texto: `Conta de ${novo.nome} criada.` });
      setNome("");
      setEmail("");
      setSenha("");
      setPerfil("GERENTE");
      recarregar();
    } catch (e) {
      setMensagem({ tipo: "erro", texto: (e as Error).message });
    } finally {
      setSalvando(false);
    }
  }

  async function baixarBackup() {
    setBaixandoBackup(true);
    setMensagem(null);
    try {
      const nome = await backupService.baixarAgora();
      setMensagem({ tipo: "sucesso", texto: `Backup baixado (${nome}). Guarde-o fora deste aparelho.` });
    } catch (e) {
      setMensagem({ tipo: "erro", texto: (e as Error).message });
    } finally {
      setBaixandoBackup(false);
    }
  }

  async function apagar(usuario: UsuarioDTO) {
    if (!window.confirm(`Excluir a conta de ${usuario.nome} (${usuario.email})? Ela perde o acesso na hora.`)) {
      return;
    }
    setMensagem(null);
    try {
      await usuarioService.apagar(usuario.id);
      setMensagem({ tipo: "sucesso", texto: `Conta de ${usuario.nome} excluída.` });
      recarregar();
    } catch (e) {
      setMensagem({ tipo: "erro", texto: (e as Error).message });
    }
  }

  return (
    <div className="pilha">
      <div className="cabecalho-pagina">
        <div>
          <h1>Usuários</h1>
          <p className="texto-secundario">
            Contas que entram com e-mail e senha. Os funcionários do balcão não precisam de conta.
          </p>
        </div>
      </div>

      {mensagem && <Aviso tipo={mensagem.tipo}>{mensagem.texto}</Aviso>}
      {erro && <Aviso tipo="erro">{erro}</Aviso>}

      <div className="grade-duas grade-usuarios">
        <section className="cartao">
          <h2 className="titulo-secao">Contas cadastradas</h2>
          {!dados ? (
            <p className="texto-secundario">Carregando...</p>
          ) : (
            <ul className="lista-usuarios">
              {dados.map((usuario) => (
                <li key={usuario.id}>
                  <div>
                    <strong>{usuario.nome}</strong>{" "}
                    <span className="etiqueta">{usuario.perfilNome}</span>
                    {usuario.id === SessaoUsuario.getId() && <span className="texto-secundario"> (você)</span>}
                    <div className="texto-secundario">{usuario.email}</div>
                  </div>
                  <div className="acoes">
                    <button type="button" className="botao-texto" onClick={() => setTrocandoSenha(usuario)}>
                      Redefinir senha
                    </button>
                    {usuario.id !== SessaoUsuario.getId() && (
                      <button type="button" className="botao-texto perigo" onClick={() => apagar(usuario)}>
                        Excluir
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="cartao">
          <h2 className="titulo-secao">Nova conta</h2>
          <form className="formulario" onSubmit={criar}>
            <label htmlFor="novo-nome">Nome</label>
            <input id="novo-nome" type="text" value={nome} onChange={(e) => setNome(e.target.value)} required />

            <label htmlFor="novo-email">E-mail</label>
            <input id="novo-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

            <label htmlFor="nova-senha">Senha inicial</label>
            <input
              id="nova-senha"
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />

            <span className="rotulo">Nível de acesso</span>
            <div className="opcoes-perfil" role="radiogroup" aria-label="Nível de acesso">
              {(["GERENTE", "MASTER"] as CodigoPerfil[]).map((codigo) => (
                <label key={codigo} className={perfil === codigo ? "opcao-perfil selecionada" : "opcao-perfil"}>
                  <input
                    type="radio"
                    name="perfil"
                    value={codigo}
                    checked={perfil === codigo}
                    onChange={() => setPerfil(codigo)}
                  />
                  <span>
                    <strong>{codigo === "MASTER" ? "Master" : "Gerente"}</strong>
                    <span className="texto-secundario texto-pequeno">{DESCRICAO_PERFIL[codigo]}</span>
                  </span>
                </label>
              ))}
            </div>

            <button type="submit" className="botao-primario" disabled={salvando}>
              {salvando ? "Criando..." : "Criar conta"}
            </button>
          </form>
        </section>
      </div>

      <section className="cartao cartao-backup">
        <div>
          <h2 className="titulo-secao">Backup dos dados</h2>
          <p className="texto-secundario texto-pequeno">
            O servidor faz um backup automático todo dia e guarda os 30 mais recentes. Baixe uma cópia de vez em quando e
            guarde fora daqui (pen drive, e-mail, nuvem): se o computador do servidor quebrar, é ela que salva as vendas.
          </p>
        </div>
        <button type="button" className="botao-secundario" onClick={baixarBackup} disabled={baixandoBackup}>
          <IconeBaixar tamanho={18} />
          {baixandoBackup ? "Gerando..." : "Baixar backup agora"}
        </button>
      </section>

      {trocandoSenha && (
        <ModalRedefinirSenha
          usuario={trocandoSenha}
          onFechar={() => setTrocandoSenha(null)}
          onSalvo={() => {
            setMensagem({ tipo: "sucesso", texto: `Senha de ${trocandoSenha.nome} redefinida.` });
            setTrocandoSenha(null);
          }}
        />
      )}
    </div>
  );
}

function ModalRedefinirSenha({
  usuario,
  onFechar,
  onSalvo,
}: {
  usuario: UsuarioDTO;
  onFechar: () => void;
  onSalvo: () => void;
}) {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    setSalvando(true);
    setErro("");
    try {
      await usuarioService.redefinirSenha(usuario.id, senha);
      onSalvo();
    } catch (e) {
      setErro((e as Error).message);
      setSalvando(false);
    }
  }

  return (
    <Modal titulo={`Nova senha de ${usuario.nome}`} onFechar={onFechar}>
      <form className="formulario" onSubmit={salvar}>
        <label htmlFor="redefinir-senha">Nova senha</label>
        <input
          id="redefinir-senha"
          type="password"
          autoComplete="new-password"
          minLength={6}
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          autoFocus
          required
        />
        {erro && <Aviso tipo="erro">{erro}</Aviso>}
        <div className="botoes">
          <button type="button" className="botao-secundario" onClick={onFechar}>
            Cancelar
          </button>
          <button type="submit" className="botao-primario" disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar senha"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
