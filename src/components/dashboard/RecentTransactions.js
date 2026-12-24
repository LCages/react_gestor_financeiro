import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Plus,
  Receipt,
} from "lucide-react";
import {
  formatarData,
  formatarMoeda,
  mascararValor,
} from "../../utils/formatters";

export default function RecentTransactions({
  lancamentos = [],
  totalLancamentos = 0,
  cartoes = [],
  cartaoAtivo,
  moedaGlobal,
  saldoVisivel = true,
  onVerTodos,
  onAdicionarNovo,
  btnAdicionarRef,
}) {
  const recentes = lancamentos.slice(0, 5);

  return (
    <section className="recent-section" aria-label="Últimos lançamentos">
      <div className="section-bar" style={{ marginBottom: 12 }}>
        <div className="section-heading">
          <Receipt size={17} style={{ color: "var(--apple-blue)" }} />
          <h2>Últimos Lançamentos</h2>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            ref={btnAdicionarRef}
            type="button"
            className="action-btn btn-primary-pill"
            style={{ height: 32, padding: "0 13px", fontSize: 12 }}
            onClick={onAdicionarNovo}
          >
            <Plus size={14} />
            Novo lançamento
          </button>

          <button
            type="button"
            className="link-pill-btn"
            onClick={onVerTodos}
          >
            Ver todos ({totalLancamentos})
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div className="recent-card">
        {recentes.length === 0 ? (
          <div className="empty-state" style={{ padding: "32px 20px" }}>
            <Receipt size={24} style={{ opacity: 0.45 }} />
            <span>Nenhum lançamento cadastrado ainda.</span>
          </div>
        ) : (
          recentes.map((item) => {
            const ehReceita = item.status === "receita";
            const cartaoItem = cartoes.find((c) => c.id === item.cartoesId);
            const valorFmt = formatarMoeda(
              Number(item.valorConvertido),
              moedaGlobal
            );

            return (
              <div key={item.id} className="recent-row">
                <div className="recent-row-left">
                  <span
                    className="apple-squircle-icon"
                    style={{
                      background: ehReceita
                        ? "var(--color-receita-bg)"
                        : "var(--color-despesa-bg)",
                      color: ehReceita
                        ? "var(--color-receita)"
                        : "var(--color-despesa)",
                    }}
                  >
                    {ehReceita ? (
                      <ArrowDownLeft size={15} />
                    ) : (
                      <ArrowUpRight size={15} />
                    )}
                  </span>

                  <div className="recent-row-meta">
                    <span className="recent-row-title">{item.descricao}</span>
                    <span className="recent-row-sub">
                      <span>{formatarData(item.data)}</span>
                      <span>·</span>
                      <span>{item.categoria}</span>
                      {cartaoAtivo === "todos" && cartaoItem && (
                        <>
                          <span>·</span>
                          <span style={{ color: cartaoItem.cor || "var(--color-muted)" }}>
                            {cartaoItem.nome}
                          </span>
                        </>
                      )}
                    </span>
                  </div>
                </div>

                <div className="recent-row-right">
                  <span
                    className="tabular-nums"
                    style={{
                      fontWeight: 700,
                      fontSize: 13.5,
                      color: ehReceita
                        ? "var(--color-receita)"
                        : "var(--color-text)",
                    }}
                  >
                    {saldoVisivel
                      ? `${ehReceita ? "+" : "-"}${valorFmt}`
                      : mascararValor(valorFmt)}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
