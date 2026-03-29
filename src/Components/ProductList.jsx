import React from "react";
import { excluirProduto } from "../services/airtable";

export default function ProductList({ produtos, materiais, atualizar, setEditando }) {
  const formatarNumero = (valor) => {
    const v = Array.isArray(valor) ? valor[0] : valor;
    if (v === undefined || v === null || v === "") return 0;
    const num = typeof v === "string" ? parseFloat(v.replace(",", ".")) : v;
    return isNaN(num) ? 0 : num;
  };

  const getComposicao = (valor) => {
    try {
      const parsed = typeof valor === "string" ? JSON.parse(valor || "[]") : (valor || []);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const getCustoBase = (produto, composicao) => {
    const custoUnitario = formatarNumero(produto["Custo Unitário"]);
    if (custoUnitario > 0) return custoUnitario;

    const custoAutomatico = formatarNumero(produto["Custo Automático"]);
    if (custoAutomatico > 0) return custoAutomatico;

    return composicao.reduce((acc, item) => {
      const materialAtual = (materiais || []).find((m) => m.id === item.id);
      const precoUnitario = materialAtual
        ? formatarNumero(materialAtual["Preço Pago"])
        : formatarNumero(item.precoUnit || 0);

      return acc + (formatarNumero(item.qtd) * precoUnitario);
    }, 0);
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
      {produtos.map((p) => {
        const composicao = getComposicao(p.Composicao_Detalhada);
        const precoVenda = formatarNumero(p["Preço"] || 0);
        const custoBase = getCustoBase(p, composicao);
        const lucroLiquido = precoVenda - custoBase;

        return (
          <div key={p.id} style={cardEstilo}>
            <div style={{ flexGrow: 1 }}>
              <h4 style={{ margin: "0 0 10px 0", color: "#0369a1" }}>{p.Produto}</h4>

              <div style={infoEstilo}>
                <span>Venda:</span>
                <strong>R$ {precoVenda.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</strong>
              </div>

              <div style={infoEstilo}>
                <span>Custo:</span>
                <span style={{ color: "#64748b" }}>R$ {custoBase.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
              </div>

              <div style={containerLucro}>
                <span style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Lucro Líquido</span>
                <div style={{
                  color: lucroLiquido >= 0 ? "#10b981" : "#ef4444",
                  fontWeight: "bold",
                  fontSize: "20px"
                }}>
                  R$ {lucroLiquido.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </div>
              </div>

              <details style={{ marginTop: "15px" }}>
                <summary style={{ cursor: "pointer", fontSize: "12px", fontWeight: "bold", color: "#0369a1" }}>
                  Ver Composição
                </summary>
                <div style={{ padding: "8px", background: "#f8fafc", borderRadius: "8px", marginTop: "5px" }}>
                  {composicao.length > 0 ? composicao.map((item, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", marginBottom: "3px" }}>
                      <span>{item.nome}</span>
                      <span>{item.qtd} un</span>
                    </div>
                  )) : <div style={{ fontSize: "11px", fontStyle: "italic" }}>Vazio</div>}
                </div>
              </details>
            </div>

            <div style={containerBotoes}>
              <button onClick={() => setEditando(p)} style={{ ...btnBase, background: "#e0f2fe", color: "#0369a1", flex: 3 }}>
                Editar
              </button>
              <button
                onClick={async () => { if (window.confirm(`Excluir ${p.Produto}?`)) { await excluirProduto(p.id); atualizar(); } }}
                style={{ ...btnBase, background: "#fee2e2", color: "#991b1b", flex: 1 }}
              >
                Excluir
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const cardEstilo = { background: "white", padding: "20px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", height: "100%" };
const infoEstilo = { fontSize: "14px", marginBottom: "6px", display: "flex", justifyContent: "space-between" };
const containerLucro = { marginTop: "10px", paddingTop: "10px", borderTop: "1px dashed #e2e8f0" };
const containerBotoes = { display: "flex", gap: "10px", marginTop: "20px" };
const btnBase = { border: "none", borderRadius: "8px", padding: "10px", cursor: "pointer", fontWeight: "bold", fontSize: "13px" };
