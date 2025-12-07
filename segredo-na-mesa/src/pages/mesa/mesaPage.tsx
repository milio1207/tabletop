import { useLocation, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { buscarMesaPorId } from "../../domain/services/mesaService";
import {
  FichaPersonagem,
} from "../../components/ficha/FichaPersonagem";
import type { Personagem } from "../../domain/models/personagens";
import type { Handout } from "../../domain/models/handout";
import { useDice } from "../../hooks/useDice";
import {
  carregarDadosMesa,
  salvarPersonagensMesa,
  salvarHandoutsMesa,
} from "../../domain/services/mesaDadosService";

function MesaPage() {
  const { mesaId } = useParams();
  const location = useLocation() as { state?: { mesaCriada?: boolean } };

  const mesa = mesaId ? buscarMesaPorId(mesaId) : undefined;
  const foiCriadaAgora = location.state?.mesaCriada;

  // Hook de rolagem
  const { log, rolar, limparLog } = useDice();
  const [expressao, setExpressao] = useState("1d20");
  const [erroRolagem, setErroRolagem] = useState<string | null>(null);

  // Fichas e handouts agora são carregadas/salvas via serviço
  const [personagens, setPersonagens] = useState<Personagem[]>([]);
  const [handouts, setHandouts] = useState<Handout[]>([]);

  // Form de novo personagem
  const [novoNome, setNovoNome] = useState("");
  const [novaOrigem, setNovaOrigem] = useState("");
  const [novoJogador, setNovoJogador] = useState("");
  const [erroFicha, setErroFicha] = useState<string | null>(null);

  // Form de nova pista
  const [novoTituloPista, setNovoTituloPista] = useState("");
  const [novoConteudoPista, setNovoConteudoPista] = useState("");
  const [erroHandout, setErroHandout] = useState<string | null>(null);

  // Carregar dados da mesa do localStorage ao montar
  useEffect(() => {
    if (!mesa) return;
    const dados = carregarDadosMesa(mesa.id);
    setPersonagens(dados.personagens);
    setHandouts(dados.handouts);
  }, [mesa?.id]);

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

    if (!mesa) return; // segurança pra TS e em runtime

    const novo: Personagem = {
      id: crypto.randomUUID(),
      nome: novoNome.trim(),
      origem: novaOrigem.trim(),
      jogador: novoJogador.trim() || undefined,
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

    const atualizada = [...personagens, novo];
    setPersonagens(atualizada);
    salvarPersonagensMesa(mesa.id, atualizada);

    setNovoNome("");
    setNovaOrigem("");
    setNovoJogador("");
  }


  function handleCriarHandout(event: React.FormEvent) {
    event.preventDefault();
    setErroHandout(null);

    if (!novoTituloPista.trim() || !novoConteudoPista.trim()) {
      setErroHandout("Dê um título e um conteúdo para a pista.");
      return;
    }

    if (!mesa) return; // mesma proteção

    const novo: Handout = {
      id: crypto.randomUUID(),
      titulo: novoTituloPista.trim(),
      conteudo: novoConteudoPista.trim(),
      criadoEm: new Date().toISOString(),
    };

    const atualizada = [novo, ...handouts];
    setHandouts(atualizada);
    salvarHandoutsMesa(mesa.id, atualizada);

    setNovoTituloPista("");
    setNovoConteudoPista("");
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

    function alterarVida(personagemId: string, delta: number) {
    if (!mesa) return;

    const atualizada = personagens.map((p) => {
      if (p.id !== personagemId) return p;
      const novaVida = Math.max(
        0,
        Math.min(p.vidaMaxima, p.vidaAtual + delta)
      );
      return { ...p, vidaAtual: novaVida };
    });

    setPersonagens(atualizada);
    salvarPersonagensMesa(mesa.id, atualizada);
  }

  function alterarSanidade(personagemId: string, delta: number) {
    if (!mesa) return;

    const atualizada = personagens.map((p) => {
      if (p.id !== personagemId) return p;
      const novaSanidade = Math.max(
        0,
        Math.min(p.sanidadeMaxima, p.sanidadeAtual + delta)
      );
      return { ...p, sanidadeAtual: novaSanidade };
    });

    setPersonagens(atualizada);
    salvarPersonagensMesa(mesa.id, atualizada);
  }

    function removerPersonagem(personagemId: string) {
    if (!mesa) return;

    const confirmar = window.confirm(
      "Tem certeza que deseja remover este personagem da mesa?"
    );
    if (!confirmar) return;

    const atualizada = personagens.filter((p) => p.id !== personagemId);
    setPersonagens(atualizada);
    salvarPersonagensMesa(mesa.id, atualizada);
  }

    function removerHandout(handoutId: string) {
    if (!mesa) return;

    const confirmar = window.confirm(
      "Remover esta pista? Ela deixará de aparecer para a mesa."
    );
    if (!confirmar) return;

    const atualizada = handouts.filter((h) => h.id !== handoutId);
    setHandouts(atualizada);
    salvarHandoutsMesa(mesa.id, atualizada);
  }

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {/* Cabeçalho da mesa */}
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
              <FichaPersonagem
                key={p.id}
                personagem={p}
                onAlterarVida={(delta) => alterarVida(p.id, delta)}
                onAlterarSanidade={(delta) => alterarSanidade(p.id, delta)}
                onRemover={() => removerPersonagem(p.id)}
              />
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

          {/* Pistas & handouts */}
          <div className="card-ghost">
            <h2 style={{ fontSize: "1rem", marginBottom: "0.6rem" }}>
              Pistas & handouts
            </h2>

            {/* Form nova pista */}
            <form
              onSubmit={handleCriarHandout}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.6rem",
                marginBottom: "0.6rem",
              }}
            >
              <div>
                <label
                  htmlFor="tituloPista"
                  style={{
                    fontSize: "0.8rem",
                    display: "block",
                    marginBottom: "0.2rem",
                  }}
                >
                  Título da pista
                </label>
                <input
                  id="tituloPista"
                  type="text"
                  value={novoTituloPista}
                  onChange={(e) => setNovoTituloPista(e.target.value)}
                  placeholder="Ex.: Recorte de jornal, Bilhete manchado..."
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
                  htmlFor="conteudoPista"
                  style={{
                    fontSize: "0.8rem",
                    display: "block",
                    marginBottom: "0.2rem",
                  }}
                >
                  Conteúdo
                </label>
                <textarea
                  id="conteudoPista"
                  value={novoConteudoPista}
                  onChange={(e) => setNovoConteudoPista(e.target.value)}
                  placeholder="Texto da pista, descrição do documento, anotações suspeitas..."
                  rows={3}
                  style={{
                    width: "100%",
                    padding: "0.4rem 0.6rem",
                    borderRadius: "0.45rem",
                    border: "1px solid var(--border-subtle)",
                    backgroundColor: "var(--bg-elevated)",
                    color: "var(--text-main)",
                    fontSize: "0.9rem",
                    resize: "vertical",
                  }}
                />
              </div>

              {erroHandout && <div className="alert-danger">{erroHandout}</div>}

              <div>
                <button type="submit" className="btn btn-primary">
                  Adicionar pista
                </button>
              </div>
            </form>

            {/* Lista de pistas */}
            {handouts.length === 0 ? (
              <p className="text-muted" style={{ fontSize: "0.85rem" }}>
                Nenhuma pista cadastrada ainda. Use o formulário acima para
                registrar documentos, bilhetes, recortes e qualquer evidência
                que os jogadores encontrem.
              </p>
            ) : (
              <ul
                style={{
                  listStyle: "none",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.45rem",
                  fontSize: "0.8rem",
                  maxHeight: "210px",
                  overflowY: "auto",
                  marginTop: "0.2rem",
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
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "0.5rem",
                        marginBottom: "0.15rem",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "0.85rem",
                          fontWeight: 600,
                        }}
                      >
                        {h.titulo}
                      </div>

                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => removerHandout(h.id)}
                        style={{
                          padding: "0.15rem 0.45rem",
                          fontSize: "0.7rem",
                          borderRadius: "999px",
                        }}
                      >
                        Remover
                      </button>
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

export default MesaPage;
