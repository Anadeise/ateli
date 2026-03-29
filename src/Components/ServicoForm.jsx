import { useState, useEffect } from "react";
import { criarServico, atualizarServico } from "../services/airtable";

export default function ServicoForm({ atualizar, servicoParaEditar, setEditando }) {
  const estadoInicial = { "Serviço": "", "Preço": 0, "Descrição": "", "Duração": "" };
  const [formData, setFormData] = useState(estadoInicial);

  useEffect(() => {
    if (servicoParaEditar) {
      setFormData({
        "Serviço": servicoParaEditar["Serviço"] || "",
        "Preço": servicoParaEditar["Preço"] || 0,
        "Descrição": servicoParaEditar["Descrição"] || "",
        // O segredo está no "|| ''" abaixo para evitar o erro de undefined
        "Duração": servicoParaEditar["Tempo Estimado"] || "" 
      });
    }
  }, [servicoParaEditar]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (servicoParaEditar) {
        await atualizarServico(servicoParaEditar.id, formData);
        alert("Serviço atualizado!");
        setEditando(null);
      } else {
        await criarServico(formData);
        alert("Serviço cadastrado!");
      }
      setFormData(estadoInicial);
      atualizar();
    } catch (error) {
      alert("Erro ao salvar serviço.");
    }
  };

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <h3 style={{ marginTop: 0 }}>{servicoParaEditar ? "📝 Editar Serviço" : "✨ Novo Serviço"}</h3>
      
      <div style={inputGroup}>
        <label style={labelStyle}>Nome do Serviço</label>
        <input 
          value={formData["Serviço"]} 
          onChange={(e) => setFormData({...formData, "Serviço": e.target.value})} 
          required 
          style={inputStyle} 
        />
      </div>

      <div style={inputGroup}>
        <label style={labelStyle}>Preço (R$)</label>
        <input 
          type="number" 
          step="0.01"
          value={formData["Preço"]} 
          onChange={(e) => setFormData({...formData, "Preço": e.target.value})} 
          style={inputStyle} 
        />
      </div>

      <div style={inputGroup}>
        <label style={labelStyle}>Tempo Estimado</label>
        <input 
          value={formData["Duração"]} 
          onChange={(e) => setFormData({...formData, "Duração": e.target.value})} 
          style={inputStyle} 
          placeholder="Ex: 15 min"
        />
      </div>

      <button type="submit" style={btnStyle}>
        {servicoParaEditar ? "Salvar Alterações" : "Cadastrar Serviço"}
      </button>

      {servicoParaEditar && (
        <button 
          type="button" 
          onClick={() => { setEditando(null); setFormData(estadoInicial); }} 
          style={cancelBtn}
        >
          Cancelar
        </button>
      )}
    </form>
  );
}

// Estilos para garantir que o erro de "undefined style" não volte
const formStyle = { padding: "20px", border: "1px solid #ddd", borderRadius: "12px", background: "#fff" };
const inputGroup = { display: "flex", flexDirection: "column", gap: "5px", marginBottom: "12px" };
const labelStyle = { fontSize: "13px", fontWeight: "bold" };
const inputStyle = { padding: "10px", borderRadius: "6px", border: "1px solid #ccc" };
const btnStyle = { width: "100%", padding: "12px", background: "#8b5cf6", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" };
const cancelBtn = { width: "100%", padding: "10px", marginTop: "8px", background: "#ef4444", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer" };
