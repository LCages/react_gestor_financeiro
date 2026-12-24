import { useState } from "react";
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
} from "lucide-react";
import {
  CATEGORIAS_FIXAS,
  MESES_COMPLETOS,
  formatarData,
  formatarMoeda,
  mascararValor,
} from "../../utils/formatters";
import Pagination from "../feedback/Pagination";

export default function TransactionsSection({
  tabelaRef,
  busca,
  onChangeBusca,
  categoriaFiltro,
  onChangeCategoriaFiltro,
  tipoFiltro,
  onChangeTipoFiltro,
  anoTabela,
  onChangeAnoTabela,
  mesTabela,
  onChangeMesTabela,
  anosDisponiveis = [],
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
  dadosPagina,
  dadosFiltradosCount,
  paginaSegura,
  totalPaginas,
  onChangePagina,
  moedaGlobal,
  saldoVisivel = true,
  mostrarHeaderTabela,
  btnAdicionarLancRef,
}) {
  const [mostrarFiltros, setMostrarFiltros] = useState(false);

  function toggleItem(id) {
    onSetSelecionados((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const filtrosAtivosCount =
    (categoriaFiltro !== "todas" ? 1 : 0) +
    (tipoFiltro !== "todos" ? 1 : 0) +
    (anoTabela !== "todos" ? 1 : 0) +
    (mesTabela !== "todos" ? 1 : 0) +
    (ordenacao !== "data-desc" ? 1 : 0);

  function limparFiltros() {
    onChangeBusca("");
    onChangeCategoriaFiltro("todas");
    onChangeTipoFiltro("todos");
    onChangeAnoTabela("todos");
    onChangeMesTabela("todos");
    onChangeOrdenacao("data-desc");
  }

  function renderActionButtons(withRef = false) {
    return (
      <div className="actions-buttons">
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
            {dadosFiltradosCount} {dadosFiltradosCount === 1 ? "item" : "itens"}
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
        <div className="dvSearch-filtros">
          <div className="search-input-wrap">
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
            className={`action-btn ${mostrarFiltros || filtrosAtivosCount > 0 ? "active" : ""}`}
            style={{ height: 38 }}
            onClick={() => setMostrarFiltros((v) => !v)}
          >
            <SlidersHorizontal size={14} />
            Filtros
            {filtrosAtivosCount > 0 && (
              <span className="filter-badge-dot">{filtrosAtivosCount}</span>
            )}
          </button>
        </div>

        {renderActionButtons(true)}
      </div>

      {/* Collapsible Filter Drawer */}
      {mostrarFiltros && (
        <div className="filter-drawer">
          <div className="dvSearch-subfilters-group">
            <div
              className="currency-buttons"
              role="group"
              aria-label="Filtrar por tipo"
            >
              {[
                { id: "todos", label: "Todos" },
                { id: "receita", label: "Receitas" },
                { id: "despesa", label: "Despesas" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={tipoFiltro === t.id ? "active" : ""}
                  onClick={() => onChangeTipoFiltro(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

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

            <div className="button-mm-yy">
              <select
                value={anoTabela}
                onChange={(e) =>
                  onChangeAnoTabela(
                    e.target.value === "todos" ? "todos" : Number(e.target.value)
                  )
                }
                aria-label="Filtrar tabela por ano"
              >
                <option value="todos">Todos os anos</option>
                {anosDisponiveis.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>

              <select
                value={mesTabela}
                onChange={(e) =>
                  onChangeMesTabela(
                    e.target.value === "todos" ? "todos" : Number(e.target.value)
                  )
                }
                aria-label="Filtrar tabela por mês"
              >
                <option value="todos">Todos os meses</option>
                {MESES_COMPLETOS.map((nome, i) => (
                  <option key={i + 1} value={i + 1}>
                    {nome}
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

      <div className="table-wrapper">
        <table className="dvTabela">
          <thead>
            <tr>
              {modoSelecao && <th style={{ width: 42 }} />}
              <th>Data</th>
              <th>Descrição</th>
              <th>Categoria</th>
              <th>Valor</th>
              <th className="th-status">Status</th>
              {cartaoAtivo === "todos" && <th className="th-cartao">Cartão</th>}
              {!modoSelecao && <th style={{ width: 48 }} />}
            </tr>
          </thead>
          <tbody>
            {dadosPagina.length === 0 ? (
              <tr>
                <td
                  colSpan={
                    (modoSelecao ? 6 : 6) + (cartaoAtivo === "todos" ? 1 : 0)
                  }
                >
                  <div className="empty-state">
                    <Receipt size={26} style={{ opacity: 0.45 }} />
                    <span>Nenhum lançamento encontrado...</span>
                  </div>
                </td>
              </tr>
            ) : (
              dadosPagina.map((item) => {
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
                    onClick={modoSelecao ? () => toggleItem(item.id) : undefined}
                  >
                    {modoSelecao && (
                      <td onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={estaSelecionado}
                          onChange={() => toggleItem(item.id)}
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
                    <td className="tabular-nums" style={{ fontWeight: 700 }}>
                      {saldoVisivel ? valorFmt : mascararValor(valorFmt)}
                    </td>
                    <td className="td-status">
                      <span
                        className={`badge ${
                          item.status === "receita" ? "badge-receita" : "badge-despesa"
                        }`}
                      >
                        {item.status === "receita" ? "Receita" : "Despesa"}
                      </span>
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
      </div>

      <Pagination
        pagina={paginaSegura}
        totalPaginas={totalPaginas}
        onChange={(p) => {
          onChangePagina(p);
          tabelaRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />

      {dadosFiltradosCount > 0 && (
        <p
          style={{
            textAlign: "center",
            marginTop: 10,
            fontSize: "var(--font-xs)",
            color: "var(--color-muted)",
          }}
        >
          {dadosFiltradosCount} lançamento{dadosFiltradosCount !== 1 ? "s" : ""} no total
        </p>
      )}
    </section>
  );
}
