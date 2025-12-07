import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { buscarMesaPorCodigoConvite } from "../../domain/services/mesaService";

function EntrarMesaPage() {
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const navigate = useNavigate();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErro(null);

    if (!codigo.trim()) {
      setErro("Digite o código de convite da mesa.");
      return;
    }

    const mesa = buscarMesaPorCodigoConvite(codigo);

    if (!mesa) {
      setErro("Nenhuma mesa encontrada com esse código. Verifique e tente novamente.");
      return;
    }

    navigate(`/mesa/${mesa.id}`);
  }

  return (
    <section style={{ maxWidth: "420px", marginTop: "1rem" }}>
      <h1 style={{ fontSize: "1.6rem", marginBottom: "0.5rem" }}>Entrar em uma mesa</h1>
      <p className="text-muted" style={{ fontSize: "0.9rem", marginBottom: "1.5rem" }}>
        Cole ou digite o <strong>código de convite</strong> que o mestre te enviou.
      </p>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}
      >
        <div>
          <label
            htmlFor="codigoMesa"
            style={{ fontSize: "0.85rem", display: "block", marginBottom: "0.25rem" }}
          >
            Código da mesa
          </label>
          <input
            id="codigoMesa"
            type="text"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="EX: 4GZQK9"
            style={{
              width: "100%",
              padding: "0.55rem 0.7rem",
              borderRadius: "0.6rem",
              border: "1px solid var(--border-subtle)",
              background: "rgba(10,10,20,0.9)",
              color: "var(--text-main)",
              fontSize: "0.9rem",
              textTransform: "uppercase",
              letterSpacing: "0.15em",
            }}
          />
        </div>

        {erro && (
          <div
            style={{
              borderRadius: "0.6rem",
              border: "1px solid rgba(248, 113, 113, 0.6)",
              background: "rgba(127, 29, 29, 0.25)",
              padding: "0.6rem 0.7rem",
              fontSize: "0.8rem",
            }}
          >
            {erro}
          </div>
        )}

        <button type="submit" className="btn btn-primary" style={{ marginTop: "0.4rem" }}>
          Entrar na mesa
        </button>
      </form>

      <div
        className="card-ghost"
        style={{ marginTop: "1.6rem", fontSize: "0.8rem", lineHeight: 1.4 }}
      >
        <div
          style={{
            textTransform: "uppercase",
            letterSpacing: "0.16em",
            fontSize: "0.72rem",
            color: "var(--text-muted)",
            marginBottom: "0.4rem",
          }}
        >
          Como funciona
        </div>
        O mestre cria a mesa, te envia o código de convite e você usa esse código aqui
        para entrar. Futuramente, você poderá ter um <strong>perfil de jogador</strong>{" "}
        e ver todas as mesas das quais participa.
      </div>
    </section>
  );
}

export default EntrarMesaPage;
