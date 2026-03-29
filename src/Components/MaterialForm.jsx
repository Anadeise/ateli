import { useState, useEffect } from "react";
import { criarMaterial, atualizarMaterial } from "../services/airtable";

export default function MaterialForm({ atualizar, materialParaEditar, setEditando }) {
  const estadoInicial = { "Material": "", "Quantidade": 0, "Preço Pago": 0, "Unidade": "Unid." };
  const [formData, setFormData] = useState(estadoInicial);

  useEffect(() => {
    if (materialParaEditar) {
      setFormData({
        Material: materialParaEditar.Material || "",
        Quantidade: materialParaEditar.Quantidade || 0,
        "Preço Pago": materialParaEditar["Preço Pago"] || 0,
        Unidade: materialParaEditar.Unidade || "Unid."
      });
    } else {
      setFormData(estadoInicial);
    }
  }, [materialParaEditar]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (materialParaEditar) {
        await atualizarMaterial(materialParaEditar.id, formData);
        alert("Material Atualizado!");
      } else {
        await criarMaterial(formData);
        alert("Material Cadastrado!");
      }
      setFormData(estadoInicial);
      if (setEditando) setEditando(null);
      atualizar();
    } catch (error) { alert("Erro ao salvar."); }
  };

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <h3 style={{ color: "#0369a1", marginTop: 0 }}>{materialParaEditar ? "✏️ Editar Material" : "🧵 Novo Material"}</h3>
      <label style={labelStyle}>Nome do Material</label>
      <input value={formData.Material} onChange={e => setFormData({...formData, Material: e.target.value})} style={inputStyle} required />
      
      <div style={{ display: "flex", gap: "10px" }}>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Qtd em Estoque</label>
          <input type="number" value={formData.Quantidade} onChange={e => setFormData({...formData, Quantidade: Number(e.target.value)})} style={inputStyle} />
        </div>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Unidade</label>
          <select value={formData.Unidade} onChange={e => setFormData({...formData, Unidade: e.target.value})} style={inputStyle}>
            <option value="Unid.">Unid.</option>
            <option value="Metros">Metros</option>
            <option value="Gramas">Gramas</option>
          </select>
        </div>
      </div>

      <label style={labelStyle}>Preço Pago (Unitário)</label>
      <input type="number" step="0.01" value={formData["Preço Pago"]} onChange={e => setFormData({...formData, "Preço Pago": Number(e.target.value)})} style={inputStyle} />
      
      <div style={{ display: "flex", gap: "10px" }}>
        <button type="submit" style={btnStyle}>{materialParaEditar ? "Atualizar" : "Salvar"}</button>
        {materialParaEditar && (
          <button type="button" onClick={() => setEditando(null)} style={{ ...btnStyle, background: "#94a3b8" }}>Cancelar</button>
        )}
      </div>
    </form>
  );
}

const formStyle = { padding: "20px", border: "1px solid #e2e8f0", borderRadius: "12px", background: "white", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" };
const labelStyle = { fontSize: "12px", fontWeight: "bold", color: "#64748b", display: "block", marginBottom: "4px" };
const inputStyle = { width: "100%", padding: "10px", marginBottom: "12px", borderRadius: "6px", border: "1px solid #cbd5e1", boxSizing: "border-box" };
const btnStyle = { flex: 1, padding: "12px", background: "#2563eb", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" };
