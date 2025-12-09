// Atributos numéricos antigos (mantidos por compatibilidade, se você ainda usar)
export type Atributos = {
  for: number;
  agi: number;
  int: number;
  pre: number;
  vig: number;
};

// Habilidades estilo Ordem / d100
// chave = nome da habilidade, valor = 1 a 100
export type Habilidades = Record<string, number>;

// --- Tipos novos baseados na ficha da Helena ---

export interface Poder {
  nome: string;
  descricao: string;
}

export interface Ritual {
  nome: string;
  descricao: string;
}

export interface Arma {
  nome: string;
  dano: string;
  alcance?: string;   // "Curto", "Médio", etc.
  recupera?: string;  // ex.: "1d10" para cicatrizante
}

export interface ItemDetalhado {
  nome: string;
  descricao: string;
}

export interface TrilhaNivel {
  nex: number;       // 10, 40, 65, 99...
  titulo: string;    // "Lâmina Maldita", "Gladiador Paranormal", etc.
  descricao: string; // texto do nível
}

export interface Trilha {
  nome: string;           // "Lâmina Paranormal"
  descricao?: string;     // descrição geral opcional
  niveis: TrilhaNivel[];  // níveis da trilha
}

export interface Personagem {
  id: string;
  nome: string;
  origem: string;
  jogador?: string;

  vidaAtual: number;
  vidaMaxima: number;

  sanidadeAtual: number;
  sanidadeMaxima: number;

  // ainda existe por compatibilidade, mas você pode aos poucos migrar para só habilidades d100
  atributos: Atributos;

  // habilidades d100 (Inteligência, Furtividade, Luta, etc.)
  habilidades?: Habilidades;

  // --- Campos narrativos / extras ---

  // Aparência e personalidade (texto descritivo; pode ser markdown)
  aparencia?: string;
  personalidade?: string;

  // Profissão, "Investigadora", patente, recurso financeiro etc.
  profissao?: string;      // "Cientista Forense"
  papelNaOrdem?: string;   // "Investigadora"
  patenteNome?: string;    // "Agente Especial PP"
  patenteValor?: number;   // 50
  recursoNivel?: string;   // "Médio"

  // História do personagem
  backstory?: string;

  // Poderes e rituais
  poderes?: Poder[];
  rituais?: Ritual[];

  // Armas e itens
  armas?: Arma[];             // Faca, Pistola, Fuzil...
  itensOperacionais?: Arma[]; // Pistola Sinalizadora, Cicatrizante, etc.
  itensDescricao?: ItemDetalhado[]; // descrições detalhadas (Cicatrizante, Lanterna, etc.)

  // Trilha (Lâmina Paranormal)
  trilha?: Trilha;
}
