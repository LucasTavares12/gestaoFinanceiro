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

/* ---------- Navegação do painel ---------- */

export function IconeInicio({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <path d="M3.5 10.5 12 4l8.5 6.5" />
      <path d="M5.5 9v10.5h13V9" />
      <path d="M10 19.5v-5h4v5" />
    </Svg>
  );
}

export function IconeCalendario({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
      <path d="M8 13.5h2M14 13.5h2M8 16.5h2" />
    </Svg>
  );
}

export function IconeGrafico({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <path d="M4 20h16" />
      <path d="M7 16.5V11M12 16.5V6M17 16.5v-8" />
    </Svg>
  );
}

export function IconeHistorico({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <path d="M4 12a8 8 0 1 0 2.4-5.7" />
      <path d="M4 4.5V8h3.5" />
      <path d="M12 8v4.5l3 2" />
    </Svg>
  );
}

export function IconeMais({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <circle cx="5.5" cy="12" r="1.3" />
      <circle cx="12" cy="12" r="1.3" />
      <circle cx="18.5" cy="12" r="1.3" />
    </Svg>
  );
}

export function IconeUsuarios({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
      <path d="M15.5 5.6a3 3 0 0 1 0 5.8M17.5 14.3c1.6.6 2.7 2.2 3 4.7" />
    </Svg>
  );
}

export function IconePincel({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <path d="M14.5 4.5 19.5 9.5 11 18H6v-5Z" />
      <path d="M12.5 6.5l5 5" />
    </Svg>
  );
}

export function IconeSair({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <path d="M14 4.5H6.5a1.5 1.5 0 0 0-1.5 1.5v12a1.5 1.5 0 0 0 1.5 1.5H14" />
      <path d="M10.5 12H20M16.5 8.5 20 12l-3.5 3.5" />
    </Svg>
  );
}

export function IconeAdicionar({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 8v8M8 12h8" />
    </Svg>
  );
}

export function IconeMenu({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Svg>
  );
}

export function IconeFechar({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

/* ---------- Indicadores ---------- */

export function IconeCifrao({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <path d="M12 3.5v17" />
      <path d="M16.5 7.5c-.6-1.5-2.3-2.4-4.5-2.4-2.6 0-4.3 1.3-4.3 3.2 0 4.4 9.1 2.4 9.1 7.2 0 2-1.9 3.4-4.8 3.4-2.3 0-4.1-1-4.8-2.6" />
    </Svg>
  );
}

export function IconeTendencia({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <path d="M3.5 16.5 9 11l4 4 7.5-7.5" />
      <path d="M15 7.5h5.5V13" />
    </Svg>
  );
}

export function IconeRecibo({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2Z" />
      <path d="M9 8.5h6M9 12h6" />
    </Svg>
  );
}

export function IconeEstrela({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <path d="m12 3.8 2.5 5.1 5.6.8-4 4 1 5.6-5.1-2.7-5 2.7.9-5.6-4-4 5.6-.8Z" />
    </Svg>
  );
}

export function IconeBaixar({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" />
      <path d="M4.5 19.5h15" />
    </Svg>
  );
}

export function IconeDesfazer({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <path d="M9 14 4.5 9.5 9 5" />
      <path d="M4.5 9.5H14a5.5 5.5 0 0 1 0 11h-3" />
    </Svg>
  );
}

export function IconeAlvo({ tamanho }: PropsIcone) {
  return (
    <Svg tamanho={tamanho}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" />
    </Svg>
  );
}
