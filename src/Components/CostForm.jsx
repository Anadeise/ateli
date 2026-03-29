import React, { useState } from "react";
import { criarCusto } from "../services/airtable";

export default function CostForm({ atualizar }) {
  const [form, setForm] = useState({
    Nome: "",
    Preço: "",
    Descrição: "",
    Cálculo: "Por produto",
    Tipo: "Fixo",
    Ativo: true
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await criarCusto(form);
      alert("💸 Custo lançado com sucesso!");
      setForm({ Nome: "", Preço: "", Descrição: "", Cálculo: "Por produto", Tipo: "Fixo", Ativo: true });
      atualizar();
    } catch (error) {
      alert("Erro ao salvar: Verifique se os nomes das colunas no Airtable estão corretos.");
    }
  };

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <input style={inputStyle} placeholder="Nome do Custo" value={form.Nome} onChange={e => setForm({...form, Nome: e.target.value})} required />
      <input style={inputStyle} type="number" step="0.01" placeholder="Preço (R$)" value={form.Preço} onChange={e => setForm({...form, Preço: e.target.value})} required />
      <input style={inputStyle} placeholder="Descrição" value={form.Descrição} onChange={e => setForm({...form, Descrição: e.target.value})} />
      
      <select style={inputStyle} value={form.Cálculo} onChange={e => setForm({...form, Cálculo: e.target.value})}>
        <option value="Por produto">Por produto</option>
        <option value="Por hora">Por hora</option>
        <option value="Percentual">Percentual</option>
      </select>

      <select style={inputStyle} value={form.Tipo} onChange={e => setForm({...form, Tipo: e.target.value})}>
        <option value="Fixo">Fixo</option>
        <option value="Variável">Variável</option>
      </select>

      <label style={{ fontSize: "12px", color: "#9D174D", display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
        <input type="checkbox" checked={form.Ativo} onChange={e => setForm({...form, Ativo: e.target.checked})} /> Ativo?
      </label>

      <button type="submit" style={btnStyle}>➕ Lançar Custo</button>
    </form>
  );
}

const formStyle = { display: "flex", gap: "12px", flexWrap: "wrap", background: "#FDF2F8", padding: "20px", borderRadius: "15px", border: "1px solid #FBCFE8", alignItems: "center" };
const inputStyle = { padding: "10px", borderRadius: "8px", border: "1px solid #F9A8D4", flex: "1", minWidth: "160px", outline: "none" };
const btnStyle = { padding: "12px 20px", background: "#DBEAFE", color: "#1E40AF", border: "1px solid #BFDBFE", borderRadius: "10px", cursor: "pointer", fontWeight: "bold" };
