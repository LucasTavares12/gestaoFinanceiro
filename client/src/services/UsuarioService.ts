import { ApiClient } from "./ApiClient";
import type { NovoUsuarioDTO, UsuarioDTO } from "./types";

export class UsuarioService extends ApiClient {
  public listar(): Promise<UsuarioDTO[]> {
    return this.get<UsuarioDTO[]>("/usuarios");
  }

  public criar(usuario: NovoUsuarioDTO): Promise<UsuarioDTO> {
    return this.post<UsuarioDTO>("/usuarios", usuario);
  }

  public redefinirSenha(id: number, senha: string): Promise<void> {
    return this.put<void>(`/usuarios/${id}/senha`, { senha });
  }

  public apagar(id: number): Promise<void> {
    return this.excluir(`/usuarios/${id}`);
  }
}
