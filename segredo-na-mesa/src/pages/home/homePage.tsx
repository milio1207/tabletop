import { Link } from "react-router-dom";

function HomePage() {
  return (
    <main style={{ padding: "2rem" }}>
      <h1>Segredos na Mesa</h1>
      <p style={{ marginTop: "0.5rem" }}>
        Tabletop para RPG de terror investigativo e imersivo.
      </p>

      <div style={{ marginTop: "2rem", display: "flex", gap: "1rem" }}>
        <Link to="/criar-mesa">Criar mesa como mestre</Link>
        <Link to="/entrar-mesa">Entrar em uma mesa</Link>
      </div>
    </main>
  );
}

export default HomePage;
