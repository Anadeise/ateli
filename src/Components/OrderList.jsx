import React, { useState } from "react";

export default function OrderList({ pedidos }) {
  const [pedidoSelecionado, setPedidoSelecionado] = useState(null);

  if (!pedidos || pedidos.length === 0) return <p style={{ padding: "20px" }}>Buscando pedidos...</p>;

  const settings = JSON.parse(localStorage.getItem("settings") || "{}");

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ marginTop: "20px" }}>
      <table style={tableStyle}>
        <thead>
          <tr style={{ backgroundColor: "#FDF2F8", textAlign: "left" }}>
            <th style={thStyle}>Cliente</th>
            <th style={thStyle}>Produto</th>
            <th style={thStyle}>Total</th>
            <th style={thStyle}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {pedidos.map((p) => (
            <tr key={p.id} style={{ borderBottom: "1px solid #F1F5F9" }}>
              <td style={tdStyle}><strong>{p["NomeCliente"] || "Cliente"}</strong></td>
              <td style={tdStyle}>{p["NomeProduto"] || "Produto"}</td>
              <td style={{ ...tdStyle, fontWeight: "bold", color: "#0369a1" }}>
                {Number(p["Preço"] || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </td>
              <td style={tdStyle}>
                <button onClick={() => setPedidoSelecionado(p)} style={btnReciboStyle}>
                  📄 Recibo
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* --- MODAL COM ROLAGEM PARA NÃO CORTAR BOTÕES --- */}
      {pedidoSelecionado && (
        <div style={modalOverlay} className="no-print">
          <div style={reciboContainer} className="printable-area">
            <header style={{ borderBottom: "2px solid #E0F2FE", paddingBottom: "15px", textAlign: "center" }}>
              {settings.logoUrl && (
                <img 
                  src={settings.logoUrl} 
                  alt="Logo" 
                  style={{ maxHeight: "80px", marginBottom: "10px", display: "block", marginLeft: "auto", marginRight: "auto" }} 
                />
              )}
              <h1 style={{ color: "#0369a1", margin: 0, fontSize: "22px" }}>{settings.nomeAtelie || "Meu Ateliê"}</h1>
              <p style={{ fontSize: "11px", color: "#64748b" }}>
                {settings.endereco} <br/> {settings.telefone}
              </p>
            </header>

            <section style={{ margin: "20px 0", fontSize: "13px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px", borderBottom: "1px solid #f1f5f9" }}>
                <span style={{ fontWeight: "bold", color: "#BE185D" }}>RECIBO</span>
                <span style={{ color: "#94a3b8" }}>#{pedidoSelecionado.id.slice(-5).toUpperCase()}</span>
              </div>
              <p><strong>Cliente:</strong> {pedidoSelecionado["NomeCliente"]}</p>
              <p><strong>Data:</strong> {new Date().toLocaleDateString('pt-BR')}</p>
              <p><strong>Pagamento:</strong> {pedidoSelecionado["Forma de Pagamento"]}</p>
            </section>

            <table style={{ width: "100%", borderCollapse: "collapse", margin: "15px 0" }}>
              <thead>
                <tr style={{ background: "#F0F9FF" }}>
                  <th style={{ textAlign: "left", padding: "8px", fontSize: "11px", color: "#0369a1" }}>ITEM</th>
                  <th style={{ textAlign: "right", padding: "8px", fontSize: "11px", color: "#0369a1" }}>TOTAL</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ padding: "10px", borderBottom: "1px solid #f1f5f9", fontSize: "13px" }}>
                    {pedidoSelecionado["NomeProduto"]} (x{pedidoSelecionado["Quantidade"]})
                  </td>
                  <td style={{ textAlign: "right", padding: "10px", borderBottom: "1px solid #f1f5f9", fontWeight: "bold", fontSize: "13px" }}>
                     {Number(pedidoSelecionado["Valor total"]).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </td>
                </tr>
              </tbody>
            </table>

            <div style={{ textAlign: "right" }}>
              <h2 style={{ color: "#0369a1", fontSize: "18px" }}>
                TOTAL: {Number(pedidoSelecionado["Valor total"]).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
              </h2>
            </div>

            <footer style={{ marginTop: "30px", textAlign: "center", borderTop: "1px dashed #BAE6FD", paddingTop: "15px" }}>
              <p style={{ fontStyle: "italic", fontSize: "11px", color: "#0369a1" }}>"Obrigado pela preferência!"</p>
            </footer>
          </div>

          {/* BOTÕES COM ESPAÇAMENTO NO FINAL */}
          <div style={{ paddingBottom: "40px", display: "flex", gap: "10px" }}>
            <button onClick={handlePrint} style={btnConfirmar}>🖨️ Imprimir / PDF</button>
            <button onClick={() => setPedidoSelecionado(null)} style={btnCancelar}>Fechar</button>
          </div>
        </div>
      )}

      <style>{`
        @media print {
          body * { visibility: hidden; }
          .printable-area, .printable-area * { visibility: visible; }
          .printable-area { position: absolute; left: 0; top: 0; width: 100%; border: none !important; }
        }
      `}</style>
    </div>
  );
}

// --- ESTILOS COM ROLAGEM ---
const tableStyle = { width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: "10px", overflow: "hidden" };
const thStyle = { padding: "12px", color: "#BE185D", fontSize: "12px" };
const tdStyle = { padding: "12px", fontSize: "14px" };
const btnReciboStyle = { background: "#E0F2FE", color: "#0369a1", border: "1px solid #BAE6FD", padding: "6px 12px", borderRadius: "8px", cursor: "pointer", fontSize: "12px", fontWeight: "bold" };

const modalOverlay = { 
  position: "fixed", top: 0, left: 0, width: "100%", height: "100%", 
  background: "rgba(15, 23, 42, 0.9)", display: "flex", flexDirection: "column", 
  alignItems: "center", justifyContent: "flex-start", zIndex: 2000, 
  padding: "40px 20px", overflowY: "auto" // <--- A MÁGICA ESTÁ AQUI
};

const reciboContainer = { 
  background: "white", padding: "30px", width: "100%", maxWidth: "500px", 
  borderRadius: "15px", marginBottom: "20px" 
};

const btnConfirmar = { padding: "12px 25px", background: "#DCFCE7", color: "#166534", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "bold" };
const btnCancelar = { padding: "12px 25px", background: "#fee2e2", color: "#991b1b", border: "none", borderRadius: "10px", cursor: "pointer" };
