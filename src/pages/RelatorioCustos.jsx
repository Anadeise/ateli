import { useState, useEffect } from "react";
import { listarProdutos, listarMateriais } from "../services/airtable";

export default function RelatorioCustos() {
  const [dados, setDados] = useState({ produtos: [], materiais: [] });

  useEffect(() => {
    async function carregar() {
      try {
        const [p, m] = await Promise.all([listarProdutos(), listarMateriais()]);
        setDados({ produtos: p, materiais: m });
      } catch (err) {
        console.error("Erro ao carregar dados:", err);
      }
    }
    carregar();
  }, []);

  const n = (valor) => {
    const v = Array.isArray(valor) ? valor[0] : valor;
    if (v === undefined || v === null || v === "") return 0;
    const num = typeof v === "string" ? parseFloat(v.replace(",", ".")) : v;
    return isNaN(num) ? 0 : num;
  };

  const calcularCustoMat = (json) => {
    if (!json || json === "[]") return 0;
    try {
      const comp = typeof json === "string" ? JSON.parse(json) : json;
      return comp.reduce((acc, item) => {
        const matEncontrado = dados.materiais.find((m) => m.id === item.id);
        if (!matEncontrado) return acc;

        const preco = n(matEncontrado["Preço Pago"]);
        const qtdUsada = n(item.qtd);

        return acc + preco * qtdUsada;
      }, 0);
    } catch {
      return 0;
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h2 style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        Lucratividade por Produto
      </h2>
      <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse", marginTop: "20px" }}>
        <thead>
          <tr style={{ background: "#f8fafc", borderBottom: "2px solid #e2e8f0" }}>
            <th style={{ padding: "12px" }}>Produto</th>
            <th style={{ padding: "12px" }}>Custo Total</th>
            <th style={{ padding: "12px" }}>Venda</th>
            <th style={{ padding: "12px" }}>Lucro estimado</th>
          </tr>
        </thead>
        <tbody>
          {dados.produtos.map((p) => {
            const precoVenda = n(p["Preço de venda"] || p.Preço);
            const cMat = calcularCustoMat(p.Composicao_Detalhada);
            const cTotal = n(p["Custo Unitário"]) || n(p["Custo Automático"]) || cMat;
            const lucro = precoVenda - cTotal;

            return (
              <tr key={p.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "12px", fontWeight: "500" }}>{p.Produto || "Sem nome"}</td>
                <td style={{ padding: "12px", color: "#64748b" }}>
                  {cTotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </td>
                <td style={{ padding: "12px", fontWeight: "bold" }}>
                  {precoVenda.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </td>
                <td style={{
                  padding: "12px",
                  fontWeight: "bold",
                  color: lucro >= 0 ? "#166534" : "#991b1b",
                  background: lucro >= 0 ? "#f0fdf4" : "#fef2f2"
                }}>
                  {lucro.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
