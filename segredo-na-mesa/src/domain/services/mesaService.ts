import type { Mesa } from "../models/mesa";

const mesas: Mesa[] = [];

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
  return novaMesa;
}

export function buscarMesaPorId(id: string): Mesa | undefined {
  return mesas.find((m) => m.id === id);
}

export function buscarMesaPorCodigoConvite(codigo: string): Mesa | undefined {
  const codigoNormalizado = codigo.trim().toUpperCase();
  return mesas.find((m) => m.codigoConvite === codigoNormalizado);
}
