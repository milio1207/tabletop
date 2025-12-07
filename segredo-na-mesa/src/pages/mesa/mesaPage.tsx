import { useLocation, useParams, Link, useSearchParams } from "react-router-dom";
import { useEffect, useState, type FormEvent } from "react";
import { buscarMesaPorId } from "../../domain/services/mesaService";
import { FichaPersonagem } from "../../components/ficha/FichaPersonagem";
import type { Personagem } from "../../domain/models/personagens";
import type { Handout } from "../../domain/models/handout";
import { useDice } from "../../hooks/useDice";
import {
  carregarDadosMesa,
  salvarPersonagensMesa,
  salvarHandoutsMesa,
} from "../../domain/services/mesaDadosService";

function MesaPage() {
  const { mesaId } = useParams<{ mesaId: string }>();
  const location = useLocation() as { state?: { mesaCriada?: boolean } };
  const [searchParams] = useSearchParams();

  const role = searchParams.get("role") ?? "mestre";
  const isMestre = role === "mestre";

  const mesa = mesaId ? buscarMesaPorId(mesaId) : undefined;
  const foiCriadaAgora = location.state?.mesaCriada;

  // Hook de rolagem
  const { log, rolar, limparLog } = useDice();
  const [expressao, setExpressao] = useState("1d20");
  const [erroRolagem, setErroRolagem] = useState<string | null>(null);

  // Fichas e handouts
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

  // Edição de personagem
  const [personagemEditando, setPersonagemEditando] =
    useState<Personagem | null>(null);
  const [editNome, setEditNome] = useState("");
  const [editOrigem, setEditOrigem] = useState("");
  const [editJogador, setEditJogador] = useState("");
  const [editVidaMax, setEditVidaMax] = useState("");
  const [editSanMax, setEditSanMax] = useState("");
  const [editFor, setEditFor] = useState("");
  const [editAgi, setEditAgi] = useState("");
  const [editInt, setEditInt] = useState("");
  const [editPre, setEditPre] = useState("");
  const [editVig, setEditVig] = useState("");
  const [erroEdicaoFicha, setErroEdicaoFicha] = useState<string | null>(null);

  // Carregar dados da mesa do localStorage
  useEffect(() => {
    if (!mesaId) return;
    const dados = carregarDadosMesa(mesaId);
    setPersonagens(dados.personagens ?? []);
    setHandouts(dados.handouts ?? []);
  }, [mesaId]);

  if (!mesaId || !mesa) {
    return (
      <section>
        <h1>Mesa não encontrada</h1>
        <p className="text-muted" style={{ marginTop: "0.4rem" }}>
          Verifique se o link ou o código da mesa está correto.
        </p>
      </section>
    );
  }

  // --- CRIAÇÃO DE PERSONAGEM ---

  function handleCriarPersonagem(event: FormEvent) {
    event.preventDefault();
    setErroFicha(null);

    if (!novoNome.trim() || !novaOrigem.trim()) {
      setErroFicha("Preencha pelo menos o nome do personagem e a origem.");
      return;
    }

    if (!mesaId) return;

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
    salvarPersonagensMesa(mesaId, atualizada);

    setNovoNome("");
    setNovaOrigem("");
    setNovoJogador("");
  }

  // --- EDIÇÃO DE PERSONAGEM ---

  function abrirEdicaoPersonagem(p: Personagem) {
    setPersonagemEditando(p);
    setEditNome(p.nome);
    setEditOrigem(p.origem);
    setEditJogador(p.jogador ?? "");
    setEditVidaMax(String(p.vidaMaxima));
    setEditSanMax(String(p.sanidadeMaxima));
    setEditFor(String(p.atributos.for));
    setEditAgi(String(p.atributos.agi));
    setEditInt(String(p.atributos.int));
    setEditPre(String(p.atributos.pre));
    setEditVig(String(p.atributos.vig));
    setErroEdicaoFicha(null);
  }

  function cancelarEdicaoPersonagem() {
    setPersonagemEditando(null);
    setErroEdicaoFicha(null);
  }

  function salvarEdicaoPersonagem(event: FormEvent) {
    event.preventDefault();
    if (!personagemEditando) return;
    if (!mesaId) return;

    setErroEdicaoFicha(null);

    if (!editNome.trim() || !editOrigem.trim()) {
      setErroEdicaoFicha("Nome e origem são obrigatórios.");
      return;
    }

    const vidaMax = Number.parseInt(editVidaMax, 10);
    const sanMax = Number.parseInt(editSanMax, 10);
    const aFor = Number.parseInt(editFor, 10);
    const aAgi = Number.parseInt(editAgi, 10);
    const aInt = Number.parseInt(editInt, 10);
    const aPre = Number.parseInt(editPre, 10);
    const aVig = Number.parseInt(editVig, 10);

    if (
      Number.isNaN(vidaMax) ||
      Number.isNaN(sanMax) ||
      vidaMax <= 0 ||
      sanMax <= 0
    ) {
      setErroEdicaoFicha(
        "Vida máxima e sanidade máxima devem ser maiores que zero."
      );
      return;
    }

    const atualizado: Personagem = {
      ...personagemEditando,
      nome: editNome.trim(),
      origem: editOrigem.trim(),
      jogador: editJogador.trim() || undefined,
      vidaMaxima: vidaMax,
      sanidadeMaxima: sanMax,
      vidaAtual: Math.min(personagemEditando.vidaAtual, vidaMax),
      sanidadeAtual: Math.min(personagemEditando.sanidadeAtual, sanMax),
      atributos: {
        for: Number.isNaN(aFor) ? personagemEditando.atributos.for : aFor,
        agi: Number.isNaN(aAgi) ? personagemEditando.atributos.agi : aAgi,
        int: Number.isNaN(aInt) ? personagemEditando.atributos.int : aInt,
        pre: Number.isNaN(aPre) ? personagemEditando.atributos.pre : aPre,
        vig: Number.isNaN(aVig) ? personagemEditando.atributos.vig : aVig,
      },
    };

    const listaAtualizada = personagens.map((p) =>
      p.id === atualizado.id ? atualizado : p
    );

    setPersonagens(listaAtualizada);
    salvarPersonagensMesa(mesaId, listaAtualizada);
    setPersonagemEditando(null);
  }

  // --- ALTERAR VIDA / SANIDADE ---

  function alterarVida(personagemId: string, delta: number) {
    if (!mesaId) return;

    const atualizada = personagens.map((p) => {
      if (p.id !== personagemId) return p;
      const novaVida = Math.max(0, Math.min(p.vidaMaxima, p.vidaAtual + delta));
      return { ...p, vidaAtual: novaVida };
    });

    setPersonagens(atualizada);
    salvarPersonagensMesa(mesaId, atualizada);
  }

  function alterarSanidade(personagemId: string, delta: number) {
    if (!mesaId) return;

    const atualizada = personagens.map((p) => {
      if (p.id !== personagemId) return p;
      const novaSanidade = Math.max(
        0,
        Math.min(p.sanidadeMaxima, p.sanidadeAtual + delta)
      );
      return { ...p, sanidadeAtual: novaSanidade };
    });

    setPersonagens(atualizada);
    salvarPersonagensMesa(mesaId, atualizada);
  }

  type ChaveAtributo = "for" | "agi" | "int" | "pre" | "vig";

  function rolarTesteAtributo(personagem: Personagem, atributo: ChaveAtributo) {
    const labels: Record<ChaveAtributo, string> = {
      for: "Força",
      agi: "Agilidade",
      int: "Intelecto",
      pre: "Presença",
      vig: "Vigor",
    };

    const valorAtributo = personagem.atributos[atributo];
    const modificador =
      typeof valorAtributo === "number" && Number.isFinite(valorAtributo)
        ? valorAtributo
        : 0;

    const expr = modificador === 0 ? "1d20" : `1d20+${modificador}`;

    rolar(expr, `Teste de ${labels[atributo]} - ${personagem.nome}`);
  }

  function removerPersonagem(personagemId: string) {
    if (!mesaId) return;

    const confirmar = window.confirm(
      "Tem certeza que deseja remover este personagem da mesa?"
    );
    if (!confirmar) return;

    const atualizada = personagens.filter((p) => p.id !== personagemId);
    setPersonagens(atualizada);
    salvarPersonagensMesa(mesaId, atualizada);

    if (personagemEditando && personagemEditando.id === personagemId) {
      setPersonagemEditando(null);
    }
  }

  // --- HANDOUTS ---

  function handleCriarHandout(event: FormEvent) {
    event.preventDefault();
    setErroHandout(null);

    if (!novoTituloPista.trim() || !novoConteudoPista.trim()) {
      setErroHandout("Dê um título e um conteúdo para a pista.");
      return;
    }

    if (!mesaId) return;

    const novo: Handout = {
      id: crypto.randomUUID(),
      titulo: novoTituloPista.trim(),
      conteudo: novoConteudoPista.trim(),
      criadoEm: new Date().toISOString(),
    };

    const atualizada = [novo, ...handouts];
    setHandouts(atualizada);
    salvarHandoutsMesa(mesaId, atualizada);

    setNovoTituloPista("");
    setNovoConteudoPista("");
  }

  function removerHandout(handoutId: string) {
    if (!mesaId) return;

    const confirmar = window.confirm(
      "Remover esta pista? Ela deixará de aparecer para a mesa."
    );
    if (!confirmar) return;

    const atualizada = handouts.filter((h) => h.id !== handoutId);
    setHandouts(atualizada);
    salvarHandoutsMesa(mesaId, atualizada);
  }

  // --- ROLAGENS MANUAIS ---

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

  // --- RENDER ---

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
          Mesa de jogo {isMestre ? "(Mestre)" : "(Jogador)"}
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

          {/* Form para adicionar personagem – só para mestre */}
          {isMestre && (
            <div className="card-ghost" style={{ padding: "0.9rem 1rem" }}>
              <form
                onSubmit={handleCriarPersonagem}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.6rem",
                }}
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
                    <span className="text-faded">
                      {" "}
                      (ex.: Ocultista, Combatente)
                    </span>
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
          )}

          {/* Form de edição de personagem – só para mestre */}
          {isMestre && personagemEditando && (
            <div className="card-ghost" style={{ padding: "0.9rem 1rem" }}>
              <form
                onSubmit={salvarEdicaoPersonagem}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.6rem",
                }}
              >
                <div
                  style={{
                    fontSize: "0.8rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.14em",
                    color: "var(--text-faded)",
                    marginBottom: "0.2rem",
                  }}
                >
                  Editar ficha: {personagemEditando.nome}
                </div>

                <div>
                  <label
                    htmlFor="editNome"
                    style={{
                      fontSize: "0.8rem",
                      display: "block",
                      marginBottom: "0.2rem",
                    }}
                  >
                    Nome
                  </label>
                  <input
                    id="editNome"
                    type="text"
                    value={editNome}
                    onChange={(e) => setEditNome(e.target.value)}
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
                    htmlFor="editOrigem"
                    style={{
                      fontSize: "0.8rem",
                      display: "block",
                      marginBottom: "0.2rem",
                    }}
                  >
                    Origem
                  </label>
                  <input
                    id="editOrigem"
                    type="text"
                    value={editOrigem}
                    onChange={(e) => setEditOrigem(e.target.value)}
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
                    htmlFor="editJogador"
                    style={{
                      fontSize: "0.8rem",
                      display: "block",
                      marginBottom: "0.2rem",
                    }}
                  >
                    Nome do jogador (opcional)
                  </label>
                  <input
                    id="editJogador"
                    type="text"
                    value={editJogador}
                    onChange={(e) => setEditJogador(e.target.value)}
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

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                    gap: "0.6rem",
                  }}
                >
                  <div>
                    <label
                      htmlFor="editVidaMax"
                      style={{
                        fontSize: "0.8rem",
                        display: "block",
                        marginBottom: "0.2rem",
                      }}
                    >
                      Vida máxima
                    </label>
                    <input
                      id="editVidaMax"
                      type="number"
                      value={editVidaMax}
                      onChange={(e) => setEditVidaMax(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.35rem 0.6rem",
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
                      htmlFor="editSanMax"
                      style={{
                        fontSize: "0.8rem",
                        display: "block",
                        marginBottom: "0.2rem",
                      }}
                    >
                      Sanidade máxima
                    </label>
                    <input
                      id="editSanMax"
                      type="number"
                      value={editSanMax}
                      onChange={(e) => setEditSanMax(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.35rem 0.6rem",
                        borderRadius: "0.45rem",
                        border: "1px solid var(--border-subtle)",
                        backgroundColor: "var(--bg-elevated)",
                        color: "var(--text-main)",
                        fontSize: "0.9rem",
                      }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
                    gap: "0.4rem",
                  }}
                >
                  <div>
                    <label
                      htmlFor="editFor"
                      style={{
                        fontSize: "0.7rem",
                        display: "block",
                        marginBottom: "0.15rem",
                      }}
                    >
                      FOR
                    </label>
                    <input
                      id="editFor"
                      type="number"
                      value={editFor}
                      onChange={(e) => setEditFor(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.3rem 0.4rem",
                        borderRadius: "0.45rem",
                        border: "1px solid var(--border-subtle)",
                        backgroundColor: "var(--bg-elevated)",
                        color: "var(--text-main)",
                        fontSize: "0.8rem",
                      }}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="editAgi"
                      style={{
                        fontSize: "0.7rem",
                        display: "block",
                        marginBottom: "0.15rem",
                      }}
                    >
                      AGI
                    </label>
                    <input
                      id="editAgi"
                      type="number"
                      value={editAgi}
                      onChange={(e) => setEditAgi(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.3rem 0.4rem",
                        borderRadius: "0.45rem",
                        border: "1px solid var(--border-subtle)",
                        backgroundColor: "var(--bg-elevated)",
                        color: "var(--text-main)",
                        fontSize: "0.8rem",
                      }}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="editInt"
                      style={{
                        fontSize: "0.7rem",
                        display: "block",
                        marginBottom: "0.15rem",
                      }}
                    >
                      INT
                    </label>
                    <input
                      id="editInt"
                      type="number"
                      value={editInt}
                      onChange={(e) => setEditInt(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.3rem 0.4rem",
                        borderRadius: "0.45rem",
                        border: "1px solid var(--border-subtle)",
                        backgroundColor: "var(--bg-elevated)",
                        color: "var(--text-main)",
                        fontSize: "0.8rem",
                      }}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="editPre"
                      style={{
                        fontSize: "0.7rem",
                        display: "block",
                        marginBottom: "0.15rem",
                      }}
                    >
                      PRE
                    </label>
                    <input
                      id="editPre"
                      type="number"
                      value={editPre}
                      onChange={(e) => setEditPre(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.3rem 0.4rem",
                        borderRadius: "0.45rem",
                        border: "1px solid var(--border-subtle)",
                        backgroundColor: "var(--bg-elevated)",
                        color: "var(--text-main)",
                        fontSize: "0.8rem",
                      }}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="editVig"
                      style={{
                        fontSize: "0.7rem",
                        display: "block",
                        marginBottom: "0.15rem",
                      }}
                    >
                      VIG
                    </label>
                    <input
                      id="editVig"
                      type="number"
                      value={editVig}
                      onChange={(e) => setEditVig(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "0.3rem 0.4rem",
                        borderRadius: "0.45rem",
                        border: "1px solid var(--border-subtle)",
                        backgroundColor: "var(--bg-elevated)",
                        color: "var(--text-main)",
                        fontSize: "0.8rem",
                      }}
                    />
                  </div>
                </div>

                {erroEdicaoFicha && (
                  <div className="alert-danger">{erroEdicaoFicha}</div>
                )}

                <div
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    marginTop: "0.3rem",
                    flexWrap: "wrap",
                  }}
                >
                  <button type="submit" className="btn btn-primary">
                    Salvar alterações
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={cancelarEdicaoPersonagem}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Lista de fichas */}
          {personagens.length === 0 ? (
            <p className="text-muted" style={{ fontSize: "0.85rem" }}>
              Nenhuma ficha cadastrada ainda.{" "}
              {isMestre
                ? "Use o formulário acima para criar o primeiro personagem desta mesa."
                : "Peça para o mestre criar sua ficha."}
            </p>
          ) : (
            personagens.map((p) => (
              <div
                key={p.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.3rem",
                }}
              >
                <FichaPersonagem
                  personagem={p}
                  onAlterarVida={
                    isMestre ? (delta) => alterarVida(p.id, delta) : undefined
                  }
                  onAlterarSanidade={
                    isMestre
                      ? (delta) => alterarSanidade(p.id, delta)
                      : undefined
                  }
                  onRemover={isMestre ? () => removerPersonagem(p.id) : undefined}
                  onEditar={
                    isMestre ? () => abrirEdicaoPersonagem(p) : undefined
                  }
                  onRolarTeste={(atributo) => rolarTesteAtributo(p, atributo)}
                />

                <div
                  className="text-muted"
                  style={{
                    fontSize: "0.75rem",
                    display: "flex",
                    justifyContent: "flex-end",
                  }}
                >
                  <span style={{ marginRight: "0.35rem" }}>Link do jogador:</span>
                  <Link
                    to={`/mesa/${mesaId}/personagem/${p.id}?role=jogador`}
                    state={{ personagem: p }}
                    className="link"
                    style={{ fontFamily: "monospace", fontSize: "0.75rem" }}
                  >
                    /mesa/{mesaId}/personagem/{p.id}?role=jogador
                  </Link>
                </div>
              </div>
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
                  disabled={!isMestre}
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
                  disabled={!isMestre}
                >
                  Rolar
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleRolarD20}
                  disabled={!isMestre}
                >
                  1d20
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleRolarD100}
                  disabled={!isMestre}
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
                  Nenhuma rolagem ainda. Use os botões acima para testar ou clique
                  em um atributo da ficha.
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

            {/* Form nova pista – só para mestre */}
            {isMestre && (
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
            )}

            {/* Lista de pistas */}
            {handouts.length === 0 ? (
              <p className="text-muted" style={{ fontSize: "0.85rem" }}>
                Nenhuma pista cadastrada ainda.{" "}
                {isMestre
                  ? "Use o formulário acima para registrar documentos, bilhetes, recortes e qualquer evidência que os jogadores encontrem."
                  : "O mestre ainda não cadastrou pistas para esta mesa."}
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

                      {isMestre && (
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
                      )}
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
