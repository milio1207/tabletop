// src/hooks/useDice.ts
import { useState } from "react";
import { rolarExpressao } from "../utils/dice";

export type EntradaLogRolagem = {
  id: string;
  expressao: string;
  resultadoTotal: number;
  dados: number[];
  modificador: number;
  contexto?: string; // ex: "Teste de Investigação"
  criadoEm: string;
};

export function useDice() {
  const [log, setLog] = useState<EntradaLogRolagem[]>([]);

  function rolar(expressao: string, contexto?: string): EntradaLogRolagem {
    const resultado = rolarExpressao(expressao);
    const entrada: EntradaLogRolagem = {
      id: crypto.randomUUID(),
      expressao: expressao.toUpperCase(),
      resultadoTotal: resultado.total,
      dados: resultado.dados,
      modificador: resultado.modificador,
      contexto,
      criadoEm: new Date().toISOString(),
    };

    setLog((prev) => [entrada, ...prev].slice(0, 25)); // mantém só as últimas 25
    return entrada;
  }

  function limparLog() {
    setLog([]);
  }

  return {
    log,
    rolar,
    limparLog,
  };
}
