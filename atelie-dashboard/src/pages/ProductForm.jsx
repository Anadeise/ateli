import React, { useState } from "react";

export default function ProductForm({ onAdd }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");

  function handleSave() {
    if (!name) return;

    const newProduct = {
      id: Date.now(),
      name,
      price
    };

    onAdd(newProduct);

    setName("");
    setPrice("");
  }

  return (
    <div>
      <h2>Novo Produto</h2>

      <input
        placeholder="Nome do produto"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        type="number"
        placeholder="Preço"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
      />

      <button onClick={handleSave}>Salvar</button>
    </div>
  );
}