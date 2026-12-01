import { ApiClient } from "./ApiClient";
import type { PersonalizacaoDTO } from "./types";

/** Logo e cores do sistema. Ler é público (o balcão também usa); salvar é só do master. */
export class PersonalizacaoService extends ApiClient {
  public buscar(): Promise<PersonalizacaoDTO> {
    return this.get<PersonalizacaoDTO>("/personalizacao");
  }

  public salvar(personalizacao: PersonalizacaoDTO): Promise<PersonalizacaoDTO> {
    return this.put<PersonalizacaoDTO>("/personalizacao", personalizacao);
  }
}
