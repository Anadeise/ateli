import { useState } from "react";

export default function OrderForm({ onSave, products, clients, costs, settings }) {
  const [clientId, setClientId] = useState("");
  const [items, setItems] = useState([]);
  const [orderNumber, setOrderNumber] = useState(Date.now().toString());

  const handleAddItem = () => setItems([...items, { product_id: "", product_name: "", quantity: 1, unit_price: 0 }]);

  const handleChangeItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    if(field === "product_id") {
      const prod = products.find(p => p.id === value);
      if(prod) { newItems[index].product_name = prod.name; newItems[index].unit_price = prod.final_price || 0; }
    }
    setItems(newItems);
  };

  const handleSave = () => {
    const client = clients.find(c => c.id === clientId);
    let totalCost = items.reduce((sum, i) => sum + i.unit_price * i.quantity, 0);
    const totalPrice = totalCost * 1.3; // margem padrão 30%
    const totalProfit = totalPrice - totalCost;

    onSave({
      order_number: orderNumber,
      client_id: clientId,
      client_name: client?.name || "",
      client_phone: client?.phone || "",
      items,
      total_cost: totalCost,
      total_price: totalPrice,
      total_profit: totalProfit
    });

    setOrderNumber(Date.now().toString());
    setItems([]);
    setClientId("");
  };

  return (
    <div style={formContainer}>
      <h2>Novo Pedido</h2>
      <select value={clientId} onChange={e => setClientId(e.target.value)} style={input}>
        <option value="">Selecione o cliente</option>
        {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>

      {items.map((item, i) => (
        <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10 }}>
          <select value={item.product_id} onChange={e => handleChangeItem(i, "product_id", e.target.value)} style={input}>
            <option value="">Produto</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input type="number" value={item.quantity} onChange={e => handleChangeItem(i, "quantity", Number(e.target.value))} style={input} />
          <input type="number" value={item.unit_price} onChange={e => handleChangeItem(i, "unit_price", Number(e.target.value))} style={input} />
        </div>
      ))}
      <button style={botao} onClick={handleAddItem}>Adicionar Item</button>
      <button style={botaoSalvar} onClick={handleSave}>Salvar Pedido</button>
    </div>
  );
}

// ====== ESTILOS ======
const formContainer = { background: "#fff", padding: 20, borderRadius: 10, boxShadow: "0 4px 12px rgba(0,0,0,0.1)", marginBottom: 20 };
const input = { padding: 8, borderRadius: 6, border: "1px solid #ddd", flex: 1 };
const botao = { padding: "8px 16px", background: "#4f46e5", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", marginRight: 10 };
const botaoSalvar = { ...botao, background: "#16a34a" };