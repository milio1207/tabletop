import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listarMesas } from "../../domain/services/mesaService";
import type { Mesa } from "../../domain/models/mesa";

function formatarData(dataIso: string) {
  const d = new Date(dataIso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function MinhasMesasPage() {
  const [mesas, setMesas] = useState<Mesa[]>([]);

  useEffect(() => {
    setMesas(listarMesas());
  }, []);

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <header>
        <p
          style={{
            fontSize: "0.8rem",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "var(--text-faded)",
          }}
        >
          Suas mesas
        </p>
        <h1 style={{ fontSize: "1.6rem" }}>Minhas mesas</h1>
        <p
          className="text-muted"
          style={{ fontSize: "0.9rem", marginTop: "0.3rem" }}
        >
          Aqui você encontra todas as mesas criadas neste navegador. Cada mesa
          guarda suas fichas, pistas e histórico de investigação.
        </p>
      </header>

      {mesas.length === 0 ? (
        <div className="card-ghost" style={{ marginTop: "0.5rem" }}>
          <p className="text-muted" style={{ fontSize: "0.9rem" }}>
            Nenhuma mesa registrada ainda. Use a opção{" "}
            <strong>“Criar mesa”</strong> no menu para iniciar uma campanha.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.7rem",
            marginTop: "0.5rem",
          }}
        >
          {mesas.map((m) => (
            <Link key={m.id} to={`/mesa/${m.id}`}>
              <div
                className="card"
                style={{
                  padding: "0.85rem 1rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.3rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                    alignItems: "baseline",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "1rem", fontWeight: 600 }}>
                      {m.nome}
                    </div>
                    <div
                      className="text-faded"
                      style={{ fontSize: "0.8rem", marginTop: "0.1rem" }}
                    >
                      Mestre: {m.mestreNome}
                    </div>
                  </div>
                  <div
                    style={{
                      fontSize: "0.75rem",
                      padding: "0.15rem 0.5rem",
                      borderRadius: "999px",
                      border: "1px solid var(--border-subtle)",
                      backgroundColor: "var(--bg-elevated)",
                    }}
                  >
                    Código:{" "}
                    <code style={{ fontSize: "0.75rem" }}>
                      {m.codigoConvite}
                    </code>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.78rem",
                    marginTop: "0.2rem",
                  }}
                >
                  <span className="text-faded">
                    Criada em {formatarData(m.criadaEm)}
                  </span>
                  <span
                    className="text-muted"
                    style={{ fontSize: "0.78rem" }}
                  >
                    Clique para abrir a mesa
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default MinhasMesasPage;
