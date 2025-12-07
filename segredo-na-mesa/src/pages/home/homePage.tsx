import { Link } from "react-router-dom";

function HomePage() {
  return (
    <div
      style={{
        display: "grid",
        gap: "1.8rem",
        gridTemplateColumns: "minmax(0, 2.1fr) minmax(0, 1.4fr)",
      }}
    >
      {/* Coluna esquerda – hero */}
      <section
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "1.4rem",
        }}
      >
        <div>
          <p
            style={{
              fontSize: "0.78rem",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "var(--text-faded)",
            }}
          >
            Ordem, segredos e dados
          </p>
          <h1
            style={{
              fontSize: "2rem",
              lineHeight: 1.2,
              marginTop: "0.4rem",
            }}
          >
            Um tabletop voltado para
            <br />
            <span style={{ color: "var(--accent-strong)" }}>
              terror investigativo
            </span>
            , não só combate.
          </h1>
        </div>

        <p
          className="text-muted"
          style={{ maxWidth: "34rem", fontSize: "0.95rem" }}
        >
          Organize fichas, pistas e rolagens de forma simples, priorizando
          tensão, mistério e envolvimento emocional — inspirado em campanhas
          como <strong>O Segredo na Floresta</strong>.
        </p>

        <div
          style={{
            display: "flex",
            gap: "0.8rem",
            flexWrap: "wrap",
          }}
        >
          <Link to="/criar-mesa">
            <button className="btn btn-primary">Começar como mestre</button>
          </Link>

          <Link to="/entrar-mesa">
            <button className="btn btn-ghost">Entrar em uma mesa</button>
          </Link>
        </div>

        <div
          style={{
            display: "flex",
            gap: "1.5rem",
            marginTop: "0.6rem",
            flexWrap: "wrap",
          }}
        >
          <div>
            <div
              style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: 2 }}
            >
              Foco em narrativa
            </div>
            <div className="text-faded" style={{ fontSize: "0.8rem" }}>
              Ferramentas pensadas para pistas, tensão e investigação.
            </div>
          </div>

          <div>
            <div
              style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: 2 }}
            >
              Sistema flexível
            </div>
            <div className="text-faded" style={{ fontSize: "0.8rem" }}>
              Ideal para Ordem Paranormal, mas aberto a outros RPGs de terror.
            </div>
          </div>
        </div>
      </section>

      {/* Coluna direita – ficha + pistas */}
      <section
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <div className="card">
          <div
            style={{
              fontSize: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.16em",
              color: "var(--text-faded)",
              marginBottom: "0.5rem",
            }}
          >
            Ficha em destaque
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: "1rem",
            }}
          >
            <div>
              <div style={{ fontSize: "1rem", fontWeight: 600 }}>
                Helena Cortez
              </div>
              <div
                className="text-faded"
                style={{ fontSize: "0.8rem", marginTop: "0.1rem" }}
              >
                Ocultista • 24 de sanidade • 18 de vida
              </div>
            </div>
            <div
              style={{
                padding: "0.2rem 0.55rem",
                borderRadius: "999px",
                border: "1px solid var(--border-subtle)",
                fontSize: "0.75rem",
                color: "var(--accent-strong)",
                backgroundColor: "var(--bg-elevated)",
              }}
            >
              Em investigação
            </div>
          </div>

          <div
            style={{
              marginTop: "0.9rem",
              display: "grid",
              gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
              gap: "0.4rem",
              fontSize: "0.75rem",
            }}
          >
            {["FOR", "AGI", "INT", "PRE", "VIG"].map((attr, i) => (
              <div
                key={attr}
                style={{
                  borderRadius: "0.5rem",
                  border: "1px solid var(--border-subtle)",
                  padding: "0.35rem 0.45rem",
                  textAlign: "center",
                  background:
                    i === 2 ? "var(--accent-soft)" : "var(--bg-elevated)",
                }}
              >
                <div
                  style={{
                    fontSize: "0.7rem",
                    color: "var(--text-faded)",
                    marginBottom: 2,
                  }}
                >
                  {attr}
                </div>
                <div style={{ fontSize: "0.95rem", fontWeight: 600 }}>
                  {[1, 3, 4, 2, 2][i]}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-ghost">
          <div
            style={{
              fontSize: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.16em",
              color: "var(--text-faded)",
              marginBottom: "0.4rem",
            }}
          >
            Pistas recentes
          </div>
          <ul
            style={{
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: "0.35rem",
              fontSize: "0.8rem",
            }}
          >
            <li>• Página arrancada de um diário encontrado na floresta.</li>
            <li>• Gravação de áudio com ruídos que não batem com o ambiente.</li>
            <li>• Símbolo repetido em três cenas diferentes do caso.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
