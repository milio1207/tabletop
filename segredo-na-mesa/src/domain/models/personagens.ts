export type Atributos = {
  for: number;
  agi: number;
  int: number;
  pre: number;
  vig: number;
};

export interface Personagem {
  id: string;
  nome: string;
  origem: string;
  jogador?: string;
  vidaAtual: number;
  vidaMaxima: number;
  sanidadeAtual: number;
  sanidadeMaxima: number;
  atributos: Atributos;
}
