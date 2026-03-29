import { useState, useEffect } from "react";
import { listarMateriais, excluirMaterial } from "../services/airtable";
import MaterialForm from "./MaterialForm";

export default function Materiais() {
  const [materiais, setMateriais] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [editando, setEditando] = useState(null);

  const carregar = async () => {
    setCarregando(true);
    const dados = await listarMateriais();
    setMateriais(dados || []);
    setCarregando(false);
  };

  useEffect(() => { carregar(); }, []);

  const handleExcluir = async (id) => {
    if (window.confirm("Deseja excluir este material?")) {
      await excluirMaterial(id);
      carregar();
    }
  };

  if (carregando) return <p style={{ padding: "20px" }}>Carregando...</p>;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 2.5fr", gap: "25px", padding: "10px" }}>
      <div>
        <MaterialForm 
          atualizar={carregar} 
          materialParaEditar={editando} 
          setEditando={setEditando} 
        />
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px", alignItems: "center" }}>
          <h2 style={{ color: "#0369a1", margin: 0 }}>🧵 Inventário</h2>
          <button onClick={carregar} style={btnStyle}>🔄 Atualizar</button>
        </div>

        <table style={tabStyle}>
          <thead>
            <tr style={{ background: "#f8fafc", textAlign: "left" }}>
              <th style={thStyle}>Material</th>
              <th style={thStyle}>Unidade</th>
              <th style={thStyle}>Estoque</th>
              <th style={thStyle}>Preço Unit.</th>
              <th style={{ ...thStyle, textAlign: "center" }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {materiais.map(m => (
              <tr key={m.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                <td style={tdStyle}><strong>{m.Material}</strong></td>
                <td style={tdStyle}>{m.Unidade || "un"}</td>
                <td style={{ ...tdStyle, fontWeight: "bold", color: m.Quantidade <= 2 ? "#ef4444" : "#10b981" }}>
                  {Number(m.Quantidade || 0).toFixed(2)}
                </td>
                <td style={tdStyle}>
                  {Number(m["Preço Pago"] || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </td>
                <td style={tdStyle}>
                  <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                    <button onClick={() => setEditando(m)} style={btnEditStyle}>✏️</button>
                    <button onClick={() => handleExcluir(m.id)} style={btnDelStyle}>🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ESTILOS (DEFINIDOS FORA DA FUNÇÃO)
const tabStyle = { width: "100%", borderCollapse: "collapse", background: "white", borderRadius: "10px", overflow: "hidden", fontSize: "14px" };
const thStyle = { padding: "12px", borderBottom: "2px solid #e2e8f0", color: "#64748b" };
const tdStyle = { padding: "12px", color: "#334155" };
const btnStyle = { padding: "8px 15px", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "6px", cursor: "pointer" };
const btnEditStyle = { padding: "6px 12px", background: "#e0f2fe", color: "#0369a1", border: "none", borderRadius: "6px", cursor: "pointer" };
const btnDelStyle = { padding: "6px 12px", background: "#fee2e2", color: "#991b1b", border: "none", borderRadius: "6px", cursor: "pointer" };
