import { Personalizacao } from "../module/Personalizacao";
import { PersonalizacaoRepository } from "../repositories/PersonalizacaoRepository";

export interface DadosDePersonalizacaoRecebidos {
  corFundo: unknown;
  corTexto: unknown;
  corDestaque: unknown;
  logo: unknown;
}

/** Logo e cores do sistema: todos leem (até o balcão, sem login); só o master altera. */
export class PersonalizacaoService {
  constructor(private readonly repositorio = new PersonalizacaoRepository()) {}

  public buscar(): Promise<Personalizacao> {
    return this.repositorio.buscar();
  }

  public salvar(dados: DadosDePersonalizacaoRecebidos): Promise<Personalizacao> {
    const personalizacao = Personalizacao.criar(dados.corFundo, dados.corTexto, dados.corDestaque, dados.logo);
    return this.repositorio.salvar(personalizacao);
  }
}
