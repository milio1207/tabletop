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

const HABILIDADES_PADRAO: Record<string, number> = {
  Inteligência: 50,
  Furtividade: 40,
  Luta: 50,
  Agilidade: 50,
  Psicologia: 40,
  Lábia: 40,
  "Primeiros Socorros": 30,
  Briga: 50,
  Iniciativa: 50,
  Dirigir: 30,
  "Contra-ataque": 40,
  Força: 50,
  Esquiva: 40,
  Escutar: 50,
  Paranormal: 20,
};

type EditHab = { nome: string; valor: string };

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

  // Edição de personagem (básica + habilidades)
  const [personagemEditando, setPersonagemEditando] =
    useState<Personagem | null>(null);
  const [editNome, setEditNome] = useState("");
  const [editOrigem, setEditOrigem] = useState("");
  const [editJogador, setEditJogador] = useState("");
  const [editVidaMax, setEditVidaMax] = useState("");
  const [editSanMax, setEditSanMax] = useState("");
  const [erroEdicaoFicha, setErroEdicaoFicha] = useState<string | null>(null);

  const [editHabilidades, setEditHabilidades] = useState<EditHab[]>([]);
  const [editNovaHabNome, setEditNovaHabNome] = useState("");
  const [editNovaHabValor, setEditNovaHabValor] = useState("");

  // Carregar dados da mesa do localStorage + garantir habilidades
  useEffect(() => {
    if (!mesaId) return;

    const dados = carregarDadosMesa(mesaId);

    const personagensOriginais: Personagem[] = dados.personagens ?? [];

    // MIGRAÇÃO: se o personagem não tiver habilidades, preenche com o padrão
    const personagensComHabilidades: Personagem[] = personagensOriginais.map(
      (p) => {
        const temHabs =
          p.habilidades && Object.keys(p.habilidades).length > 0;

        if (temHabs) {
          return p;
        }

        return {
          ...p,
          habilidades: { ...HABILIDADES_PADRAO },
        };
      }
    );

    setPersonagens(personagensComHabilidades);
    setHandouts(dados.handouts ?? []);

    // Salva de volta já com habilidades preenchidas
    salvarPersonagensMesa(mesaId, personagensComHabilidades);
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
      sanidadeAtual: 50,
      sanidadeMaxima: 50,
      atributos: {
        for: 0,
        agi: 0,
        int: 0,
        pre: 0,
        vig: 0,
      },
      // sempre cria com habilidades padrão
      habilidades: { ...HABILIDADES_PADRAO },
    };

    const atualizada = [...personagens, novo];
    setPersonagens(atualizada);
    salvarPersonagensMesa(mesaId, atualizada);

    setNovoNome("");
    setNovaOrigem("");
    setNovoJogador("");
  }

  // --- EDIÇÃO DE PERSONAGEM (básica + habilidades) ---

  function abrirEdicaoPersonagem(p: Personagem) {
    setPersonagemEditando(p);
    setEditNome(p.nome);
    setEditOrigem(p.origem);
    setEditJogador(p.jogador ?? "");
    setEditVidaMax(String(p.vidaMaxima));
    setEditSanMax(String(p.sanidadeMaxima));
    setErroEdicaoFicha(null);

    const habs = p.habilidades ?? { ...HABILIDADES_PADRAO };
    const lista: EditHab[] = Object.entries(habs).map(([nome, valor]) => ({
      nome,
      valor: String(valor ?? 0),
    }));
    setEditHabilidades(lista);
    setEditNovaHabNome("");
    setEditNovaHabValor("");
  }

  function cancelarEdicaoPersonagem() {
    setPersonagemEditando(null);
    setErroEdicaoFicha(null);
    setEditHabilidades([]);
    setEditNovaHabNome("");
    setEditNovaHabValor("");
  }

  function handleEditarHabNome(index: number, novoNome: string) {
    setEditHabilidades((atual) =>
      atual.map((hab, i) => (i === index ? { ...hab, nome: novoNome } : hab))
    );
  }

  function handleEditarHabValor(index: number, novoValor: string) {
    setEditHabilidades((atual) =>
      atual.map((hab, i) => (i === index ? { ...hab, valor: novoValor } : hab))
    );
  }

  function handleRemoverHab(index: number) {
    setEditHabilidades((atual) => atual.filter((_, i) => i !== index));
  }

  function handleAdicionarHab() {
    const nome = editNovaHabNome.trim();
    if (!nome) return;

    const valorBruto = editNovaHabValor.trim();
    let num = Number.parseInt(valorBruto || "0", 10);
    if (Number.isNaN(num)) num = 0;
    if (num < 0) num = 0;
    if (num > 100) num = 100;

    setEditHabilidades((atual) => [
      ...atual,
      { nome, valor: String(num) },
    ]);
    setEditNovaHabNome("");
    setEditNovaHabValor("");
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

    // monta o objeto de habilidades a partir do que o mestre editou
    const habilidadesAtualizadas: Record<string, number> = {};
    for (const hab of editHabilidades) {
      const nome = hab.nome.trim();
      if (!nome) continue;

      let num = Number.parseInt(hab.valor.trim() || "0", 10);
      if (Number.isNaN(num)) num = 0;
      if (num < 0) num = 0;
      if (num > 100) num = 100;

      habilidadesAtualizadas[nome] = num;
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
      habilidades: habilidadesAtualizadas,
    };

    const listaAtualizada = personagens.map((p) =>
      p.id === atualizado.id ? atualizado : p
    );

    setPersonagens(listaAtualizada);
    salvarPersonagensMesa(mesaId, listaAtualizada);
    setPersonagemEditando(null);
    setEditHabilidades([]);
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
      cancelarEdicaoPersonagem();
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
      visivelParaJogadores: false,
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

  function alternarVisibilidadeHandout(handoutId: string) {
    if (!mesaId) return;

    const atualizada = handouts.map((h) =>
      h.id === handoutId
        ? { ...h, visivelParaJogadores: !h.visivelParaJogadores }
        : h
    );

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
    rolar("1d100", "Teste");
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

                {/* Habilidades (edição completa) */}
                <div
                  style={{
                    marginTop: "0.6rem",
                    borderTop: "1px solid var(--border-subtle)",
                    paddingTop: "0.6rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.78rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.14em",
                      color: "var(--text-faded)",
                    }}
                  >
                    Habilidades (d100)
                  </div>

                  {editHabilidades.length === 0 ? (
                    <p className="text-muted" style={{ fontSize: "0.8rem" }}>
                      Nenhuma habilidade cadastrada ainda. Adicione abaixo.
                    </p>
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.35rem",
                      }}
                    >
                      {editHabilidades.map((hab, index) => (
                        <div
                          key={index}
                          style={{
                            display: "grid",
                            gridTemplateColumns:
                              "minmax(0, 1.4fr) minmax(0, 0.45fr) auto",
                            gap: "0.4rem",
                            alignItems: "center",
                          }}
                        >
                          <input
                            type="text"
                            value={hab.nome}
                            onChange={(e) =>
                              handleEditarHabNome(index, e.target.value)
                            }
                            placeholder="Nome da habilidade"
                            style={{
                              width: "100%",
                              padding: "0.3rem 0.5rem",
                              borderRadius: "0.45rem",
                              border: "1px solid var(--border-subtle)",
                              backgroundColor: "var(--bg-elevated)",
                              color: "var(--text-main)",
                              fontSize: "0.85rem",
                            }}
                          />
                          <input
                            type="number"
                            value={hab.valor}
                            onChange={(e) =>
                              handleEditarHabValor(index, e.target.value)
                            }
                            placeholder="0–100"
                            min={0}
                            max={100}
                            style={{
                              width: "100%",
                              padding: "0.3rem 0.5rem",
                              borderRadius: "0.45rem",
                              border: "1px solid var(--border-subtle)",
                              backgroundColor: "var(--bg-elevated)",
                              color: "var(--text-main)",
                              fontSize: "0.85rem",
                            }}
                          />
                          <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => handleRemoverHab(index)}
                            style={{
                              fontSize: "0.7rem",
                              padding: "0.2rem 0.5rem",
                            }}
                          >
                            Remover
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Adicionar nova habilidade */}
                  <div
                    style={{
                      marginTop: "0.5rem",
                      paddingTop: "0.5rem",
                      borderTop: "1px dashed var(--border-subtle)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.35rem",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--text-faded)",
                      }}
                    >
                      Adicionar nova habilidade
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "minmax(0, 1.4fr) minmax(0, 0.45fr) auto",
                        gap: "0.4rem",
                        alignItems: "center",
                      }}
                    >
                      <input
                        type="text"
                        value={editNovaHabNome}
                        onChange={(e) =>
                          setEditNovaHabNome(e.target.value)
                        }
                        placeholder="Nome da habilidade"
                        style={{
                          width: "100%",
                          padding: "0.3rem 0.5rem",
                          borderRadius: "0.45rem",
                          border: "1px solid var(--border-subtle)",
                          backgroundColor: "var(--bg-elevated)",
                          color: "var(--text-main)",
                          fontSize: "0.85rem",
                        }}
                      />
                      <input
                        type="number"
                        value={editNovaHabValor}
                        onChange={(e) =>
                          setEditNovaHabValor(e.target.value)
                        }
                        placeholder="0–100"
                        min={0}
                        max={100}
                        style={{
                          width: "100%",
                          padding: "0.3rem 0.5rem",
                          borderRadius: "0.45rem",
                          border: "1px solid var(--border-subtle)",
                          backgroundColor: "var(--bg-elevated)",
                          color: "var(--text-main)",
                          fontSize: "0.85rem",
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={handleAdicionarHab}
                        style={{
                          fontSize: "0.75rem",
                          padding: "0.25rem 0.6rem",
                        }}
                      >
                        Adicionar
                      </button>
                    </div>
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
                  onRolarHabilidade={(nomeHab, valorHab) =>
                    rolar(
                      "1d100",
                      `Teste de ${nomeHab} (${valorHab}) - ${p.nome}`
                    )
                  }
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
                  em uma habilidade da ficha.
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
                        <div style={{ display: "flex", gap: "0.3rem" }}>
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
                          <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => alternarVisibilidadeHandout(h.id)}
                            style={{ 
                              fontSize: "0.7rem", 
                              padding: "0.15rem 0.45rem" 
                            }}
                          >
                            {h.visivelParaJogadores ? "Ocultar" : "Revelar"}
                          </button>
                        </div>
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
