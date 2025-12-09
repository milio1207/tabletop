import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { buscarMesaPorId } from "../../domain/services/mesaService";
import { carregarDadosMesa } from "../../domain/services/mesaDadosService";
import { FichaPersonagem } from "../../components/ficha/FichaPersonagem";
import type { Personagem } from "../../domain/models/personagens";
import type { Handout } from "../../domain/models/handout";
import { useDice } from "../../hooks/useDice";

type RouteParams = {
  mesaId?: string;
  personagemId?: string;
};

function FichaJogadorPage() {
  const { mesaId, personagemId } = useParams<RouteParams>();

  const { log, rolar, limparLog } = useDice();

  const [mesaNome, setMesaNome] = useState<string>("");
  const [personagem, setPersonagem] = useState<Personagem | null>(null);
  const [handouts, setHandouts] = useState<Handout[]>([]);
  const [carregando, setCarregando] = useState(true);

  // Carrega mesa + personagem + handouts do localStorage
  useEffect(() => {
    if (!mesaId || !personagemId) {
      setCarregando(false);
      return;
    }

    const mesa = buscarMesaPorId(mesaId);
    if (!mesa) {
      setCarregando(false);
      return;
    }

    setMesaNome(mesa.nome);

    const dados = carregarDadosMesa(mesa.id);
    const personagemEncontrado =
      dados.personagens.find((p) => p.id === personagemId) ?? null;

    setPersonagem(personagemEncontrado);
    setHandouts(
      (dados.handouts ?? []).filter((h) => h.visivelParaJogadores)
    );
    setCarregando(false);
  }, [mesaId, personagemId]);

  useEffect(() => {
    function handleStorageChange(event: StorageEvent) {
      if (!mesaId || !personagemId) return;

      // se a mudança não for da mesa atual, ignora
      if (!event.key || !event.key.includes(mesaId)) return;

      const dadosAtualizados = carregarDadosMesa(mesaId);

      const personagemAtualizado =
        dadosAtualizados.personagens.find((p) => p.id === personagemId) ?? null;

      setPersonagem(personagemAtualizado);
      setHandouts(
        (dadosAtualizados.handouts ?? []).filter(
          (h) => h.visivelParaJogadores
        )
      );
    }

    

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [mesaId, personagemId]);

  // URL totalmente inválida
  if (!mesaId || !personagemId) {
    return (
      <section>
        <h1>Ficha não encontrada</h1>
        <p className="text-muted" style={{ marginTop: "0.4rem" }}>
          Link de ficha inválido.
        </p>
      </section>
    );
  }

  // Enquanto carrega
  if (carregando) {
    return (
      <section>
        <h1>Carregando ficha...</h1>
        <p className="text-muted" style={{ marginTop: "0.4rem" }}>
          Buscando informações do personagem.
        </p>
      </section>
    );
  }

  // Depois de carregar, mas não achou o personagem
  if (!personagem) {
    return (
      <section>
        <h1>Ficha não encontrada</h1>
        <p className="text-muted" style={{ marginTop: "0.4rem" }}>
          Não foi possível localizar este personagem na mesa.
        </p>
        <p className="text-muted" style={{ marginTop: "0.4rem" }}>
          Volte para a{" "}
          <Link to={`/mesa/${mesaId}`} className="link">
            tela da mesa
          </Link>{" "}
          e confira se a ficha ainda existe.
        </p>
      </section>
    );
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
          Ficha do jogador
        </p>
        <h1 style={{ fontSize: "1.6rem" }}>{personagem.nome}</h1>
        <p
          className="text-muted"
          style={{ fontSize: "0.85rem", marginTop: "0.2rem" }}
        >
          Mesa: <strong>{mesaNome || "Mesa"}</strong>
        </p>
        <p
          className="text-muted"
          style={{ fontSize: "0.8rem", marginTop: "0.3rem" }}
        >
          <Link to={`/mesa/${mesaId}`} className="link">
            Voltar para a visão do mestre
          </Link>
        </p>
      </header>

      <div
        style={{
          marginTop: "0.4rem",
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.4fr) minmax(0, 1.1fr)",
          gap: "1rem",
        }}
      >
        {/* Ficha principal */}
        <div>
          <FichaPersonagem
            personagem={personagem}
            // jogador só rola habilidade, não edita/remover
            onRolarHabilidade={(nomeHab, valorHab) =>
              rolar("1d100", `Teste de ${nomeHab} (${valorHab}%) - ${personagem.nome}`)
            }
          />
        </div>

        {/* Lateral: histórico de dados + pistas em leitura */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
          {/* Rolagens */}
          <div className="card">
            <h2 style={{ fontSize: "1rem", marginBottom: "0.6rem" }}>
              Rolagens desta sessão
            </h2>

            {log.length === 0 ? (
              <p className="text-muted" style={{ fontSize: "0.8rem" }}>
                Clique em uma habilidade da ficha para rolar um teste de{" "}
                <code>1d100</code> e ver o resultado aqui.
              </p>
            ) : (
              <>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginBottom: "0.4rem",
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={limparLog}
                    style={{ fontSize: "0.75rem", padding: "0.2rem 0.6rem" }}
                  >
                    Limpar histórico
                  </button>
                </div>

                <ul
                  style={{
                    listStyle: "none",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.3rem",
                    fontSize: "0.8rem",
                    maxHeight: "190px",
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
              </>
            )}
          </div>

          {/* Pistas da mesa (somente leitura) */}
          <div className="card-ghost">
            <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>
              Pistas da mesa
            </h2>

            {handouts.length === 0 ? (
              <p className="text-muted" style={{ fontSize: "0.8rem" }}>
                O mestre ainda não registrou nenhuma pista nesta mesa.
              </p>
            ) : (
              <ul
                style={{
                  listStyle: "none",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.4rem",
                  fontSize: "0.8rem",
                  maxHeight: "190px",
                  overflowY: "auto",
                }}
              >
                {handouts.map((h) => (
                  <li
                    key={h.id}
                    style={{
                      padding: "0.45rem 0.5rem",
                      borderRadius: "0.5rem",
                      border: "1px solid var(--border-subtle)",
                      backgroundColor: "var(--bg-elevated)",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "0.85rem",
                        fontWeight: 600,
                        marginBottom: "0.15rem",
                      }}
                    >
                      {h.titulo}
                    </div>
                    <div className="text-muted" style={{ fontSize: "0.8rem" }}>
                      {h.conteudo}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default FichaJogadorPage;
