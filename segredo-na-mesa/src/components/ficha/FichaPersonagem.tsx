import type { Personagem } from "../../domain/models/personagens";

interface FichaPersonagemProps {
  personagem: Personagem;
  onAlterarVida?: (delta: number) => void;
  onAlterarSanidade?: (delta: number) => void;
  onRemover?: () => void;
  onEditar?: () => void;
  onRolarTeste?: (atributo: "for" | "agi" | "int" | "pre" | "vig") => void;
}

export function FichaPersonagem({
  personagem,
  onAlterarVida,
  onAlterarSanidade,
  onRemover,
  onEditar,
  onRolarTeste,
}: FichaPersonagemProps) {
  const vidaPercent = Math.max(
    0,
    Math.min(100, (personagem.vidaAtual / personagem.vidaMaxima) * 100)
  );
  const sanidadePercent = Math.max(
    0,
    Math.min(100, (personagem.sanidadeAtual / personagem.sanidadeMaxima) * 100)
  );

  return (
    <div
      className="card"
      style={{
        padding: "1rem 1.1rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.7rem",
      }}
    >
      {/* Cabeçalho */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "0.6rem",
          alignItems: "flex-start",
        }}
      >
        <div>
          <div style={{ fontSize: "1rem", fontWeight: 600 }}>
            {personagem.nome}
          </div>
          <div
            className="text-faded"
            style={{ fontSize: "0.8rem", marginTop: "0.1rem" }}
          >
            {personagem.origem}
            {personagem.jogador
              ? ` • Jogador(a): ${personagem.jogador}`
              : null}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: "0.25rem",
          }}
        >
          <div
            style={{
              fontSize: "0.7rem",
              textTransform: "uppercase",
              letterSpacing: "0.16em",
              color: "var(--text-faded)",
            }}
          >
            Personagem
          </div>

          <div style={{ display: "flex", gap: "0.25rem" }}>
            {onEditar && (
              <button
                type="button"
                onClick={onEditar}
                className="btn btn-ghost"
                style={{
                  padding: "0.15rem 0.5rem",
                  fontSize: "0.7rem",
                  borderRadius: "999px",
                }}
              >
                Editar
              </button>
            )}
            {onRemover && (
              <button
                type="button"
                onClick={onRemover}
                className="btn btn-ghost"
                style={{
                  padding: "0.15rem 0.5rem",
                  fontSize: "0.7rem",
                  borderRadius: "999px",
                }}
              >
                Remover
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Vida & Sanidade */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        {/* Vida */}
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "0.75rem",
              marginBottom: "0.15rem",
              alignItems: "center",
              gap: "0.4rem",
            }}
          >
            <span className="text-faded">Vida</span>
            <span>
              {personagem.vidaAtual}/{personagem.vidaMaxima}
            </span>

            {onAlterarVida && (
              <span
                style={{
                  display: "inline-flex",
                  gap: "0.25rem",
                  fontSize: "0.7rem",
                }}
              >
                <button
                  type="button"
                  onClick={() => onAlterarVida(-1)}
                  className="btn btn-ghost"
                  style={{
                    padding: "0.15rem 0.4rem",
                    borderRadius: "999px",
                    fontSize: "0.7rem",
                  }}
                >
                  -1
                </button>
                <button
                  type="button"
                  onClick={() => onAlterarVida(+1)}
                  className="btn btn-ghost"
                  style={{
                    padding: "0.15rem 0.4rem",
                    borderRadius: "999px",
                    fontSize: "0.7rem",
                  }}
                >
                  +1
                </button>
              </span>
            )}
          </div>
          <div
            style={{
              height: "6px",
              borderRadius: "999px",
              backgroundColor: "#262626",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${vidaPercent}%`,
                height: "100%",
                background:
                  vidaPercent <= 30 ? "var(--danger)" : "var(--accent-strong)",
                transition: "width 0.12s ease",
              }}
            />
          </div>
        </div>

        {/* Sanidade */}
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "0.75rem",
              marginBottom: "0.15rem",
              alignItems: "center",
              gap: "0.4rem",
            }}
          >
            <span className="text-faded">Sanidade</span>
            <span>
              {personagem.sanidadeAtual}/{personagem.sanidadeMaxima}
            </span>

            {onAlterarSanidade && (
              <span
                style={{
                  display: "inline-flex",
                  gap: "0.25rem",
                  fontSize: "0.7rem",
                }}
              >
                <button
                  type="button"
                  onClick={() => onAlterarSanidade(-1)}
                  className="btn btn-ghost"
                  style={{
                    padding: "0.15rem 0.4rem",
                    borderRadius: "999px",
                    fontSize: "0.7rem",
                  }}
                >
                  -1
                </button>
                <button
                  type="button"
                  onClick={() => onAlterarSanidade(+1)}
                  className="btn btn-ghost"
                  style={{
                    padding: "0.15rem 0.4rem",
                    borderRadius: "999px",
                    fontSize: "0.7rem",
                  }}
                >
                  +1
                </button>
              </span>
            )}
          </div>
          <div
            style={{
              height: "6px",
              borderRadius: "999px",
              backgroundColor: "#262626",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${sanidadePercent}%`,
                height: "100%",
                background:
                  sanidadePercent <= 30
                    ? "var(--danger)"
                    : "rgba(177, 58, 52, 0.75)",
                transition: "width 0.12s ease",
              }}
            />
          </div>
        </div>
      </div>

      {/* Atributos */}
      <div
        style={{
        marginTop: "0.2rem",
        display: "grid",
        gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
        gap: "0.35rem",
        fontSize: "0.75rem",
        }}
      >
        {([
          { key: "for" as const, label: "FOR" },
          { key: "agi" as const, label: "AGI" },
          { key: "int" as const, label: "INT" },
          { key: "pre" as const, label: "PRE" },
          { key: "vig" as const, label: "VIG" },
        ]).map(({ key, label }) => (
          <div
            key={key}
            onClick={onRolarTeste ? () => onRolarTeste(key) : undefined}
            style={{
              borderRadius: "0.5rem",
              border: "1px solid var(--border-subtle)",
              padding: "0.3rem 0.35rem",
              textAlign: "center",
              background:
                key === "int" ? "var(--accent-soft)" : "var(--bg-elevated)",
              cursor: onRolarTeste ? "pointer" : "default",
            }}
          >
            <div
              style={{
                fontSize: "0.7rem",
                color: "var(--text-faded)",
                marginBottom: 2,
              }}
            >
              {label}
            </div>
            <div style={{ fontSize: "0.95rem", fontWeight: 600 }}>
              {
                personagem.atributos[key]
              }
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
