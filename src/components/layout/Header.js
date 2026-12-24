import { useEffect, useRef, useState } from "react";
import {
  Layers,
  Plus,
  Trash2,
  LogOut,
  ArrowLeftRight,
  MoreHorizontal,
} from "lucide-react";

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
  const [menuAberto, setMenuAberto] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuAberto) return;
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuAberto(false);
      }
    }
    function handleEsc(e) {
      if (e.key === "Escape") setMenuAberto(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [menuAberto]);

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
            </ul>
          ) : (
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
          )}
        </nav>

        <span className="header-divider" />

        {/* Compact Card Management + User / Logout */}
        <div className="header-right" style={{ gap: 6 }}>
          <div className="header-menu-wrap" ref={menuRef}>
            <button
              ref={
                !isMobile || stepOnboarding === 1
                  ? btnAdicionarCartaoRef
                  : undefined
              }
              type="button"
              className={
                cartoes.length === 0 ? "action-btn" : "header-icon-pill"
              }
              onClick={onOpenAddCartao}
              title="Adicionar cartão"
              aria-label="Adicionar cartão"
            >
              <Plus size={15} />
              {cartoes.length === 0 && "Novo cartão"}
            </button>

            {cartoes.length > 0 && (
              <button
                type="button"
                className={`header-icon-pill ${menuAberto ? "active" : ""}`}
                onClick={() => setMenuAberto((v) => !v)}
                title="Gerenciar cartões"
                aria-label="Gerenciar cartões"
                aria-expanded={menuAberto}
              >
                <MoreHorizontal size={15} />
              </button>
            )}

            {menuAberto && (
              <div className="header-popover" role="menu">
                <button
                  type="button"
                  className="header-popover-item"
                  role="menuitem"
                  onClick={() => {
                    setMenuAberto(false);
                    onOpenAddCartao();
                  }}
                >
                  <Plus size={15} style={{ color: "var(--apple-blue)" }} />
                  Novo cartão
                </button>

                {cartoes.length >= 2 && (
                  <button
                    type="button"
                    className="header-popover-item"
                    role="menuitem"
                    onClick={() => {
                      setMenuAberto(false);
                      onOpenTransferir();
                    }}
                  >
                    <ArrowLeftRight
                      size={15}
                      style={{ color: "var(--color-receita)" }}
                    />
                    Transferir entre cartões
                  </button>
                )}

                <button
                  type="button"
                  className="header-popover-item danger"
                  role="menuitem"
                  onClick={() => {
                    setMenuAberto(false);
                    onOpenRemoverCartao();
                  }}
                >
                  <Trash2 size={15} />
                  Remover cartão
                </button>
              </div>
            )}
          </div>

          {!isMobile && usuarioNome && (
            <div className="header-user-pill" title={usuarioNome}>
              <span className="header-user-avatar">
                {usuarioNome.trim().charAt(0).toUpperCase()}
              </span>
              <span>{usuarioNome.split(" ")[0]}</span>
            </div>
          )}

          <button
            type="button"
            className="btn-logout"
            onClick={onLogout}
            title="Sair"
            aria-label="Sair"
            style={isMobile ? { padding: "0 10px" } : undefined}
          >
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
