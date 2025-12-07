import { useLocation, useParams } from "react-router-dom";
import { useState } from "react";
import { buscarMesaPorId } from "../../domain/services/mesaService";
import {
  FichaPersonagem,
  type PersonagemFicha,
} from "../../components/ficha/FichaPersonagem";
import { useDice } from "../../hooks/useDice";

function MesaPage() {
  const { mesaId } = useParams();
  const location = useLocation() as { state?: { mesaCriada?: boolean } };

  const mesa = mesaId ? buscarMesaPorId(mesaId) : undefined;
  const foiCriadaAgora = location.state?.mesaCriada;

  // Hook de rolagem
  const { log, rolar, limparLog } = useDice();
  const [expressao, setExpressao] = useState("1d20");
  const [erroRolagem, setErroRolagem] = useState<string | null>(null);

  // Fichas: começamos com uma personagem de exemplo (Helena)
  const [personagens, setPersonagens] = useState<PersonagemFicha[]>([
    {
      id: crypto.randomUUID(),
      nome: "Helena Cortez",
      origem: "Ocultista",
      jogador: "Jogador de Exemplo",
      vidaAtual: 18,
      vidaMaxima: 22,
      sanidadeAtual: 24,
      sanidadeMaxima: 30,
      atributos: {
        for: 1,
        agi: 3,
        int: 4,
        pre: 2,
        vig: 2,
      },
    },
  ]);

  // Form de novo personagem
  const [novoNome, setNovoNome] = useState("");
  const [novaOrigem, setNovaOrigem] = useState("");
  const [novoJogador, setNovoJogador] = useState("");
  const [erroFicha, setErroFicha] = useState<string | null>(null);

  if (!mesa) {
    return (
      <section>
        <h1>Mesa não encontrada</h1>
        <p className="text-muted" style={{ marginTop: "0.4rem" }}>
          Verifique se o link ou o código da mesa está correto.
        </p>
      </section>
    );
  }

  function handleCriarPersonagem(event: React.FormEvent) {
    event.preventDefault();
    setErroFicha(null);

    if (!novoNome.trim() || !novaOrigem.trim()) {
      setErroFicha("Preencha pelo menos o nome do personagem e a origem.");
      return;
    }

    const novo: PersonagemFicha = {
      id: crypto.randomUUID(),
      nome: novoNome.trim(),
      origem: novaOrigem.trim(),
      jogador: novoJogador.trim() || undefined,
      // Valores padrão (depois a gente pode deixar isso configurável):
      vidaAtual: 20,
      vidaMaxima: 20,
      sanidadeAtual: 20,
      sanidadeMaxima: 20,
      atributos: {
        for: 2,
        agi: 2,
        int: 2,
        pre: 2,
        vig: 2,
      },
    };

    setPersonagens((prev) => [...prev, novo]);
    setNovoNome("");
    setNovaOrigem("");
    setNovoJogador("");
  }

  function handleRolarClick() {
    setErroRolagem(null);
    try {
      if (!expressao.trim()) {
        setErroRolagem("Digite uma expressão de dado, como 1d20 ou 3d6+2.");
        return;
      }
      rolar(expressao, "Rolagem manual");
    } catch (e) {
      setErroRolagem(
        e instanceof Error
          ? e.message
          : "Erro ao rolar dados. Verifique a expressão."
      );
    }
  }

  function handleRolarD20() {
    setErroRolagem(null);
    rolar("1d20", "Teste");
  }

  function handleRolarD100() {
    setErroRolagem(null);
    rolar("1d100", "Teste de loucura");
  }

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
          Mesa de jogo
        </p>
        <h1 style={{ fontSize: "1.8rem" }}>{mesa.nome}</h1>
        <p
          className="text-muted"
          style={{ fontSize: "0.85rem", marginTop: "0.2rem" }}
        >
          Mestre: <strong>{mesa.mestreNome}</strong> • Código de convite:{" "}
          <code
            style={{
              fontSize: "0.85rem",
              padding: "0.15rem 0.4rem",
              borderRadius: "0.4rem",
              border: "1px solid var(--border-subtle)",
              background: "var(--bg-elevated)",
            }}
          >
            {mesa.codigoConvite}
          </code>
        </p>

        {foiCriadaAgora && (
          <div
            style={{
              marginTop: "0.8rem",
              borderRadius: "0.6rem",
              border: "1px solid var(--accent-soft)",
              background: "var(--accent-soft)",
              padding: "0.6rem 0.7rem",
              fontSize: "0.8rem",
            }}
          >
            Mesa criada com sucesso. Compartilhe o código de convite com os
            jogadores para que eles possam entrar.
          </div>
        )}
      </header>

      <div
        style={{
          marginTop: "0.4rem",
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.6fr) minmax(0, 1.2fr)",
          gap: "1rem",
        }}
      >
        {/* Coluna esquerda: fichas */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
          <h2 style={{ fontSize: "1rem" }}>Fichas</h2>

          {/* Form para adicionar personagem */}
          <div className="card-ghost" style={{ padding: "0.9rem 1rem" }}>
            <form
              onSubmit={handleCriarPersonagem}
              style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}
            >
              <div
                style={{
                  fontSize: "0.8rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.14em",
                  color: "var(--text-faded)",
                }}
              >
                Novo personagem
              </div>

              <div>
                <label
                  htmlFor="nomePersonagem"
                  style={{
                    fontSize: "0.8rem",
                    display: "block",
                    marginBottom: "0.2rem",
                  }}
                >
                  Nome do personagem
                </label>
                <input
                  id="nomePersonagem"
                  type="text"
                  value={novoNome}
                  onChange={(e) => setNovoNome(e.target.value)}
                  placeholder="Ex.: Ana, Miguel, Helena..."
                  style={{
                    width: "100%",
                    padding: "0.4rem 0.6rem",
                    borderRadius: "0.45rem",
                    border: "1px solid var(--border-subtle)",
                    backgroundColor: "var(--bg-elevated)",
                    color: "var(--text-main)",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="origemPersonagem"
                  style={{
                    fontSize: "0.8rem",
                    display: "block",
                    marginBottom: "0.2rem",
                  }}
                >
                  Origem
                  <span className="text-faded"> (ex.: Ocultista, Combatente)</span>
                </label>
                <input
                  id="origemPersonagem"
                  type="text"
                  value={novaOrigem}
                  onChange={(e) => setNovaOrigem(e.target.value)}
                  placeholder="Ocultista, Especialista..."
                  style={{
                    width: "100%",
                    padding: "0.4rem 0.6rem",
                    borderRadius: "0.45rem",
                    border: "1px solid var(--border-subtle)",
                    backgroundColor: "var(--bg-elevated)",
                    color: "var(--text-main)",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="jogadorNome"
                  style={{
                    fontSize: "0.8rem",
                    display: "block",
                    marginBottom: "0.2rem",
                  }}
                >
                  Nome do jogador (opcional)
                </label>
                <input
                  id="jogadorNome"
                  type="text"
                  value={novoJogador}
                  onChange={(e) => setNovoJogador(e.target.value)}
                  placeholder="Como essa pessoa é chamada na mesa"
                  style={{
                    width: "100%",
                    padding: "0.4rem 0.6rem",
                    borderRadius: "0.45rem",
                    border: "1px solid var(--border-subtle)",
                    backgroundColor: "var(--bg-elevated)",
                    color: "var(--text-main)",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              {erroFicha && <div className="alert-danger">{erroFicha}</div>}

              <div style={{ marginTop: "0.2rem" }}>
                <button type="submit" className="btn btn-primary">
                  Adicionar personagem
                </button>
              </div>
            </form>
          </div>

          {/* Lista de fichas */}
          {personagens.length === 0 ? (
            <p className="text-muted" style={{ fontSize: "0.85rem" }}>
              Nenhuma ficha cadastrada ainda. Use o formulário acima para criar o
              primeiro personagem desta mesa.
            </p>
          ) : (
            personagens.map((p) => (
              <FichaPersonagem key={p.id} personagem={p} />
            ))
          )}
        </div>

        {/* Coluna direita: rolagens + pistas */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
          {/* Painel de rolagem */}
          <div className="card">
            <h2 style={{ fontSize: "1rem", marginBottom: "0.6rem" }}>
              Rolagem de dados
            </h2>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.6rem",
              }}
            >
              <div>
                <label
                  htmlFor="expressaoDado"
                  style={{
                    fontSize: "0.8rem",
                    display: "block",
                    marginBottom: "0.25rem",
                  }}
                >
                  Expressão
                  <span className="text-faded"> (ex.: 1d20+3, 3d6-1)</span>
                </label>
                <input
                  id="expressaoDado"
                  type="text"
                  value={expressao}
                  onChange={(e) => setExpressao(e.target.value)}
                  placeholder="1d20+3"
                  style={{
                    width: "100%",
                    padding: "0.45rem 0.6rem",
                    borderRadius: "0.5rem",
                    border: "1px solid var(--border-subtle)",
                    backgroundColor: "var(--bg-elevated)",
                    color: "var(--text-main)",
                    fontSize: "0.9rem",
                    fontFamily: "monospace",
                  }}
                />
              </div>

              {erroRolagem && <div className="alert-danger">{erroRolagem}</div>}

              <div
                style={{
                  display: "flex",
                  gap: "0.5rem",
                  flexWrap: "wrap",
                  marginTop: "0.1rem",
                }}
              >
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleRolarClick}
                >
                  Rolar
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleRolarD20}
                >
                  1d20
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleRolarD100}
                >
                  1d100
                </button>
                {log.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={limparLog}
                  >
                    Limpar histórico
                  </button>
                )}
              </div>
            </div>

            {/* Histórico */}
            <div
              style={{
                marginTop: "0.9rem",
                borderTop: "1px solid var(--border-subtle)",
                paddingTop: "0.6rem",
              }}
            >
              <div
                style={{
                  fontSize: "0.8rem",
                  marginBottom: "0.3rem",
                  color: "var(--text-faded)",
                }}
              >
                Histórico de rolagens
              </div>

              {log.length === 0 ? (
                <p className="text-muted" style={{ fontSize: "0.8rem" }}>
                  Nenhuma rolagem ainda. Use os botões acima para testar.
                </p>
              ) : (
                <ul
                  style={{
                    listStyle: "none",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.3rem",
                    fontSize: "0.8rem",
                    maxHeight: "180px",
                    overflowY: "auto",
                  }}
                >
                  {log.map((entrada) => (
                    <li
                      key={entrada.id}
                      style={{
                        padding: "0.3rem 0.4rem",
                        borderRadius: "0.4rem",
                        backgroundColor: "var(--bg-elevated)",
                        border: "1px solid var(--border-subtle)",
                      }}
                    >
                      <div>
                        <strong>{entrada.expressao}</strong> →{" "}
                        <span style={{ color: "var(--accent-strong)" }}>
                          {entrada.resultadoTotal}
                        </span>
                        {entrada.contexto && (
                          <span className="text-faded">
                            {" "}
                            • {entrada.contexto}
                          </span>
                        )}
                      </div>
                      {entrada.dados.length > 1 && (
                        <div
                          className="text-faded"
                          style={{ fontSize: "0.75rem", marginTop: "0.1rem" }}
                        >
                          Dados: [{entrada.dados.join(", ")}]
                          {entrada.modificador !== 0 && (
                            <> • Mod: {entrada.modificador}</>
                          )}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Pistas / handouts – placeholder ainda */}
          <div className="card-ghost">
            <h2 style={{ fontSize: "1rem", marginBottom: "0.6rem" }}>
              Pistas & handouts
            </h2>
            <p className="text-muted" style={{ fontSize: "0.85rem" }}>
              Em breve você poderá criar documentos, imagens e anotações para
              revelar aos poucos aos jogadores. Ideal para diários, fotos,
              recortes de jornal e qualquer tipo de evidência.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default MesaPage;
