import React from "react";

export default function CostList({ custos }) {
  if (!custos || custos.length === 0) return <p style={{ padding: "20px", color: "#64748b" }}>Nenhum custo encontrado.</p>;

  return (
    <div style={{ marginTop: "20px", overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", background: "white", borderRadius: "15px", overflow: "hidden" }}>
        <thead>
          <tr style={{ backgroundColor: "#FDF2F8", textAlign: "left" }}>
            <th style={thStyle}>Nome</th>
            <th style={thStyle}>Tipo</th>
            <th style={thStyle}>Cálculo</th>
            <th style={thStyle}>Ativo</th>
            <th style={{ ...thStyle, textAlign: "right" }}>Preço</th>
          </tr>
        </thead>
        <tbody>
          {custos.map((c) => (
            <tr key={c.id} style={{ borderBottom: "1px solid #F1F5F9" }}>
              <td style={tdStyle}>
                <strong>{c.Nome}</strong> <br/>
                <small style={{ color: "#94a3b8" }}>{c.Descrição}</small>
              </td>
              <td style={tdStyle}>
                <span style={badgeStyle(c.Tipo === "Fixo" ? "#DCFCE7" : "#FEF9C3", c.Tipo === "Fixo" ? "#166534" : "#854D0E")}>
                  {c.Tipo}
                </span>
              </td>
              <td style={tdStyle}>{c.Cálculo}</td>
              <td style={tdStyle}>{c.Ativo ? "✅ Sim" : "❌ Não"}</td>
              <td style={{ ...tdStyle, textAlign: "right", fontWeight: "bold", color: "#BE185D" }}>
                {Number(c.Preço || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const thStyle = { padding: "15px", color: "#9D174D", fontSize: "12px", textTransform: "uppercase" };
const tdStyle = { padding: "15px", fontSize: "14px" };
const badgeStyle = (bg, text) => ({ padding: "4px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "bold", backgroundColor: bg, color: text });
