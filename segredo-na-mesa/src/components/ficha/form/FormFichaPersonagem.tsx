import { useState } from "react";
import type { Personagem, Poder } from "../../../domain/models/personagens";

type Props = {
  personagemInicial: Personagem;
  onSalvar: (p: Personagem) => void;
  onCancelar: () => void;
};

export function FormFichaPersonagem({
  personagemInicial,
  onSalvar,
  onCancelar,
}: Props) {
  const [personagem, setPersonagem] = useState<Personagem>(
    structuredClone(personagemInicial)
  );

  function atualizar<K extends keyof Personagem>(
    campo: K,
    valor: Personagem[K]
  ) {
    setPersonagem((p) => ({ ...p, [campo]: valor }));
  }

  /* ===================== */
  /* PODERES */
  /* ===================== */

  function adicionarPoder() {
    const novo: Poder = { nome: "", descricao: "" };
    setPersonagem((p) => ({
      ...p,
      poderes: [...(p.poderes ?? []), novo],
    }));
  }

  function atualizarPoder(
    index: number,
    campo: keyof Poder,
    valor: string
  ) {
    setPersonagem((p) => {
      const poderes = [...(p.poderes ?? [])];
      poderes[index] = { ...poderes[index], [campo]: valor };
      return { ...p, poderes };
    });
  }

  function removerPoder(index: number) {
    setPersonagem((p) => ({
      ...p,
      poderes: (p.poderes ?? []).filter((_, i) => i !== index),
    }));
  }

  /* ===================== */
  /* RENDER */
  /* ===================== */

  return (
    <form
      className="card-ghost"
      style={{
        padding: "0.9rem 1rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.8rem",
        maxHeight: "85vh",
        overflowY: "auto",
      }}
    >
      {/* CABEÇALHO */}
      <div
        style={{
          fontSize: "0.75rem",
          textTransform: "uppercase",
          letterSpacing: "0.16em",
          color: "var(--text-faded)",
        }}
      >
        Editar ficha
      </div>

      <h3 style={{ fontSize: "1.15rem", marginTop: "-0.2rem" }}>
        {personagem.nome}
      </h3>

      {/* ===================== */}
      {/* DADOS BÁSICOS */}
      {/* ===================== */}
      <Section>
        <SectionTitle>Dados básicos</SectionTitle>

        <Field label="Nome">
          <input
            value={personagem.nome}
            onChange={(e) => atualizar("nome", e.target.value)}
            className="input"
          />
        </Field>

        <Field label="Origem">
          <input
            value={personagem.origem}
            onChange={(e) => atualizar("origem", e.target.value)}
            className="input"
          />
        </Field>
      </Section>

      {/* ===================== */}
      {/* VIDA / SANIDADE */}
      {/* ===================== */}
      <Section>
        <SectionTitle>Vida & Sanidade</SectionTitle>

        <Grid2>
          <Field label="Vida atual">
            <input
              type="number"
              value={personagem.vidaAtual}
              onChange={(e) =>
                atualizar("vidaAtual", Number(e.target.value))
              }
              className="input"
            />
          </Field>

          <Field label="Vida máxima">
            <input
              type="number"
              value={personagem.vidaMaxima}
              onChange={(e) =>
                atualizar("vidaMaxima", Number(e.target.value))
              }
              className="input"
            />
          </Field>
        </Grid2>

        <Grid2>
          <Field label="Sanidade atual">
            <input
              type="number"
              value={personagem.sanidadeAtual}
              onChange={(e) =>
                atualizar("sanidadeAtual", Number(e.target.value))
              }
              className="input"
            />
          </Field>

          <Field label="Sanidade máxima">
            <input
              type="number"
              value={personagem.sanidadeMaxima}
              onChange={(e) =>
                atualizar("sanidadeMaxima", Number(e.target.value))
              }
              className="input"
            />
          </Field>
        </Grid2>
      </Section>

      {/* ===================== */}
      {/* PODERES */}
      {/* ===================== */}
      <Section>
        <SectionTitle>Poderes</SectionTitle>

        {(personagem.poderes ?? []).length === 0 && (
          <p className="text-muted" style={{ fontSize: "0.8rem" }}>
            Nenhum poder registrado.
          </p>
        )}

        {(personagem.poderes ?? []).map((poder, index) => (
          <div
            key={index}
            className="card"
            style={{
              padding: "0.6rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.4rem",
            }}
          >
            <Field label="Nome do poder">
              <input
                value={poder.nome}
                onChange={(e) =>
                  atualizarPoder(index, "nome", e.target.value)
                }
                className="input"
              />
            </Field>

            <Field label="Descrição">
              <textarea
                rows={3}
                value={poder.descricao}
                onChange={(e) =>
                  atualizarPoder(index, "descricao", e.target.value)
                }
                className="textarea"
              />
            </Field>

            <button
              type="button"
              className="btn btn-ghost"
              style={{ alignSelf: "flex-end", fontSize: "0.75rem" }}
              onClick={() => removerPoder(index)}
            >
              Remover poder
            </button>
          </div>
        ))}

        <button
          type="button"
          className="btn btn-primary"
          style={{ width: "fit-content" }}
          onClick={adicionarPoder}
        >
          + Adicionar poder
        </button>
      </Section>

      {/* ===================== */}
      {/* AÇÕES */}
      {/* ===================== */}
      <footer
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "0.6rem",
          borderTop: "1px solid var(--border-subtle)",
          paddingTop: "0.6rem",
          marginTop: "0.4rem",
        }}
      >
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onCancelar}
        >
          Cancelar
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onSalvar(personagem)}
        >
          Salvar ficha
        </button>
      </footer>
    </form>
  );
}

/* ================================================= */
/* COMPONENTES VISUAIS AUXILIARES (PADRÃO DO PROJETO) */
/* ================================================= */

function Section({ children }: { children: React.ReactNode }) {
  return (
    <section
      style={{
        borderTop: "1px solid var(--border-subtle)",
        paddingTop: "0.6rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
      }}
    >
      {children}
    </section>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <div
      style={{
        fontSize: "0.78rem",
        textTransform: "uppercase",
        letterSpacing: "0.14em",
        color: "var(--text-faded)",
      }}
    >
      {children}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.15rem" }}>
      <label
        style={{
          fontSize: "0.75rem",
          color: "var(--text-faded)",
        }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function Grid2({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "0.5rem",
      }}
    >
      {children}
    </div>
  );
}
