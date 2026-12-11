import { Layers, Plus, Trash2, LogOut, ArrowLeftRight } from "lucide-react";

const MOEDAS = [
  { code: "BRL", label: "Real" },
  { code: "USD", label: "Dollar" },
  { code: "EUR", label: "Euro" },
];

export default function Header({
  isMobile,
  mostrarHeaderTabela,
  moedaGlobal,
  onChangeMoeda,
  cartoes,
  cartaoAtivo,
  onSelectCartao,
  onOpenAddCartao,
  onOpenRemoverCartao,
  onOpenTransferir,
  onLogout,
  btnAdicionarCartaoRef,
  stepOnboarding,
  usuarioNome,
}) {
  return (
    <>
      <header className={`header ${mostrarHeaderTabela ? "hidden" : ""}`}>
        {!isMobile && (
          <div className="header-left">
            <div className="currency-buttons">
              {MOEDAS.map((m) => (
                <button
                  key={m.code}
                  type="button"
                  className={moedaGlobal === m.code ? "active" : ""}
                  onClick={() => onChangeMoeda(m.code)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {!isMobile && <span className="header-divider" />}

        <nav className="header-center" aria-label="Cartões e contas">
          {!isMobile ? (
            <ul>
              <li>
                <button
                  type="button"
                  className={cartaoAtivo === "todos" ? "active" : ""}
                  onClick={() => onSelectCartao("todos")}
                >
                  <Layers size={14} />
                  Consolidado
                </button>
              </li>

              {cartoes.map((c) => {
                const ativo = cartaoAtivo === c.id;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      className={ativo ? "active" : ""}
                      onClick={() => onSelectCartao(c.id)}
                      style={
                        ativo && c.cor
                          ? {
                              borderColor: `${c.cor}66`,
                              background: `${c.cor}26`,
                              boxShadow: `0 0 14px ${c.cor}44, var(--glass-specular)`,
                            }
                          : {}
                      }
                    >
                      {c.cor && (
                        <span
                          className="card-dot"
                          style={{ background: c.cor, color: c.cor }}
                        />
                      )}
                      {c.nome}
                    </button>
                  </li>
                );
              })}

              <li>
                <button
                  ref={btnAdicionarCartaoRef}
                  type="button"
                  className="action-btn"
                  onClick={onOpenAddCartao}
                >
                  <Plus size={14} />
                  Adicionar
                </button>
              </li>

              {cartoes.length >= 2 && (
                <li>
                  <button
                    type="button"
                    className="action-btn"
                    onClick={onOpenTransferir}
                    title="Transferir entre cartões"
                  >
                    <ArrowLeftRight size={14} />
                    Transferir
                  </button>
                </li>
              )}

              <li>
                <button
                  type="button"
                  className="action-btn"
                  onClick={onOpenRemoverCartao}
                >
                  <Trash2 size={14} />
                  Remover
                </button>
              </li>
            </ul>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div className="button-mm-yy">
                <select
                  value={cartaoAtivo || ""}
                  onChange={(e) => {
                    const v = e.target.value;
                    onSelectCartao(v === "todos" ? "todos" : Number(v));
                  }}
                  aria-label="Selecionar cartão"
                >
                  <option value="todos">Consolidado</option>
                  {cartoes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </select>
              </div>
              <button
                ref={stepOnboarding === 1 ? btnAdicionarCartaoRef : undefined}
                type="button"
                className="action-btn"
                onClick={onOpenAddCartao}
                title="Adicionar cartão"
              >
                <Plus size={14} />
                {cartoes.length === 0 ? "Adicionar" : ""}
              </button>
              {cartoes.length >= 2 && (
                <button
                  type="button"
                  className="action-btn"
                  onClick={onOpenTransferir}
                  title="Transferir entre cartões"
                >
                  <ArrowLeftRight size={14} />
                </button>
              )}
              <button
                type="button"
                className="action-btn"
                onClick={onOpenRemoverCartao}
                title="Remover cartão"
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}
        </nav>

        <span className="header-divider" />

        <div className="header-right" style={{ gap: 6 }}>
          {!isMobile && usuarioNome && (
            <div className="header-user-pill" title={usuarioNome}>
              <span className="header-user-avatar">
                {usuarioNome.trim().charAt(0).toUpperCase()}
              </span>
              <span>{usuarioNome.split(" ")[0]}</span>
            </div>
          )}
          <button type="button" className="btn-logout" onClick={onLogout}>
            <LogOut size={14} />
            {!isMobile && "Sair"}
          </button>
        </div>
      </header>

      {isMobile && (
        <div className="mobile-currency-wrapper">
          <div className="currency-buttons">
            {MOEDAS.map((m) => (
              <button
                key={m.code}
                type="button"
                className={moedaGlobal === m.code ? "active" : ""}
                onClick={() => onChangeMoeda(m.code)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
