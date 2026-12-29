import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  X,
  CheckSquare,
  Pencil,
  Trash2,
  Receipt,
  Copy,
  ArrowUpDown,
  SlidersHorizontal,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";
import {
  CATEGORIAS_FIXAS,
  formatarData,
  formatarMoeda,
  mascararValor,
} from "../../utils/formatters";
import Pagination from "../feedback/Pagination";

const ITENS_POR_TABELA = 20;

function LancamentosTableCard({
  titulo,
  tipo,
  itens,
  cartoes,
  cartaoAtivo,
  moedaGlobal,
  saldoVisivel,
  modoSelecao,
  selecionados,
  onToggleItem,
  onDuplicarItem,
  pagina,
  onChangePagina,
  tabelaRef,
  isMobile,
}) {
  const ehReceita = tipo === "receita";
  const totalValor = useMemo(
    () => itens.reduce((acc, item) => acc + (Number(item.valorConvertido) || 0), 0),
    [itens]
  );

  const totalPaginas = Math.max(1, Math.ceil(itens.length / ITENS_POR_TABELA));
  const paginaSegura = Math.min(pagina, totalPaginas);
  const itensPagina = itens.slice(
    (paginaSegura - 1) * ITENS_POR_TABELA,
    paginaSegura * ITENS_POR_TABELA
  );

  const totalFmt = formatarMoeda(totalValor, moedaGlobal);

  return (
    <div className="split-table-column">
      <div className="table-wrapper">
        <div className="split-table-header">
          <div className="split-table-title">
            <span
              className="apple-squircle-icon"
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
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
            <span>{titulo}</span>
            <span className="section-heading-badge tabular-nums">
              {itens.length}
            </span>
          </div>

          <span
            className="split-table-total tabular-nums"
            style={{
              color: ehReceita ? "var(--color-receita)" : "var(--color-despesa)",
            }}
          >
            {saldoVisivel
              ? `${ehReceita ? "+" : "-"}${totalFmt}`
              : mascararValor(totalFmt)}
          </span>
        </div>

        {isMobile ? (
          <div className="mobile-tx-list">
            {itensPagina.length === 0 ? (
              <div className="empty-state" style={{ padding: "28px 16px" }}>
                <Receipt size={22} style={{ opacity: 0.4 }} />
                <span>
                  {ehReceita
                    ? "Nenhuma receita encontrada..."
                    : "Nenhuma despesa encontrada..."}
                </span>
              </div>
            ) : (
              itensPagina.map((item) => {
                const cartaoItem = cartoes.find((c) => c.id === item.cartoesId);
                const corCartao = cartaoItem?.cor;
                const estaSelecionado = selecionados.includes(item.id);
                const valorFmt = formatarMoeda(
                  Number(item.valorConvertido),
                  moedaGlobal
                );

                return (
                  <div
                    key={item.id}
                    className={`mobile-tx-row ${
                      estaSelecionado ? "selecionado" : ""
                    }`}
                    onClick={modoSelecao ? () => onToggleItem(item.id) : undefined}
                  >
                    <div className="mobile-tx-left">
                      {modoSelecao && (
                        <input
                          type="checkbox"
                          checked={estaSelecionado}
                          onChange={() => onToggleItem(item.id)}
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            width: 17,
                            height: 17,
                            cursor: "pointer",
                            accentColor: "var(--apple-blue)",
                            flexShrink: 0,
                          }}
                        />
                      )}

                      <div className="mobile-tx-info">
                        <span className="mobile-tx-desc">{item.descricao}</span>
                        <span className="mobile-tx-meta">
                          <span className="tabular-nums">
                            {formatarData(item.data)}
                          </span>
                          <span>·</span>
                          <span>{item.categoria}</span>
                          {cartaoAtivo === "todos" && cartaoItem && (
                            <>
                              <span>·</span>
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                  color: corCartao || "var(--color-muted)",
                                  fontWeight: 600,
                                }}
                              >
                                {corCartao && (
                                  <span
                                    style={{
                                      width: 6,
                                      height: 6,
                                      borderRadius: "50%",
                                      background: corCartao,
                                    }}
                                  />
                                )}
                                {cartaoItem.nome}
                              </span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="mobile-tx-right">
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
                        {saldoVisivel ? valorFmt : mascararValor(valorFmt)}
                      </span>

                      {!modoSelecao && (
                        <button
                          type="button"
                          className="btn-row-copy"
                          style={{ opacity: 0.75 }}
                          title="Duplicar lançamento"
                          aria-label={`Duplicar ${item.descricao}`}
                          onClick={() => onDuplicarItem?.(item.id)}
                        >
                          <Copy size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <table className="dvTabela">
            <thead>
              <tr>
                {modoSelecao && <th style={{ width: 38 }} />}
                <th>Data</th>
                <th>Descrição</th>
                <th>Categoria</th>
                <th>Valor</th>
                {cartaoAtivo === "todos" && <th className="th-cartao">Cartão</th>}
                {!modoSelecao && <th style={{ width: 42 }} />}
              </tr>
            </thead>
            <tbody>
              {itensPagina.length === 0 ? (
                <tr>
                  <td
                    colSpan={
                      (modoSelecao ? 5 : 5) + (cartaoAtivo === "todos" ? 1 : 0)
                    }
                  >
                    <div className="empty-state" style={{ padding: "32px 16px" }}>
                      <Receipt size={22} style={{ opacity: 0.4 }} />
                      <span>
                        {ehReceita
                          ? "Nenhuma receita encontrada..."
                          : "Nenhuma despesa encontrada..."}
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                itensPagina.map((item) => {
                  const cartaoItem = cartoes.find((c) => c.id === item.cartoesId);
                  const corCartao = cartaoItem?.cor;
                  const estaSelecionado = selecionados.includes(item.id);
                  const valorFmt = formatarMoeda(
                    Number(item.valorConvertido),
                    moedaGlobal
                  );

                  return (
                    <tr
                      key={item.id}
                      className={`${estaSelecionado ? "selecionado" : ""} ${
                        modoSelecao ? "row-selectable" : ""
                      }`}
                      onClick={modoSelecao ? () => onToggleItem(item.id) : undefined}
                    >
                      {modoSelecao && (
                        <td onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={estaSelecionado}
                            onChange={() => onToggleItem(item.id)}
                            style={{
                              width: 16,
                              height: 16,
                              cursor: "pointer",
                              accentColor: "var(--apple-blue)",
                            }}
                          />
                        </td>
                      )}
                      <td className="tabular-nums" style={{ color: "var(--color-muted)" }}>
                        {formatarData(item.data)}
                      </td>
                      <td style={{ fontWeight: 600 }}>{item.descricao}</td>
                      <td style={{ color: "var(--color-muted)" }}>{item.categoria}</td>
                      <td
                        className="tabular-nums"
                        style={{
                          fontWeight: 700,
                          color: ehReceita
                            ? "var(--color-receita)"
                            : "var(--color-text)",
                        }}
                      >
                        {saldoVisivel ? valorFmt : mascararValor(valorFmt)}
                      </td>
                      {cartaoAtivo === "todos" && (
                        <td className="td-cartao">
                          {cartaoItem && (
                            <span
                              className="badge badge-cartao"
                              style={{
                                background: corCartao
                                  ? `${corCartao}24`
                                  : "rgba(255,255,255,0.08)",
                                color: corCartao || "var(--color-muted)",
                                border: `1px solid ${
                                  corCartao ? `${corCartao}44` : "rgba(255,255,255,0.12)"
                                }`,
                              }}
                            >
                              {corCartao && (
                                <span
                                  style={{
                                    width: 6,
                                    height: 6,
                                    borderRadius: "50%",
                                    background: corCartao,
                                  }}
                                />
                              )}
                              {cartaoItem.nome}
                            </span>
                          )}
                        </td>
                      )}
                      {!modoSelecao && (
                        <td style={{ textAlign: "right" }}>
                          <button
                            type="button"
                            className="btn-row-copy"
                            title="Duplicar lançamento"
                            aria-label={`Duplicar ${item.descricao}`}
                            onClick={() => onDuplicarItem?.(item.id)}
                          >
                            <Copy size={13} />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>

      <Pagination
        pagina={paginaSegura}
        totalPaginas={totalPaginas}
        onChange={(p) => {
          onChangePagina(p);
          tabelaRef?.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />
    </div>
  );
}

export default function TransactionsSection({
  tabelaRef,
  primeiraTabelaRef,
  busca,
  onChangeBusca,
  categoriaFiltro,
  onChangeCategoriaFiltro,
  ordenacao,
  onChangeOrdenacao,
  modoSelecao,
  selecionados,
  onToggleSelecao,
  onSetSelecionados,
  onAbrirFormNovo,
  onAbrirFormEdicao,
  onDuplicarItem,
  onSolicitarExclusao,
  cartoes,
  cartaoAtivo,
  dadosFiltrados = [],
  moedaGlobal,
  saldoVisivel = true,
  mostrarHeaderTabela,
  btnAdicionarLancRef,
  isMobile = false,
}) {
  const [mostrarFiltros, setMostrarFiltros] = useState(false);
  const [paginaDespesas, setPaginaDespesas] = useState(1);
  const [paginaReceitas, setPaginaReceitas] = useState(1);

  useEffect(() => {
    setPaginaDespesas(1);
    setPaginaReceitas(1);
  }, [busca, categoriaFiltro, ordenacao, cartaoAtivo]);

  const despesas = useMemo(
    () => dadosFiltrados.filter((i) => i.status === "despesa"),
    [dadosFiltrados]
  );

  const receitas = useMemo(
    () => dadosFiltrados.filter((i) => i.status === "receita"),
    [dadosFiltrados]
  );

  function toggleItem(id) {
    onSetSelecionados((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const filtrosAtivosCount =
    (categoriaFiltro !== "todas" ? 1 : 0) +
    (ordenacao !== "data-desc" ? 1 : 0);

  function limparFiltros() {
    onChangeBusca("");
    onChangeCategoriaFiltro("todas");
    onChangeOrdenacao("data-desc");
  }

  function renderActionButtons(withRef = false, extraClass = "") {
    return (
      <div
        className={`actions-buttons ${extraClass}`}
        style={{ transition: "opacity 0.22s ease, transform 0.28s var(--transition-spring)" }}
      >
        <button
          ref={withRef ? btnAdicionarLancRef : undefined}
          type="button"
          className="btn-primary-pill"
          onClick={onAbrirFormNovo}
        >
          <Plus size={14} />
          Adicionar
        </button>

        <button
          type="button"
          className={modoSelecao ? "active" : ""}
          onClick={onToggleSelecao}
        >
          <CheckSquare size={14} />
          {modoSelecao ? "Cancelar" : "Selecionar"}
        </button>

        {modoSelecao && (
          <>
            <button
              type="button"
              disabled={selecionados.length !== 1}
              onClick={onAbrirFormEdicao}
            >
              <Pencil size={14} />
              Editar
            </button>
            <button
              type="button"
              disabled={selecionados.length !== 1}
              onClick={() => onDuplicarItem?.(selecionados[0])}
              title="Duplicar lançamento selecionado"
            >
              <Copy size={14} />
              Duplicar
            </button>
            <button
              type="button"
              className="btn-danger-pill"
              disabled={selecionados.length === 0}
              onClick={onSolicitarExclusao}
            >
              <Trash2 size={14} />
              Excluir ({selecionados.length})
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <section
      className="box-tabela-search"
      style={{ marginTop: 0 }}
      ref={tabelaRef}
    >
      <div className="section-bar" style={{ marginBottom: 14 }}>
        <div className="section-heading">
          <Receipt size={17} style={{ color: "var(--apple-blue)" }} />
          <h2>Lançamentos</h2>
          <span className="section-heading-badge tabular-nums">
            {dadosFiltrados.length}{" "}
            {dadosFiltrados.length === 1 ? "item" : "itens"}
          </span>
        </div>

        {(filtrosAtivosCount > 0 || busca) && (
          <button
            type="button"
            className="action-btn"
            style={{ height: 30, fontSize: 11.5 }}
            onClick={limparFiltros}
          >
            <X size={12} />
            Limpar filtros
          </button>
        )}
      </div>

      {/* Single Clean Primary Bar */}
      <div className="dvSearch">
        <div
          className="dvSearch-filtros"
          style={isMobile ? { flexDirection: "row", minWidth: 0 } : undefined}
        >
          <div className="search-input-wrap" style={isMobile ? { flex: 1 } : undefined}>
            <Search size={14} className="search-input-icon" />
            <input
              type="text"
              placeholder="Buscar lançamento..."
              value={busca}
              onChange={(e) => onChangeBusca(e.target.value)}
            />
            {busca && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => onChangeBusca("")}
                aria-label="Limpar busca"
              >
                <X size={11} />
              </button>
            )}
          </div>

          <button
            type="button"
            className={`action-btn ${
              mostrarFiltros || filtrosAtivosCount > 0 ? "active" : ""
            }`}
            style={{ height: 38, flexShrink: 0 }}
            onClick={() => setMostrarFiltros((v) => !v)}
          >
            <SlidersHorizontal size={14} />
            {!isMobile && "Filtros"}
            {filtrosAtivosCount > 0 && (
              <span className="filter-badge-dot">{filtrosAtivosCount}</span>
            )}
          </button>
        </div>

        {renderActionButtons(
          true,
          mostrarHeaderTabela ? "inline-actions-docked" : ""
        )}
      </div>

      {/* Collapsible Filter Drawer (Categoria & Ordenação) */}
      {mostrarFiltros && (
        <div className="filter-drawer">
          <div className="dvSearch-subfilters-group">
            <div className="button-mm-yy">
              <select
                value={categoriaFiltro}
                onChange={(e) => onChangeCategoriaFiltro(e.target.value)}
                aria-label="Filtrar por categoria"
              >
                <option value="todas">Todas as categorias</option>
                {CATEGORIAS_FIXAS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="button-mm-yy">
            <ArrowUpDown
              size={13}
              style={{ marginLeft: 10, color: "var(--color-muted)" }}
            />
            <select
              value={ordenacao}
              onChange={(e) => onChangeOrdenacao(e.target.value)}
              aria-label="Ordenar lançamentos"
            >
              <option value="data-desc">Data: Mais recentes</option>
              <option value="data-asc">Data: Mais antigos</option>
              <option value="valor-desc">Valor: Maior primeiro</option>
              <option value="valor-asc">Valor: Menor primeiro</option>
            </select>
          </div>
        </div>
      )}

      {mostrarHeaderTabela && (
        <div className="header-tabela-fixo">{renderActionButtons(false)}</div>
      )}

      {/* Two Dedicated Tables: Despesas & Receitas */}
      <div ref={primeiraTabelaRef} className="split-tables-grid">
        <LancamentosTableCard
          titulo="Despesas"
          tipo="despesa"
          itens={despesas}
          cartoes={cartoes}
          cartaoAtivo={cartaoAtivo}
          moedaGlobal={moedaGlobal}
          saldoVisivel={saldoVisivel}
          modoSelecao={modoSelecao}
          selecionados={selecionados}
          onToggleItem={toggleItem}
          onDuplicarItem={onDuplicarItem}
          pagina={paginaDespesas}
          onChangePagina={setPaginaDespesas}
          tabelaRef={tabelaRef}
          isMobile={isMobile}
        />

        <LancamentosTableCard
          titulo="Receitas"
          tipo="receita"
          itens={receitas}
          cartoes={cartoes}
          cartaoAtivo={cartaoAtivo}
          moedaGlobal={moedaGlobal}
          saldoVisivel={saldoVisivel}
          modoSelecao={modoSelecao}
          selecionados={selecionados}
          onToggleItem={toggleItem}
          onDuplicarItem={onDuplicarItem}
          pagina={paginaReceitas}
          onChangePagina={setPaginaReceitas}
          tabelaRef={tabelaRef}
          isMobile={isMobile}
        />
      </div>
    </section>
  );
}
