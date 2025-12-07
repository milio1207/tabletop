import type { Personagem } from "../models/personagens";
import type { Handout } from "../models/handout";

const STORAGE_KEY = "segredo-na-mesa:mesa-dados";

export interface DadosMesa {
  personagens: Personagem[];
  handouts: Handout[];
  notasMestre: string;
}

type BancoMesas = Record<string, DadosMesa>;

function carregarBanco(): BancoMesas {
  if (typeof window === "undefined") return {};

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return {};

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return parsed as BancoMesas;
    }
  } catch {
    // se der erro, zera o banco
  }

  return {};
}

function salvarBanco(banco: BancoMesas) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(banco));
}

export function carregarDadosMesa(mesaId: string): DadosMesa {
  const banco = carregarBanco();
  const dados = banco[mesaId];

  if (!dados) {
    return {
      personagens: [],
      handouts: [],
      notasMestre: "",
    };
  }

  return {
    personagens: dados.personagens ?? [],
    handouts: dados.handouts ?? [],
    notasMestre: dados.notasMestre ?? "",
  };
}

export function salvarPersonagensMesa(
  mesaId: string,
  personagens: Personagem[]
) {
  const banco = carregarBanco();
  const atual: DadosMesa =
    banco[mesaId] ?? { personagens: [], handouts: [], notasMestre: "" };

  banco[mesaId] = {
    ...atual,
    personagens,
  };

  salvarBanco(banco);
}

export function salvarHandoutsMesa(mesaId: string, handouts: Handout[]) {
  const banco = carregarBanco();
  const atual: DadosMesa =
    banco[mesaId] ?? { personagens: [], handouts: [], notasMestre: "" };

  banco[mesaId] = {
    ...atual,
    handouts,
  };

  salvarBanco(banco);
}

export function salvarNotasMestre(mesaId: string, notas: string) {
  const banco = carregarBanco();
  const atual: DadosMesa =
    banco[mesaId] ?? { personagens: [], handouts: [], notasMestre: "" };

  banco[mesaId] = {
    ...atual,
    notasMestre: notas,
  };

  salvarBanco(banco);
}

/**
 * Opcional: limpar todos os dados (se quiser um botão de debug depois)
 */
export function limparDadosMesa(mesaId: string) {
  const banco = carregarBanco();
  if (banco[mesaId]) {
    delete banco[mesaId];
    salvarBanco(banco);
  }
}
