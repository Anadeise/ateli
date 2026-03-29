import { excluirServico } from "../services/airtable";

export default function ServicoList({ servicos, atualizar, aoEditar }) {
  
  const handleExcluir = async (id) => {
    if (!window.confirm("Deseja excluir este serviço?")) return;
    try {
      await excluirServico(id);
      if (atualizar) atualizar();
    } catch (error) {
      alert("Erro ao excluir serviço.");
    }
  };

  if (!servicos || servicos.length === 0) {
    return <p style={{ textAlign: "center", color: "#666", padding: "20px" }}>Nenhum serviço cadastrado.</p>;
  }

  return (
    <div style={{ marginTop: "20px" }}>
      <h3 style={{ borderLeft: "4px solid #8b5cf6", paddingLeft: "10px" }}>Serviços do Ateliê</h3>
      <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: "8px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
        <thead>
          <tr style={{ backgroundColor: "#f8f9fa", textAlign: "left", borderBottom: "2px solid #eee" }}>
            <th style={{ padding: "12px" }}>Serviço</th>
            <th style={{ padding: "12px" }}>Preço</th>
            <th style={{ padding: "12px" }}>Tempo</th>
            <th style={{ padding: "12px" }}>Descrição</th>
            <th style={{ padding: "12px", textAlign: "center" }}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {servicos.map((s) => (
            <tr key={s.id} style={{ borderBottom: "1px solid #f1f1f1" }}>
              <td style={{ padding: "12px", fontWeight: "bold" }}>{s["Serviço"]}</td>
              <td style={{ padding: "12px", color: "#16a34a", fontWeight: "bold" }}>
                {Number(s["Preço"] || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </td>
              {/* Ajustado para ler a coluna correta da sua base */}
              <td style={{ padding: "12px" }}>{s["Tempo Estimado"] || "-"}</td>
              <td style={{ padding: "12px", fontSize: "14px", color: "#666" }}>{s["Descrição"]}</td>
              <td style={{ padding: "12px", textAlign: "center" }}>
                
                {/* BOTÃO EDITAR ✏️ */}
                <button 
                  onClick={() => aoEditar(s)} 
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: "18px", marginRight: "10px" }}
                  title="Editar Serviço"
                >
                  ✏️
                </button>

                {/* BOTÃO EXCLUIR 🗑️ */}
                <button 
                  onClick={() => handleExcluir(s.id)}
                  style={{ background: "none", border: "none", color: "#dc2626", cursor: "pointer", fontSize: "18px" }}
                  title="Excluir Serviço"
                >
                  🗑️
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
