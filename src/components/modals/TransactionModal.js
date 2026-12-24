import { Check, Receipt, Sparkles, X } from "lucide-react";
import { CATEGORIAS_FIXAS } from "../../utils/formatters";

export default function TransactionModal({
  modalRef,
  modoEdicao,
  form,
  setField,
  cartoes,
  sugestaoCategoria,
  categoriaAutoAplicada,
  onAplicarSugestao,
  onChangeDescricao,
  onChangeCategoriaManual,
  onSetDataHoje,
  onSubmit,
  onClose,
  zIndex = 2000,
}) {
  return (
    <div
      className="modal-overlay"
      style={{ zIndex }}
      onClick={onClose}
    >
      <div
        ref={modalRef}
        className="modal-card gf-modal"
        style={{ width: 480 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3>
            <Receipt size={18} style={{ color: "var(--apple-blue)" }} />
            {modoEdicao ? "Editar Lançamento" : "Novo Lançamento"}
          </h3>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Fechar formulário"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="form-lancamento-grid">
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 6,
                }}
              >
                <label className="form-label" style={{ marginBottom: 0 }}>
                  Data
                </label>
                <button
                  type="button"
                  className="btn-hoje-pill"
                  onClick={onSetDataHoje}
                >
                  Hoje
                </button>
              </div>
              <input
                type="date"
                className="gf-input"
                value={form.data}
                onChange={setField("data")}
                required
              />
            </div>

            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 6,
                  marginBottom: 6,
                }}
              >
                <label className="form-label" style={{ marginBottom: 0 }}>
                  Categoria
                </label>
                {!modoEdicao &&
                  sugestaoCategoria &&
                  (categoriaAutoAplicada &&
                  form.categoria === sugestaoCategoria.categoria ? (
                    <span
                      className="auto-cat-pill"
                      style={{ cursor: "default" }}
                      title={
                        sugestaoCategoria.origem === "historico"
                          ? "Baseado no seu histórico"
                          : "Sugestão inteligente"
                      }
                    >
                      <Sparkles size={10} />
                      Auto
                    </span>
                  ) : (
                    form.categoria !== sugestaoCategoria.categoria && (
                      <button
                        type="button"
                        className="auto-cat-pill"
                        onClick={() => onAplicarSugestao?.(sugestaoCategoria)}
                        title="Clique para aplicar a categoria sugerida"
                      >
                        <Sparkles size={10} />
                        Sugerir: {sugestaoCategoria.categoria}
                      </button>
                    )
                  ))}
              </div>
              <select
                className="gf-select"
                value={form.categoria}
                onChange={(e) => onChangeCategoriaManual(e.target.value)}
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
                className="gf-input"
                placeholder="Ex: Conta de luz, Uber, Spotify..."
                value={form.descricao}
                onChange={(e) => onChangeDescricao(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="form-label">Valor</label>
              <input
                type="number"
                className="gf-input"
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
                className="gf-select"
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

            <div className="span-2">
              <label className="form-label">Tipo</label>
              <select
                className="gf-select"
                value={form.status}
                onChange={setField("status")}
              >
                <option value="receita">Receita</option>
                <option value="despesa">Despesa</option>
              </select>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="modal-btn-cancel" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="modal-btn-confirm">
              <Check size={16} />
              {modoEdicao ? "Salvar alterações" : "Cadastrar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
