import { excluirCliente } from "../services/airtable";

// ADICIONADO: setEditando nas props abaixo
export default function ClienteList({ clientes, atualizar, setEditando }) {
  
  const handleExcluir = async (id) => {
    if (!window.confirm("Deseja excluir este cliente?")) return;
    try {
      await excluirCliente(id);
      atualizar();
    } catch (error) {
      alert("Erro ao excluir cliente.");
    }
  };

  if (!clientes || clientes.length === 0) {
    return <p style={{ textAlign: "center", color: "#666", padding: "20px" }}>Nenhum cliente cadastrado.</p>;
  }

  return (
    <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "20px" }}>
      <thead>
        <tr style={{ backgroundColor: "#f3f4f6", textAlign: "left" }}>
          <th style={{ padding: "12px" }}>Cliente</th>
          <th style={{ padding: "12px" }}>Telefone</th>
          <th style={{ padding: "12px" }}>Cidade/Estado</th>
          <th style={{ padding: "12px", textAlign: "center" }}>Ações</th>
        </tr>
      </thead>
      <tbody>
        {clientes.map((c) => (
          <tr key={c.id} style={{ borderBottom: "1px solid #eee" }}>
            <td style={{ padding: "12px", fontWeight: "bold" }}>{c.Cliente}</td>
            <td style={{ padding: "12px" }}>{c.Telefone || "-"}</td>
            <td style={{ padding: "12px" }}>{c.Cidade} / {c.Estado}</td>
            <td style={{ padding: "12px", textAlign: "center" }}>
              
              {/* BOTÃO EDITAR */}
              <button 
                onClick={() => setEditando(c)} 
                style={{ background: "none", border: "none", cursor: "pointer", marginRight: "10px", fontSize: "18px" }}
                title="Editar Cliente"
              >
                ✏️
              </button>

              {/* BOTÃO EXCLUIR */}
              <button 
                onClick={() => handleExcluir(c.id)}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: "18px" }}
                title="Excluir Cliente"
              >
                🗑️
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
