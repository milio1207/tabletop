// src/domain/services/mesaService.ts
import type { Mesa } from "../models/mesa";

const STORAGE_KEY = "segredo-na-mesa:mesas";

function carregarMesas(): Mesa[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Mesa[];

    // garantia básica para não quebrar se mudar o modelo no futuro
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function salvarMesas(mesas: Mesa[]) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(mesas));
  } catch {
    // se der erro (quota cheia, privado, etc), só ignora
  }
}

// estado em memória, carregado do localStorage
let mesas: Mesa[] = carregarMesas();

function gerarCodigoConvite(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export function criarMesa(nome: string, mestreNome: string): Mesa {
  const novaMesa: Mesa = {
    id: crypto.randomUUID(),
    nome,
    mestreNome,
    codigoConvite: gerarCodigoConvite(),
    criadaEm: new Date().toISOString(),
  };

  mesas.push(novaMesa);
  salvarMesas(mesas);

  return novaMesa;
}

export function buscarMesaPorId(id: string): Mesa | undefined {
  return mesas.find((m) => m.id === id);
}

export function buscarMesaPorCodigoConvite(codigo: string): Mesa | undefined {
  const codigoNormalizado = codigo.trim().toUpperCase();
  return mesas.find((m) => m.codigoConvite === codigoNormalizado);
}

/**
 * Opcional: limpar tudo (pode ser útil em tela de config futuramente)
 */
export function limparTodasAsMesas() {
  mesas = [];
  salvarMesas(mesas);
}

export function listarMesas(): Mesa[] {
  // devolve uma cópia ordenada pela data de criação (mais recente primeiro)
  return [...mesas].sort((a, b) => {
    const ta = new Date(a.criadaEm).getTime();
    const tb = new Date(b.criadaEm).getTime();
    return tb - ta;
  });
}

