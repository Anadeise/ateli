import React from "react";

const ReciboPDF = React.forwardRef(({ pedido }, ref) => {
  if (!pedido) return null;

  const codigoPedido = pedido.Pedido_ID || (pedido.id ? `#${pedido.id.slice(-5).toUpperCase()}` : "#00000");

  const toNum = (valor) => {
    const v = Array.isArray(valor) ? valor[0] : valor;
    if (v === undefined || v === null || v === "") return 0;
    const n = typeof v === "string" ? parseFloat(v.replace(",", ".")) : v;
    return Number.isNaN(n) ? 0 : n;
  };

  const itens = Array.isArray(pedido.itens) && pedido.itens.length > 0
    ? pedido.itens
    : [
        {
          nome: pedido.NomeProduto || pedido.NomeServico || pedido["NomeServiço"] || "Item",
          quantidade: toNum(pedido.Quantidade || 1),
          preco: toNum(pedido["Preço"] || 0),
          total: toNum(pedido["Valor total"]) || (toNum(pedido["Preço"]) * toNum(pedido.Quantidade || 1))
        }
      ];

  const totalPedido = itens.reduce((acc, item) => acc + toNum(item.total), 0);
  const settings = JSON.parse(localStorage.getItem("settings") || "{}");

  return (
    <div ref={ref} style={reciboStyle}>
      <div style={{ textAlign: "center", borderBottom: "2px solid #333", paddingBottom: "15px", marginBottom: "20px" }}>
        {settings.logoUrl && (
          <img
            src={settings.logoUrl}
            alt="Logo Ateliê"
            style={{ maxHeight: "100px", marginBottom: "10px", borderRadius: "5px" }}
          />
        )}

        <h2 style={{ margin: "5px 0", color: "#1e40af" }}>RECIBO DE PEDIDO</h2>

        <p style={{ fontSize: "1.4rem", margin: "5px 0" }}>
          <strong>{settings.nomeAtelie || "Seu Ateliê de Personalizados"}</strong>
        </p>

        <div style={{ fontSize: "0.9rem", color: "#475569", marginTop: "5px" }}>
          {settings.telefone && <span>WhatsApp: {settings.telefone} </span>}
          {settings.endereco && <span> | {settings.endereco}</span>}
          {settings.email && <p style={{ margin: "3px 0" }}>{settings.email}</p>}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px", background: "#f8fafc", padding: "10px", borderRadius: "8px" }}>
        <div>
          <p style={{ margin: "5px 0" }}><strong>Cliente:</strong> {pedido.NomeCliente || pedido.Cliente || "Não informado"}</p>
          <p style={{ margin: "5px 0" }}><strong>Pedido ID:</strong> {codigoPedido}</p>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ margin: "5px 0" }}><strong>Data:</strong> {new Date().toLocaleDateString("pt-BR")}</p>
          <p style={{ margin: "5px 0" }}><strong>Status:</strong> Pago / Pendente</p>
        </div>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "20px" }}>
        <thead>
          <tr style={{ background: "#1e40af", color: "white" }}>
            <th style={thStyle}>Produto / Serviço</th>
            <th style={{ ...thStyle, textAlign: "center" }}>Qtd</th>
            <th style={{ ...thStyle, textAlign: "right" }}>Preço Un.</th>
            <th style={{ ...thStyle, textAlign: "right" }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {itens.map((item, index) => (
            <tr key={item.id || index}>
              <td style={tdStyle}>{item.nome || "Item"}</td>
              <td style={{ ...tdStyle, textAlign: "center" }}>{toNum(item.quantidade || 1)}</td>
              <td style={{ ...tdStyle, textAlign: "right" }}>
                R$ {toNum(item.preco || 0).toFixed(2).replace(".", ",")}
              </td>
              <td style={{ ...tdStyle, textAlign: "right", fontWeight: "bold" }}>
                R$ {toNum(item.total || 0).toFixed(2).replace(".", ",")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: "20px", textAlign: "right", borderTop: "2px solid #e2e8f0", paddingTop: "10px" }}>
        <p style={{ fontSize: "1.3rem", color: "#1e40af" }}>
          <strong>TOTAL GERAL: R$ {totalPedido.toFixed(2).replace(".", ",")}</strong>
        </p>
      </div>

      <div style={{ marginTop: "60px", textAlign: "center" }}>
        <div style={{ borderTop: "1px solid #94a3b8", width: "250px", margin: "0 auto 10px auto" }} />
        <p style={{ fontSize: "0.8rem", color: "#64748b" }}>Assinatura do Responsável</p>

        <p style={{ marginTop: "40px", fontStyle: "italic", color: "#0369a1", fontWeight: "bold" }}>
          Obrigado pela confiança em nosso trabalho!
        </p>
      </div>
    </div>
  );
});

const reciboStyle = {
  padding: "40px",
  background: "white",
  width: "100%",
  maxWidth: "800px",
  margin: "0 auto",
  color: "#1e293b",
  fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  lineHeight: "1.5"
};

const thStyle = {
  padding: "12px",
  border: "1px solid #cbd5e1",
  textAlign: "left",
  fontSize: "14px",
  textTransform: "uppercase"
};

const tdStyle = {
  padding: "12px",
  border: "1px solid #cbd5e1",
  fontSize: "14px"
};

export default ReciboPDF;
