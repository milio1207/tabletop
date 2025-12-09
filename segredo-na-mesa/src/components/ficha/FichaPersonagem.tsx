import type { Personagem, Poder, Ritual, Arma, ItemDetalhado } from "../../domain/models/personagens";

type Props = {
  personagem: Personagem;
  onAlterarVida?: (delta: number) => void;
  onAlterarSanidade?: (delta: number) => void;
  onRemover?: () => void;
  onEditar?: () => void;
  onRolarHabilidade?: (nome: string, valor: number) => void;
};

export function FichaPersonagem({
  personagem,
  onAlterarVida,
  onAlterarSanidade,
  onRemover,
  onEditar,
  onRolarHabilidade,
}: Props) {
  const {
    nome,
    origem,
    jogador,
    vidaAtual,
    vidaMaxima,
    sanidadeAtual,
    sanidadeMaxima,
    habilidades,
    aparencia,
    personalidade,
    profissao,
    papelNaOrdem,
    patenteNome,
    patenteValor,
    recursoNivel,
    backstory,
    poderes,
    rituais,
    armas,
    itensOperacionais,
    itensDescricao,
    trilha,
  } = personagem;

  const podeEditarVida = typeof onAlterarVida === "function";
  const podeEditarSanidade = typeof onAlterarSanidade === "function";
  const podeEditarFicha = typeof onEditar === "function";
  const podeRemover = typeof onRemover === "function";
  const podeRolarHabilidade = typeof onRolarHabilidade === "function";

  const habilidadesLista = (() => {
    const map = habilidades ?? {};
    return Object.entries(map).sort(([a], [b]) =>
      a.localeCompare(b, "pt-BR", { sensitivity: "base" })
    );
  })();

  function renderBarra(
    label: string,
    atual: number,
    maximo: number,
    corVar: string
  ) {
    const porcentagem =
      maximo > 0 ? Math.max(0, Math.min(100, (atual / maximo) * 100)) : 0;

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.25rem",
        }}
      >
        <div
          style={{
            fontSize: "0.78rem",
            textTransform: "uppercase",
            letterSpacing: "0.12em",
            color: "var(--text-faded)",
          }}
        >
          {label}
        </div>
        <div
          style={{
            display: "flex",
            gap: "0.4rem",
            alignItems: "center",
          }}
        >
          <div
            style={{
              flex: 1,
              height: "0.55rem",
              borderRadius: "999px",
              background:
                "linear-gradient(to right, var(--bg-elevated), var(--bg-subtle))",
              overflow: "hidden",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <div
              style={{
                width: `${porcentagem}%`,
                height: "100%",
                background: `var(${corVar})`,
                transition: "width 0.25s ease",
              }}
            />
          </div>
          <span
            style={{
              fontSize: "0.78rem",
              minWidth: "3.5rem",
              textAlign: "right",
            }}
          >
            {atual} / {maximo}
          </span>
        </div>
      </div>
    );
  }

  function renderBotaoAjuste(
    tipo: "vida" | "sanidade",
    delta: number,
    label: string
  ) {
    const handler =
      tipo === "vida" ? onAlterarVida : tipo === "sanidade" ? onAlterarSanidade : undefined;

    if (!handler) return null;

    return (
      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => handler(delta)}
        style={{
          padding: "0.2rem 0.4rem",
          fontSize: "0.7rem",
          borderRadius: "999px",
        }}
      >
        {label}
      </button>
    );
  }

  function handleRolarHabilidade(nomeHab: string, valorHab: number) {
    if (!podeRolarHabilidade) return;
    onRolarHabilidade?.(nomeHab, valorHab);
  }

  function renderSecaoTitulo(label: string) {
    return (
      <div
        style={{
          fontSize: "0.78rem",
          textTransform: "uppercase",
          letterSpacing: "0.14em",
          color: "var(--text-faded)",
        }}
      >
        {label}
      </div>
    );
  }

  return (
    <article
      className="card"
      style={{
        padding: "0.85rem 0.9rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.8rem",
      }}
    >
      {/* Cabeçalho */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "0.6rem",
          alignItems: "flex-start",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              color: "var(--text-faded)",
              marginBottom: "0.15rem",
            }}
          >
            Personagem
          </div>
          <h3
            style={{
              fontSize: "1.1rem",
              lineHeight: 1.1,
              wordBreak: "break-word",
            }}
          >
            {nome}
          </h3>
          <p
            className="text-muted"
            style={{
              fontSize: "0.8rem",
              marginTop: "0.15rem",
            }}
          >
            {origem && <span>{origem}</span>}
            {origem && jogador && " • "}
            {jogador && (
              <span>
                Jogador: <strong>{jogador}</strong>
              </span>
            )}
          </p>
        </div>

        {/* Ações de mestre */}
        {(podeEditarFicha || podeRemover) && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.25rem",
              alignItems: "flex-end",
            }}
          >
            {podeEditarFicha && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onEditar}
                style={{ fontSize: "0.75rem", padding: "0.2rem 0.6rem" }}
              >
                Editar ficha
              </button>
            )}
            {podeRemover && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onRemover}
                style={{
                  fontSize: "0.7rem",
                  padding: "0.2rem 0.6rem",
                  color: "var(--danger-strong)",
                }}
              >
                Remover
              </button>
            )}
          </div>
        )}
      </header>

      {/* Vida / Sanidade */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
          gap: "0.7rem",
          alignItems: "flex-start",
        }}
      >
        <div>
          {renderBarra("Vida", vidaAtual, vidaMaxima, "--accent-strong")}
          {podeEditarVida && (
            <div
              style={{
                display: "flex",
                gap: "0.3rem",
                marginTop: "0.3rem",
                flexWrap: "wrap",
              }}
            >
              {renderBotaoAjuste("vida", -1, "-1")}
              {renderBotaoAjuste("vida", -5, "-5")}
              {renderBotaoAjuste("vida", +1, "+1")}
              {renderBotaoAjuste("vida", +5, "+5")}
            </div>
          )}
        </div>

        <div>
          {renderBarra(
            "Sanidade",
            sanidadeAtual,
            sanidadeMaxima,
            "--accent-soft"
          )}
          {podeEditarSanidade && (
            <div
              style={{
                display: "flex",
                gap: "0.3rem",
                marginTop: "0.3rem",
                flexWrap: "wrap",
              }}
            >
              {renderBotaoAjuste("sanidade", -1, "-1")}
              {renderBotaoAjuste("sanidade", -5, "-5")}
              {renderBotaoAjuste("sanidade", +1, "+1")}
              {renderBotaoAjuste("sanidade", +5, "+5")}
            </div>
          )}
        </div>
      </section>

      {/* Habilidades d100 */}
      <section
        style={{
          marginTop: "0.1rem",
          borderTop: "1px solid var(--border-subtle)",
          paddingTop: "0.55rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.45rem",
        }}
      >
        {renderSecaoTitulo("Habilidades (d100)")}

        {habilidadesLista.length === 0 ? (
          <p className="text-muted" style={{ fontSize: "0.8rem" }}>
            Nenhuma habilidade cadastrada para este personagem ainda.
          </p>
        ) : (
          <ul
            style={{
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: "0.3rem",
              fontSize: "0.8rem",
            }}
          >
            {habilidadesLista.map(([nomeHab, valorHab]) => (
              <li
                key={nomeHab}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.5rem",
                  padding: "0.25rem 0.3rem",
                  borderRadius: "0.4rem",
                  backgroundColor: "var(--bg-elevated)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.1rem",
                  }}
                >
                  <span
                    style={{
                      fontSize: "0.8rem",
                      fontWeight: 500,
                    }}
                  >
                    {nomeHab}
                  </span>
                  <span
                    className="text-muted"
                    style={{ fontSize: "0.75rem" }}
                  >
                    Valor: <strong>{valorHab}</strong> • Sucesso em{" "}
                    <code>1d100 ≤ {valorHab}</code>
                  </span>
                </div>

                {podeRolarHabilidade && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() =>
                      handleRolarHabilidade(nomeHab, Number(valorHab) || 0)
                    }
                    style={{
                      fontSize: "0.75rem",
                      padding: "0.2rem 0.6rem",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Testar
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Aparência / personalidade / papel */}
      {(aparencia || personalidade || profissao || papelNaOrdem || patenteNome || recursoNivel) && (
        <section
          style={{
            marginTop: "0.1rem",
            borderTop: "1px solid var(--border-subtle)",
            paddingTop: "0.55rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.45rem",
          }}
        >
          {renderSecaoTitulo("Perfil")}

          {(profissao || papelNaOrdem || patenteNome || recursoNivel) && (
            <div
              className="text-muted"
              style={{ fontSize: "0.8rem", display: "flex", flexDirection: "column", gap: "0.1rem" }}
            >
              {profissao && <div>Profissão: <strong>{profissao}</strong></div>}
              {papelNaOrdem && <div>Papel na Ordem: <strong>{papelNaOrdem}</strong></div>}
              {(patenteNome || typeof patenteValor === "number") && (
                <div>
                  Patente:{" "}
                  <strong>
                    {patenteNome}
                    {typeof patenteValor === "number" ? ` (${patenteValor})` : ""}
                  </strong>
                </div>
              )}
              {recursoNivel && (
                <div>
                  Recursos: <strong>{recursoNivel}</strong>
                </div>
              )}
            </div>
          )}

          {aparencia && (
            <div style={{ fontSize: "0.8rem" }}>
              <div
                style={{
                  fontSize: "0.78rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.13em",
                  color: "var(--text-faded)",
                  marginBottom: "0.15rem",
                }}
              >
                Aparência
              </div>
              <p className="text-muted" style={{ whiteSpace: "pre-wrap" }}>
                {aparencia}
              </p>
            </div>
          )}

          {personalidade && (
            <div style={{ fontSize: "0.8rem" }}>
              <div
                style={{
                  fontSize: "0.78rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.13em",
                  color: "var(--text-faded)",
                  marginBottom: "0.15rem",
                }}
              >
                Personalidade
              </div>
              <p className="text-muted" style={{ whiteSpace: "pre-wrap" }}>
                {personalidade}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Poderes */}
      {poderes && poderes.length > 0 && (
        <section
          style={{
            marginTop: "0.1rem",
            borderTop: "1px solid var(--border-subtle)",
            paddingTop: "0.55rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.45rem",
          }}
        >
          {renderSecaoTitulo("Poderes")}
          <ul
            style={{
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: "0.35rem",
              fontSize: "0.8rem",
            }}
          >
            {poderes.map((p: Poder, idx: number) => (
              <li
                key={idx}
                style={{
                  padding: "0.4rem 0.45rem",
                  borderRadius: "0.5rem",
                  border: "1px solid var(--border-subtle)",
                  backgroundColor: "var(--bg-elevated)",
                }}
              >
                <div
                  style={{
                    fontWeight: 600,
                    marginBottom: "0.15rem",
                    fontSize: "0.85rem",
                  }}
                >
                  {p.nome}
                </div>
                <div
                  className="text-muted"
                  style={{ fontSize: "0.8rem", whiteSpace: "pre-wrap" }}
                >
                  {p.descricao}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Rituais */}
      {rituais && rituais.length > 0 && (
        <section
          style={{
            marginTop: "0.1rem",
            borderTop: "1px solid var(--border-subtle)",
            paddingTop: "0.55rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.45rem",
          }}
        >
          {renderSecaoTitulo("Rituais")}
          <ul
            style={{
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: "0.35rem",
              fontSize: "0.8rem",
            }}
          >
            {rituais.map((r: Ritual, idx: number) => (
              <li
                key={idx}
                style={{
                  padding: "0.4rem 0.45rem",
                  borderRadius: "0.5rem",
                  border: "1px solid var(--border-subtle)",
                  backgroundColor: "var(--bg-elevated)",
                }}
              >
                <div
                  style={{
                    fontWeight: 600,
                    marginBottom: "0.15rem",
                    fontSize: "0.85rem",
                  }}
                >
                  {r.nome}
                </div>
                <div
                  className="text-muted"
                  style={{ fontSize: "0.8rem", whiteSpace: "pre-wrap" }}
                >
                  {r.descricao}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Armas & Itens Operacionais */}
      {(armas && armas.length > 0) || (itensOperacionais && itensOperacionais.length > 0) ? (
        <section
          style={{
            marginTop: "0.1rem",
            borderTop: "1px solid var(--border-subtle)",
            paddingTop: "0.55rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.45rem",
          }}
        >
          {renderSecaoTitulo("Equipamento")}

          {armas && armas.length > 0 && (
            <div style={{ fontSize: "0.8rem" }}>
              <div
                style={{
                  fontSize: "0.78rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.13em",
                  color: "var(--text-faded)",
                  marginBottom: "0.15rem",
                }}
              >
                Armas
              </div>
              <ul
                style={{
                  listStyle: "none",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem",
                }}
              >
                {armas.map((a: Arma, idx: number) => (
                  <li
                    key={idx}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "0.4rem",
                    }}
                  >
                    <span>{a.nome}</span>
                    <span className="text-muted">
                      {a.dano} {a.alcance ? `• ${a.alcance}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {itensOperacionais && itensOperacionais.length > 0 && (
            <div style={{ fontSize: "0.8rem" }}>
              <div
                style={{
                  fontSize: "0.78rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.13em",
                  color: "var(--text-faded)",
                  marginBottom: "0.15rem",
                }}
              >
                Itens operacionais
              </div>
              <ul
                style={{
                  listStyle: "none",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem",
                }}
              >
                {itensOperacionais.map((a: Arma, idx: number) => (
                  <li
                    key={idx}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "0.4rem",
                    }}
                  >
                    <span>{a.nome}</span>
                    <span className="text-muted">
                      {a.dano && a.dano !== "-" ? `${a.dano}` : ""}
                      {a.alcance && a.alcance !== "-" ? ` • ${a.alcance}` : ""}
                      {a.recupera ? ` • Recupera ${a.recupera}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      ) : null}

      {/* Descrições dos itens */}
      {itensDescricao && itensDescricao.length > 0 && (
        <section
          style={{
            marginTop: "0.1rem",
            borderTop: "1px solid var(--border-subtle)",
            paddingTop: "0.55rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.45rem",
          }}
        >
          {renderSecaoTitulo("Descrições de itens")}
          <ul
            style={{
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: "0.35rem",
              fontSize: "0.8rem",
            }}
          >
            {itensDescricao.map((item: ItemDetalhado, idx: number) => (
              <li
                key={idx}
                style={{
                  padding: "0.4rem 0.45rem",
                  borderRadius: "0.5rem",
                  border: "1px solid var(--border-subtle)",
                  backgroundColor: "var(--bg-elevated)",
                }}
              >
                <div
                  style={{
                    fontWeight: 600,
                    marginBottom: "0.15rem",
                    fontSize: "0.85rem",
                  }}
                >
                  {item.nome}
                </div>
                <div
                  className="text-muted"
                  style={{ fontSize: "0.8rem", whiteSpace: "pre-wrap" }}
                >
                  {item.descricao}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Trilha */}
      {trilha && (
        <section
          style={{
            marginTop: "0.1rem",
            borderTop: "1px solid var(--border-subtle)",
            paddingTop: "0.55rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.45rem",
          }}
        >
          {renderSecaoTitulo("Trilha")}
          <div
            style={{
              padding: "0.4rem 0.45rem",
              borderRadius: "0.5rem",
              border: "1px solid var(--border-subtle)",
              backgroundColor: "var(--bg-elevated)",
              fontSize: "0.8rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.3rem",
            }}
          >
            <div
              style={{
                fontWeight: 600,
                fontSize: "0.9rem",
              }}
            >
              {trilha.nome}
            </div>
            {trilha.descricao && (
              <div className="text-muted" style={{ whiteSpace: "pre-wrap" }}>
                {trilha.descricao}
              </div>
            )}
            {trilha.niveis && trilha.niveis.length > 0 && (
              <ul
                style={{
                  listStyle: "none",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem",
                }}
              >
                {trilha.niveis.map((n, idx) => (
                  <li key={idx}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: "0.8rem",
                      }}
                    >
                      NEX {n.nex}% – {n.titulo}
                    </div>
                    <div
                      className="text-muted"
                      style={{
                        fontSize: "0.78rem",
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {n.descricao}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* Backstory */}
      {backstory && (
        <section
          style={{
            marginTop: "0.1rem",
            borderTop: "1px solid var(--border-subtle)",
            paddingTop: "0.55rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.45rem",
          }}
        >
          {renderSecaoTitulo("História")}
          <p
            className="text-muted"
            style={{ fontSize: "0.8rem", whiteSpace: "pre-wrap" }}
          >
            {backstory}
          </p>
        </section>
      )}
    </article>
  );
}
