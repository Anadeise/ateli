import { excluirMaterial } from "../services/airtable";

export default function MaterialList({ materiais, atualizar, setEditando }) {
  
  const handleExcluir = async (id) => {
    if (!window.confirm("Deseja excluir este material?")) return;
    try {
      await excluirMaterial(id);
      atualizar();
    } catch (error) {
      alert("Erro ao excluir.");
    }
  };

  return (
    <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "20px" }}>
      <thead>
        <tr style={{ backgroundColor: "#f3f4f6", textAlign: "left" }}>
          <th style={{ padding: 12 }}>Material</th>
          <th style={{ padding: 12, textAlign: "right" }}>Preço Pago</th>
          <th style={{ padding: 12, textAlign: "center" }}>Ações</th>
        </tr>
      </thead>
      <tbody>
        {materiais.map((m) => (
          <tr key={m.id} style={{ borderBottom: "1px solid #eee" }}>
            <td style={{ padding: 12, fontWeight: "bold" }}>{m.Material}</td>
            <td style={{ padding: 12, textAlign: "right" }}>
              {Number(m["Preço Pago"] || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            </td>
            <td style={{ padding: 12, textAlign: "center" }}>
              <button onClick={() => setEditando(m)} style={{ background: "none", border: "none", cursor: "pointer", marginRight: "10px", fontSize: "18px" }}>✏️</button>
              <button onClick={() => handleExcluir(m.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "18px" }}>🗑️</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
