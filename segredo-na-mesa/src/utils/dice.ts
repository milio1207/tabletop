// src/utils/dice.ts

export type ResultadoRolagem = {
  total: number;
  dados: number[];
  modificador: number;
};

export function rolarDado(lados: number): number {
  return Math.floor(Math.random() * lados) + 1;
}

/**
 * Rola expressões simples do tipo "1d20+3", "3d6-1", "1d100"
 */
export function rolarExpressao(expressao: string): ResultadoRolagem {
  const regex = /(\d+)d(\d+)([+-]\d+)?/i;
  const match = expressao.trim().match(regex);

  if (!match) {
    throw new Error("Expressão de dado inválida. Use algo como 1d20+3.");
  }

  const quantidade = parseInt(match[1], 10);
  const lados = parseInt(match[2], 10);
  const modificador = match[3] ? parseInt(match[3], 10) : 0;

  if (quantidade <= 0 || lados <= 0) {
    throw new Error("Quantidade e lados devem ser maiores que zero.");
  }

  const dados: number[] = [];
  for (let i = 0; i < quantidade; i++) {
    dados.push(rolarDado(lados));
  }

  const soma = dados.reduce((acc, n) => acc + n, 0);
  return {
    total: soma + modificador,
    dados,
    modificador,
  };
}
