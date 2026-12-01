import type { CodigoFormaDePagamento } from "../services/types";

/** Ícones em SVG (traço, herdam a cor do texto). */

interface PropsIcone {
  tamanho?: number;
}

function Svg({ tamanho = 20, children }: PropsIcone & { children: React.ReactNode }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function IconeFormaDePagamento({ forma, tamanho }: PropsIcone & { forma: CodigoFormaDePagamento }) {
  switch (forma) {
    case "DINHEIRO":
      return (
        <Svg tamanho={tamanho}>
          <rect x="2.5" y="6" width="19" height="12" rx="2" />
          <circle cx="12" cy="12" r="2.6" />
          <path d="M6 9.5v5M18 9.5v5" />
        </Svg>
      );
    case "PIX":
      return (
        <Svg tamanho={tamanho}>
          <path d="M12 3.2 20.8 12 12 20.8 3.2 12Z" />
          <path d="M8.2 9.4h1.4l2.4 2.6 2.4-2.6h1.4M8.2 14.6h1.4l2.4-2.6 2.4 2.6h1.4" />
        </Svg>
      );
    case "CARTAO_DEBITO":
      return (
        <Svg tamanho={tamanho}>
          <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
          <path d="M2.5 10h19M6 15h4" />
        </Svg>
      );
    case "CARTAO_CREDITO":
      return (
        <Svg tamanho={tamanho}>
          <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
          <rect x="5.5" y="9" width="4" height="3" rx="0.6" />
          <path d="M6 15h4M13 15h5" />
        </Svg>
      );
  }
}

export function IconeSeta({ direcao, tamanho }: PropsIcone & { direcao: "esquerda" | "direita" }) {
  return (
    <Svg tamanho={tamanho}>
      <path d={direcao === "esquerda" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </Svg>
  );
}

export function IconeVariacao({ sentido }: { sentido: "alta" | "queda" | "igual" }) {
  if (sentido === "igual") {
    return (
      <Svg tamanho={14}>
        <path d="M5 12h14" />
      </Svg>
    );
  }
  return (
    <Svg tamanho={14}>
      <path d={sentido === "alta" ? "M12 19V5M6 11l6-6 6 6" : "M12 5v14M6 13l6 6 6-6"} />
    </Svg>
  );
}

export function IconeConfirmado({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.6 2.6L16 9.5" />
    </Svg>
  );
}

export function IconeAlerta({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.4v.1" />
    </Svg>
  );
}
