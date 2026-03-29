import React, { useState, useEffect } from "react";
import { listarClientes } from "../services/airtable";

// CORREÇÃO: Buscando na mesma pasta (./) onde Clientes.jsx está
import ClienteForm from "./ClienteForm";
import ClienteList from "./ClienteList";

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [editando, setEditando] = useState(null);

  const carregarDados = async () => {
    const dados = await listarClientes();
    setClientes(dados);
  };

  useEffect(() => {
    carregarDados();
  }, []);

  return (
    <div style={{ padding: "10px" }}>
      <h2 style={{ color: "#0369a1", marginBottom: "20px" }}>👥 Gestão de Clientes</h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 2.5fr", gap: "25px" }}>
        <div>
          <ClienteForm 
            atualizar={carregarDados} 
            clienteParaEditar={editando} 
            setEditando={setEditando} 
          />
        </div>
        <div>
          <ClienteList 
            clientes={clientes} 
            atualizar={carregarDados} 
            setEditando={setEditando} 
          />
        </div>
      </div>
    </div>
  );
}
