export const MOEDAS_DISPONIVEIS = [
  { code: "BRL", label: "Real", symbol: "R$" },
  { code: "USD", label: "Dólar Americano", symbol: "US$" },
  { code: "EUR", label: "Euro", symbol: "€" },
  { code: "GBP", label: "Libra Esterlina", symbol: "£" },
  { code: "JPY", label: "Iene Japonês", symbol: "¥" },
  { code: "CHF", label: "Franco Suíço", symbol: "CHF" },
  { code: "CAD", label: "Dólar Canadense", symbol: "C$" },
  { code: "AUD", label: "Dólar Australiano", symbol: "A$" },
  { code: "CNY", label: "Yuan Chinês", symbol: "CN¥" },
  { code: "HKD", label: "Dólar de Hong Kong", symbol: "HK$" },
  { code: "SGD", label: "Dólar de Singapura", symbol: "S$" },
];

export const CATEGORIAS_FIXAS = [
  "Moradia",
  "Mercado",
  "Restaurante",
  "Transporte",
  "Saúde",
  "Assinaturas",
  "Compras",
  "Passeio",
  "Salário",
  "Adiantamento",
  "Transferencia",
  "Outros",
];

export const MESES_COMPLETOS = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export const MESES_CURTOS = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

export function normalizarMoeda(moeda) {
  if (moeda === "R$") return "BRL";
  if (moeda === "$") return "USD";
  if (moeda === "€") return "EUR";
  return moeda || "BRL";
}

export function formatarMoeda(valor, moeda = "BRL") {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: normalizarMoeda(moeda),
  }).format(Number(valor) || 0);
}

export function formatarMoedaCompacta(valor, moeda = "BRL") {
  const num = Number(valor) || 0;
  if (Math.abs(num) >= 1000) {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: normalizarMoeda(moeda),
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(num);
  }
  return formatarMoeda(num, moeda);
}

export function mascararValor(valorFormatado) {
  return String(valorFormatado).replace(/\d/g, "*");
}

export function formatarData(dataISO) {
  if (!dataISO) return "";
  const [ano, mes, dia] = dataISO.split("T")[0].split("-");
  return `${dia}/${mes}/${ano}`;
}

export function formatarDataCurta(dataISO) {
  if (!dataISO) return "";
  const [, mes, dia] = dataISO.split("T")[0].split("-");
  return `${dia}/${mes}`;
}

export function parseValorNumerico(valor) {
  if (typeof valor === "number") return valor;
  const str = String(valor || "");
  return (
    Number(
      str.includes(",") ? str.replace(/\./g, "").replace(",", ".") : str
    ) || 0
  );
}

export function getHojeLocalISO() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}
