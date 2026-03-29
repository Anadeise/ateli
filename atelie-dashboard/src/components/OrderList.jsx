import { PDFDownloadLink, Document, Page, Text, Image, StyleSheet } from "@react-pdf/renderer";

export default function OrderList({ orders, onEdit, onDelete, settings }) {
  const ComprovantePDF = ({ order }) => (
    <Document>
      <Page style={pdfStyles.page}>
        {settings.logo_url && <Image src={settings.logo_url} style={pdfStyles.logo} />}
        <Text style={pdfStyles.title}>{settings.atelier_name}</Text>
        {settings.phone && <Text>📞 {settings.phone}</Text>}
        {settings.email && <Text>✉️ {settings.email}</Text>}
        {settings.instagram && <Text>📸 {settings.instagram}</Text>}
        <Text style={pdfStyles.heading}>Pedido #{order.order_number}</Text>
        <Text>Cliente: {order.client_name} - {order.client_phone}</Text>
        <Text style={pdfStyles.subheading}>Itens:</Text>
        {order.items.map(i => <Text key={i.product_id}>{i.product_name} - Qtde: {i.quantity} - Unitário: R$ {i.unit_price.toFixed(2)}</Text>)}
        <Text>Custo total: R$ {order.total_cost.toFixed(2)}</Text>
        <Text>Preço de venda: R$ {order.total_price.toFixed(2)}</Text>
        <Text>Lucro estimado: R$ {order.total_profit.toFixed(2)}</Text>
        {settings.message && <Text style={pdfStyles.message}>{settings.message}</Text>}
      </Page>
    </Document>
  );

  return (
    <div style={listContainer}>
      <h2>Pedidos Salvos</h2>
      {orders.map(order => (
        <div key={order.order_number} style={orderCard}>
          <p><strong>Pedido #{order.order_number}</strong> - Cliente: {order.client_name}</p>
          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <button style={editBtn} onClick={() => onEdit(order)}>✏️ Editar</button>
            <button style={deleteBtn} onClick={() => onDelete(order.order_number)}>🗑️ Excluir</button>
            <PDFDownloadLink document={<ComprovantePDF order={order} />} fileName={`Pedido_${order.order_number}.pdf`}>
              {({ loading }) => <button style={pdfBtn}>{loading ? "Gerando..." : "📄 PDF"}</button>}
            </PDFDownloadLink>
          </div>
        </div>
      ))}
    </div>
  );
}

// ====== ESTILOS ======
const listContainer = { display: "flex", flexDirection: "column", gap: 20 };
const orderCard = { background: "#fff", padding: 20, borderRadius: 10, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" };
const editBtn = { padding: "6px 12px", borderRadius: 6, border: "none", background: "#f59e0b", color: "#fff", cursor: "pointer" };
const deleteBtn = { padding: "6px 12px", borderRadius: 6, border: "none", background: "#dc2626", color: "#fff", cursor: "pointer" };
const pdfBtn = { padding: "6px 12px", borderRadius: 6, border: "none", background: "#4f46e5", color: "#fff", cursor: "pointer" };

// ====== PDF ESTILOS ======
const pdfStyles = StyleSheet.create({
  page: { padding: 30, fontSize: 12 },
  logo: { width: 100, height: 50, marginBottom: 10 },
  title: { fontSize: 18, fontWeight: "bold", marginBottom: 5 },
  heading: { fontSize: 14, marginTop: 10, fontWeight: "bold" },
  subheading: { fontSize: 12, marginTop: 5, fontWeight: "bold" },
  message: { marginTop: 10, fontStyle: "italic" },
});