import { MesReferencia } from "../module/MesReferencia";
import { MetaDoMes } from "../module/MetaDoMes";
import { MetaRepository } from "../repositories/MetaRepository";

/** Meta de vendas do mês: o master define ou tira; o dashboard mostra o progresso. */
export class MetaService {
  constructor(private readonly repositorio = new MetaRepository()) {}

  public buscar(mes: MesReferencia): Promise<MetaDoMes | null> {
    return this.repositorio.buscar(mes);
  }

  public async definir(mes: MesReferencia, valor: unknown): Promise<MetaDoMes> {
    const meta = MetaDoMes.criar(mes, valor);
    await this.repositorio.salvar(meta);
    return meta;
  }

  public remover(mes: MesReferencia): Promise<void> {
    return this.repositorio.excluir(mes);
  }
}
