import { useEffect, useRef, useState } from "react";
import {
  Layers,
  Plus,
  Trash2,
  LogOut,
  ArrowLeftRight,
  ChevronDown,
  Check,
  CreditCard,
} from "lucide-react";

const MOEDAS = [
  { code: "BRL", label: "Real", short: "R$" },
  { code: "USD", label: "Dollar", short: "US$" },
  { code: "EUR", label: "Euro", short: "€" },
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
  usuarioNome,
}) {
  const [cartaoMenuAberto, setCartaoMenuAberto] = useState(false);
  const cartaoMenuRef = useRef(null);

  useEffect(() => {
    if (!cartaoMenuAberto) return;
    function handleOutside(e) {
      if (cartaoMenuRef.current && !cartaoMenuRef.current.contains(e.target)) {
        setCartaoMenuAberto(false);
      }
    }
    function handleEsc(e) {
      if (e.key === "Escape") setCartaoMenuAberto(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [cartaoMenuAberto]);

  const cartaoSelecionado =
    cartaoAtivo && cartaoAtivo !== "todos"
      ? cartoes.find((c) => c.id === cartaoAtivo)
      : null;

  return (
    <header className={`header ${mostrarHeaderTabela ? "hidden" : ""}`}>
      {/* Esquerda: Seletor unificado de Cartão + Gerenciamento (Popover) */}
      <div className="header-left" style={{ gap: 6 }}>
        <div className="header-menu-wrap" ref={cartaoMenuRef}>
          <button
            type="button"
            className="card-selector-trigger"
            onClick={() => setCartaoMenuAberto((v) => !v)}
            aria-expanded={cartaoMenuAberto}
            aria-haspopup="menu"
            title="Selecionar ou gerenciar cartões"
            style={
              cartaoSelecionado?.cor
                ? {
                    borderColor: `${cartaoSelecionado.cor}66`,
                    background: `${cartaoSelecionado.cor}22`,
                  }
                : undefined
            }
          >
            {cartaoSelecionado ? (
              <span
                className="card-dot"
                style={{
                  background: cartaoSelecionado.cor || "var(--apple-blue)",
                  color: cartaoSelecionado.cor || "var(--apple-blue)",
                }}
              />
            ) : (
              <Layers size={14} style={{ color: "var(--apple-blue)", flexShrink: 0 }} />
            )}
            <span className="card-selector-name">
              {cartaoSelecionado ? cartaoSelecionado.nome : "Consolidado"}
            </span>
            <ChevronDown
              size={14}
              style={{
                opacity: 0.7,
                flexShrink: 0,
                transform: cartaoMenuAberto ? "rotate(180deg)" : "none",
                transition: "transform 0.18s ease",
              }}
            />
          </button>

          {cartaoMenuAberto && (
            <div className="header-popover left-aligned" role="menu">
              <div className="header-popover-label">Cartões</div>

              <button
                type="button"
                role="menuitem"
                className={`header-popover-item ${
                  cartaoAtivo === "todos" ? "active-card" : ""
                }`}
                onClick={() => {
                  onSelectCartao("todos");
                  setCartaoMenuAberto(false);
                }}
              >
                <span className="header-popover-item-left">
                  <Layers size={14} style={{ color: "var(--apple-blue)" }} />
                  <span>Consolidado</span>
                </span>
                <span className="header-popover-item-meta">
                  {cartaoAtivo === "todos" && (
                    <Check size={14} style={{ color: "var(--apple-blue)" }} />
                  )}
                </span>
              </button>

              {cartoes.map((c) => {
                const ativo = cartaoAtivo === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="menuitem"
                    className={`header-popover-item ${ativo ? "active-card" : ""}`}
                    onClick={() => {
                      onSelectCartao(c.id);
                      setCartaoMenuAberto(false);
                    }}
                  >
                    <span className="header-popover-item-left">
                      {c.cor ? (
                        <span
                          className="card-dot"
                          style={{ background: c.cor, color: c.cor }}
                        />
                      ) : (
                        <CreditCard size={14} style={{ color: "var(--color-muted)" }} />
                      )}
                      <span className="card-selector-name">{c.nome}</span>
                    </span>
                    <span className="header-popover-item-meta">
                      <span>{c.moeda || "BRL"}</span>
                      {ativo && (
                        <Check size={14} style={{ color: "var(--apple-blue)" }} />
                      )}
                    </span>
                  </button>
                );
              })}

              <div className="header-popover-divider" />
              <div className="header-popover-label">Gerenciar</div>

              <button
                type="button"
                role="menuitem"
                className="header-popover-item"
                onClick={() => {
                  setCartaoMenuAberto(false);
                  onOpenAddCartao();
                }}
              >
                <span className="header-popover-item-left">
                  <Plus size={15} style={{ color: "var(--apple-blue)" }} />
                  <span>Novo cartão</span>
                </span>
              </button>

              {cartoes.length >= 2 && (
                <button
                  type="button"
                  role="menuitem"
                  className="header-popover-item"
                  onClick={() => {
                    setCartaoMenuAberto(false);
                    onOpenTransferir();
                  }}
                >
                  <span className="header-popover-item-left">
                    <ArrowLeftRight
                      size={15}
                      style={{ color: "var(--color-receita)" }}
                    />
                    <span>Transferir entre cartões</span>
                  </span>
                </button>
              )}

              {cartoes.length > 0 && (
                <button
                  type="button"
                  role="menuitem"
                  className="header-popover-item danger"
                  onClick={() => {
                    setCartaoMenuAberto(false);
                    onOpenRemoverCartao();
                  }}
                >
                  <span className="header-popover-item-left">
                    <Trash2 size={15} />
                    <span>Remover cartão</span>
                  </span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Atalho rápido de + cartão (mantém o Onboarding Step 1 visível) */}
        <button
          ref={btnAdicionarCartaoRef}
          type="button"
          className={cartoes.length === 0 ? "action-btn" : "header-icon-pill"}
          onClick={onOpenAddCartao}
          title="Novo cartão"
          aria-label="Novo cartão"
        >
          <Plus size={15} />
          {cartoes.length === 0 && !isMobile && "Novo cartão"}
        </button>
      </div>

      {/* Centro: Seletor de Moedas ergonômico */}
      <div className="header-center">
        <div className="currency-buttons" role="group" aria-label="Selecionar moeda">
          {MOEDAS.map((m) => (
            <button
              key={m.code}
              type="button"
              className={moedaGlobal === m.code ? "active" : ""}
              onClick={() => onChangeMoeda(m.code)}
              title={m.label}
            >
              {isMobile ? m.short : `${m.short} ${m.label}`}
            </button>
          ))}
        </div>
      </div>

      {/* Direita: Perfil + Sair */}
      <div className="header-right" style={{ gap: 6 }}>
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
  );
}
