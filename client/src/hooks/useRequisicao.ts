import { useCallback, useEffect, useState } from "react";

interface Estado<T> {
  fonte: unknown;
  versao: number;
  dados?: T;
  erro?: string;
}

/**
 * Busca dados da API quando a tela abre e sempre que `buscar` mudar (use `useCallback`
 * com os filtros como dependência). Enquanto carrega, mantém os dados anteriores na
 * tela, para ela não "piscar" ao trocar de dia ou de mês.
 */
export function useRequisicao<T>(buscar: () => Promise<T>) {
  const [versao, setVersao] = useState(0);
  const [estado, setEstado] = useState<Estado<T>>({ fonte: null, versao: -1 });

  useEffect(() => {
    let ativo = true;
    buscar()
      .then((dados) => ativo && setEstado({ fonte: buscar, versao, dados }))
      .catch((erro: Error) =>
        ativo && setEstado((anterior) => ({ fonte: buscar, versao, dados: anterior.dados, erro: erro.message }))
      );
    return () => {
      ativo = false;
    };
  }, [buscar, versao]);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);

  return {
    dados: estado.dados,
    erro: estado.erro,
    carregando: estado.fonte !== buscar || estado.versao !== versao,
    recarregar,
  };
}
