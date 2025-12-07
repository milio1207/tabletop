// src/domain/services/mesaDadosService.ts
import type { Personagem } from "../models/personagens";
import type { Handout } from "../models/handout";

const STORAGE_KEY = "segredo-na-mesa:mesa-dados";

type MesaDados = {
  mesaId: string;
  personagens: Personagem[];
  handouts: Handout[];
};

function carregarTodas(): MesaDados[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MesaDados[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function salvarTodas(lista: MesaDados[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
  } catch {
    // ignora erros de quota etc por enquanto
  }
}

function obterIndexMesa(lista: MesaDados[], mesaId: string) {
  return lista.findIndex((m) => m.mesaId === mesaId);
}

/**
 * Carrega os dados (fichas + handouts) de uma mesa.
 * Se não existir ainda, cria com um conteúdo inicial "dramático".
 */
export function carregarDadosMesa(mesaId: string): MesaDados {
  let lista = carregarTodas();
  const idx = obterIndexMesa(lista, mesaId);

  if (idx >= 0) {
    return lista[idx];
  }

  // se não existir, cria um default com 1 ficha e 1 pista de exemplo
  const novaMesaDados: MesaDados = {
    mesaId,
    personagens: [
      {
        id: crypto.randomUUID(),
        nome: "Helena Cortez",
        origem: "Ocultista",
        jogador: "Jogador de Exemplo",
        vidaAtual: 18,
        vidaMaxima: 22,
        sanidadeAtual: 24,
        sanidadeMaxima: 30,
        atributos: {
          for: 1,
          agi: 3,
          int: 4,
          pre: 2,
          vig: 2,
        },
      },
    ],
    handouts: [
      {
        id: crypto.randomUUID(),
        titulo: "Página arrancada de diário",
        conteudo:
          "Um trecho fala sobre sussurros vindos da floresta depois das duas da manhã. Há manchas escurecidas nas bordas.",
        criadoEm: new Date().toISOString(),
      },
    ],
  };

  lista.push(novaMesaDados);
  salvarTodas(lista);
  return novaMesaDados;
}

export function salvarPersonagensMesa(mesaId: string, personagens: Personagem[]) {
  let lista = carregarTodas();
  const idx = obterIndexMesa(lista, mesaId);

  if (idx === -1) {
    lista.push({ mesaId, personagens, handouts: [] });
  } else {
    lista[idx] = {
      ...lista[idx],
      personagens,
    };
  }

  salvarTodas(lista);
}

export function salvarHandoutsMesa(mesaId: string, handouts: Handout[]) {
  let lista = carregarTodas();
  const idx = obterIndexMesa(lista, mesaId);

  if (idx === -1) {
    lista.push({ mesaId, personagens: [], handouts });
  } else {
    lista[idx] = {
      ...lista[idx],
      handouts,
    };
  }

  salvarTodas(lista);
}
