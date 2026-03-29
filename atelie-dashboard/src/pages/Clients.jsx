import { useState } from "react";

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const handleSave = () => {
    if (!name) return;
    setClientes([...clientes, { id: Date.now().toString(), name, phone }]);
    setName("");
    setPhone("");
  };

  return (
    <div>
      <h2>Clientes</h2>
      <input placeholder="Nome" value={name} onChange={e => setName(e.target.value)} />
      <input placeholder="Telefone" value={phone} onChange={e => setPhone(e.target.value)} />
      <button onClick={handleSave}>Salvar</button>

      {clientes.map(c => (
        <div key={c.id}>{c.name} - {c.phone}</div>
      ))}
    </div>
  );
}