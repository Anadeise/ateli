import { useState } from "react";

export default function CostForm({ onSave }) {
  const [name, setName] = useState("");
  const [value, setValue] = useState(0);

  const handleSave = () => {
    if (!name) return alert("Nome obrigatório");

    onSave({
      id: Date.now().toString(),
      name,
      value: Number(value)
    });

    setName("");
    setValue(0);
  };

  return (
    <div style={container}>
      <h2>Novo Custo</h2>
      <input placeholder="Nome" value={name} onChange={e => setName(e.target.value)} style={input}/>
      <input type="number" placeholder="Valor" value={value} onChange={e => setValue(e.target.value)} style={input}/>
      <button style={button} onClick={handleSave}>Salvar</button>
    </div>
  );
}

const container = { background: "#fff", padding: 20, borderRadius: 10, marginBottom: 20 };
const input = { display: "block", marginBottom: 10, padding: 8, width: "100%" };
const button = { padding: 10, background: "#f59e0b", color: "#fff", border: "none", borderRadius: 6 };