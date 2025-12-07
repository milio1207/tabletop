import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { criarMesa } from "../../domain/services/mesaService";

function CriarMesaPage() {
  const [nomeMesa, setNomeMesa] = useState("");
  const [mestreNome, setMestreNome] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const navigate = useNavigate();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErro(null);

    if (!nomeMesa.trim() || !mestreNome.trim()) {
      setErro("Preencha o nome da mesa e o seu nome como mestre.");
      return;
    }

    const mesa = criarMesa(nomeMesa.trim(), mestreNome.trim());

    // redireciona para /mesa/:mesaId
    navigate(`/mesa/${mesa.id}`, { state: { mesaCriada: true } });
  }

  return (
    <section style={{ maxWidth: "480px", marginTop: "1rem" }}>
      <h1 style={{ fontSize: "1.6rem", marginBottom: "0.5rem" }}>Criar mesa</h1>
      <p className="text-muted" style={{ fontSize: "0.9rem", marginBottom: "1.5rem" }}>
        Dê um nome para a mesa e se identifique como mestre. Depois disso você
        poderá compartilhar o código de convite com os jogadores.
      </p>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}
      >
        <div>
          <label
            htmlFor="nomeMesa"
            style={{ fontSize: "0.85rem", display: "block", marginBottom: "0.25rem" }}
          >
            Nome da mesa
          </label>
          <input
            id="nomeMesa"
            type="text"
            value={nomeMesa}
            onChange={(e) => setNomeMesa(e.target.value)}
            placeholder='Ex.: "Segredo em Itapeva", "Caso da Floresta"'
            style={{
              width: "100%",
              padding: "0.55rem 0.7rem",
              borderRadius: "0.6rem",
              border: "1px solid var(--border-subtle)",
              background: "rgba(10,10,20,0.9)",
              color: "var(--text-main)",
              fontSize: "0.9rem",
            }}
          />
        </div>

        <div>
          <label
            htmlFor="mestreNome"
            style={{ fontSize: "0.85rem", display: "block", marginBottom: "0.25rem" }}
          >
            Seu nome (mestre)
          </label>
          <input
            id="mestreNome"
            type="text"
            value={mestreNome}
            onChange={(e) => setMestreNome(e.target.value)}
            placeholder="Como os jogadores vão te ver na mesa"
            style={{
              width: "100%",
              padding: "0.55rem 0.7rem",
              borderRadius: "0.6rem",
              border: "1px solid var(--border-subtle)",
              background: "rgba(10,10,20,0.9)",
              color: "var(--text-main)",
              fontSize: "0.9rem",
            }}
          />
        </div>

        {erro && <div className="alert-danger">{erro}</div>}

        <button type="submit" className="btn btn-primary" style={{ marginTop: "0.4rem" }}>
          Criar mesa
        </button>
      </form>

      <div
        className="card-ghost"
        style={{ marginTop: "1.8rem", fontSize: "0.8rem", lineHeight: 1.4 }}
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
          Dica de mestre
        </div>
        Nomeie a mesa pelo <strong>caso</strong> ou <strong>mistério</strong>, não pelo
        lugar. Isso ajuda os jogadores a entrarem mais no clima da investigação.
      </div>
    </section>
  );
}

export default CriarMesaPage;
