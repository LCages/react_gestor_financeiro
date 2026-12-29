import { useEffect, useRef, useState } from "react";
import {
  Layers,
  Plus,
  Trash2,
  ArrowLeftRight,
  ChevronDown,
  Check,
  CreditCard,
  LayoutDashboard,
  Receipt,
  LayoutGrid,
} from "lucide-react";

export default function Header({
  mostrarHeaderTabela,
  abaAtiva,
  onSelectAba,
  totalLancamentos = 0,
  cartoes,
  cartaoAtivo,
  onSelectCartao,
  onOpenAddCartao,
  onOpenRemoverCartao,
  onOpenTransferir,
  btnAdicionarCartaoRef,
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
    <header className={`header ${mostrarHeaderTabela ? "hidden" : ""}`} style={{ gap: 6 }}>
      {/* Esquerda: Seletor de Cartões (Popover) + Atalho Novo Cartão */}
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
              <Layers
                size={14}
                style={{ color: "var(--apple-blue)", flexShrink: 0 }}
              />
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
                        <CreditCard
                          size={14}
                          style={{ color: "var(--color-muted)" }}
                        />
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

        <button
          ref={btnAdicionarCartaoRef}
          type="button"
          className={cartoes.length === 0 ? "action-btn" : "header-icon-pill"}
          onClick={onOpenAddCartao}
          title={cartoes.length >= 5 ? "Limite máximo de 5 cartões atingido" : "Novo cartão"}
          aria-label="Novo cartão"
        >
          <Plus size={15} />
          {cartoes.length === 0 && "Novo cartão"}
        </button>
      </div>

      <span className="header-divider" />

      {/* Direita: Abas principais de navegação */}
      <nav className="header-right" aria-label="Navegação principal">
        <div className="header-nav-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={abaAtiva === "visao"}
            className={abaAtiva === "visao" ? "active" : ""}
            onClick={() => onSelectAba("visao")}
          >
            <LayoutDashboard size={14} />
            Visão Geral
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={abaAtiva === "lancamentos"}
            className={abaAtiva === "lancamentos" ? "active" : ""}
            onClick={() => onSelectAba("lancamentos")}
          >
            <Receipt size={14} />
            Lançamentos
            <span className="workspace-tab-count tabular-nums">
              {totalLancamentos}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={abaAtiva === "categorias"}
            className={abaAtiva === "categorias" ? "active" : ""}
            onClick={() => onSelectAba("categorias")}
          >
            <LayoutGrid size={14} />
            Categorias
          </button>
        </div>
      </nav>
    </header>
  );
}
