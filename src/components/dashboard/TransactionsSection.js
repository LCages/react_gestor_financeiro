import {
  Search,
  Plus,
  X,
  CheckSquare,
  Pencil,
  Trash2,
  Receipt,
  Check,
} from "lucide-react";
import {
  CATEGORIAS_FIXAS,
  formatarData,
  formatarMoeda,
} from "../../utils/formatters";
import Pagination from "../feedback/Pagination";

export default function TransactionsSection({
  tabelaRef,
  busca,
  onChangeBusca,
  categoriaFiltro,
  onChangeCategoriaFiltro,
  mostrarForm,
  modoEdicao,
  modoSelecao,
  selecionados,
  onToggleSelecao,
  onSetSelecionados,
  onAbrirFormNovo,
  onFecharForm,
  onAbrirFormEdicao,
  onSolicitarExclusao,
  onCadastrar,
  form,
  setField,
  cartoes,
  cartaoAtivo,
  dadosPagina,
  dadosFiltradosCount,
  paginaSegura,
  totalPaginas,
  onChangePagina,
  moedaGlobal,
  mostrarHeaderTabela,
  btnAdicionarLancRef,
  formLancamentoRef,
}) {
  function toggleItem(id) {
    onSetSelecionados((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function renderActionButtons(withRef = false) {
    return (
      <div className="actions-buttons">
        <button
          ref={withRef ? btnAdicionarLancRef : undefined}
          type="button"
          className={mostrarForm && !modoEdicao ? "active" : ""}
          onClick={onAbrirFormNovo}
        >
          {mostrarForm && !modoEdicao ? <X size={14} /> : <Plus size={14} />}
          {mostrarForm && !modoEdicao ? "Fechar" : "Adicionar"}
        </button>
        <button
          type="button"
          className={modoSelecao ? "active" : ""}
          onClick={onToggleSelecao}
        >
          <CheckSquare size={14} />
          {modoSelecao ? "Cancelar" : "Selecionar"}
        </button>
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
          className="btn-danger-pill"
          disabled={selecionados.length === 0}
          onClick={onSolicitarExclusao}
        >
          <Trash2 size={14} />
          Excluir
        </button>
      </div>
    );
  }

  return (
    <section className="box-tabela-search" ref={tabelaRef}>
      <div className="section-bar" style={{ marginBottom: 14 }}>
        <div className="section-heading">
          <Receipt size={17} style={{ color: "var(--apple-blue)" }} />
          <h2>Lançamentos</h2>
          <span className="section-heading-badge tabular-nums">
            {dadosFiltradosCount} {dadosFiltradosCount === 1 ? "item" : "itens"}
          </span>
        </div>
      </div>

      <div className="dvSearch">
        <div className="dvSearch-filtros">
          <div className="search-input-wrap">
            <Search size={14} className="search-input-icon" />
            <input
              type="text"
              placeholder="Buscar..."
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

          <div className="button-mm-yy categoria-filtro">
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

        {renderActionButtons(true)}
      </div>

      {mostrarForm && (
        <div ref={formLancamentoRef} className="form-lancamento">
          <div className="form-lancamento-header">
            <h3>{modoEdicao ? "Editar Lançamento" : "Novo Lançamento"}</h3>
            <button
              type="button"
              className="modal-close-btn"
              onClick={onFecharForm}
              aria-label="Fechar formulário"
            >
              <X size={15} />
            </button>
          </div>

          <form onSubmit={onCadastrar}>
            <div className="form-lancamento-grid">
              <div>
                <label className="form-label">Data</label>
                <input
                  type="date"
                  value={form.data}
                  onChange={setField("data")}
                  required
                />
              </div>

              <div>
                <label className="form-label">Categoria</label>
                <select
                  className="gf-form-select"
                  value={form.categoria}
                  onChange={setField("categoria")}
                  required
                >
                  <option value="">Selecione...</option>
                  {CATEGORIAS_FIXAS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="span-2">
                <label className="form-label">Descrição</label>
                <input
                  type="text"
                  placeholder="Ex: Conta de luz"
                  value={form.descricao}
                  onChange={setField("descricao")}
                  required
                />
              </div>

              <div>
                <label className="form-label">Valor</label>
                <input
                  type="number"
                  placeholder="0,00"
                  step="0.01"
                  value={form.valor}
                  onChange={setField("valor")}
                  required
                />
              </div>

              <div>
                <label className="form-label">Cartão</label>
                <select
                  className="gf-form-select"
                  value={form.cartoesId}
                  onChange={setField("cartoesId")}
                  required
                >
                  <option value="">Selecione...</option>
                  {cartoes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Tipo</label>
                <select
                  className="gf-form-select"
                  value={form.status}
                  onChange={setField("status")}
                >
                  <option value="receita">Receita</option>
                  <option value="despesa">Despesa</option>
                </select>
              </div>
            </div>

            <div className="form-lancamento-actions">
              <button type="submit" className="btn-cadastrar">
                <Check size={16} />
                {modoEdicao ? "Salvar alterações" : "Cadastrar"}
              </button>
              <button
                type="button"
                className="btn-cancelar"
                onClick={onFecharForm}
              >
                Cancelar
              </button>
            </div>
          </form>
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
            </tr>
          </thead>
          <tbody>
            {dadosPagina.length === 0 ? (
              <tr>
                <td
                  colSpan={(modoSelecao ? 6 : 5) + (cartaoAtivo === "todos" ? 1 : 0)}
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
                      {formatarMoeda(Number(item.valorConvertido), moedaGlobal)}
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
