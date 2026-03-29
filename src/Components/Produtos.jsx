import React, { useState, useEffect } from "react";
import { listarProdutos, listarMateriais } from "../services/airtable";
import ProductForm from "./ProductForm"; 
import ProductList from "./ProductList";

export default function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [materiais, setMateriais] = useState([]);
  const [editando, setEditando] = useState(null);
  // NOVO: Estado para controlar qual aba está visível
  const [abaAtiva, setAbaAtiva] = useState("lista"); 

  const carregarDados = async () => {
    const [dadosProdutos, dadosMateriais] = await Promise.all([listarProdutos(), listarMateriais()]);
    setProdutos(dadosProdutos);
    setMateriais(dadosMateriais);
  };

  useEffect(() => {
    carregarDados();
  }, []);

  // Função para mudar para a aba de edição quando clicar em "Editar" no Card
  const handleEditar = (produto) => {
    setEditando(produto);
    setAbaAtiva("cadastro");
  };

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h2 style={{ color: "#0369a1", margin: 0 }}>📦 Gestão de Produtos</h2>
        
        {/* BOTÕES DE NAVEGAÇÃO DAS ABAS */}
        <div style={{ display: "flex", gap: "10px", background: "#e2e8f0", padding: "5px", borderRadius: "10px" }}>
          <button 
            onClick={() => { setAbaAtiva("lista"); setEditando(null); }}
            style={abaAtiva === "lista" ? btnAtivo : btnInativo}
          >
            📋 Ver Produtos
          </button>
          <button 
            onClick={() => setAbaAtiva("cadastro")}
            style={abaAtiva === "cadastro" ? btnAtivo : btnInativo}
          >
            {editando ? "✏️ Editando Produto" : "➕ Novo Produto"}
          </button>
        </div>
      </div>

      <hr style={{ border: "0.5px solid #e2e8f0", marginBottom: "20px" }} />

      {/* RENDERIZAÇÃO CONDICIONAL: Mostra um OU outro */}
      {abaAtiva === "lista" ? (
        <div style={{ animation: "fadeIn 0.3s ease-in" }}>
          <ProductList 
            produtos={produtos} 
            materiais={materiais}
            atualizar={carregarDados} 
            setEditando={handleEditar} 
          />
        </div>
      ) : (
        <div style={{ maxWidth: "600px", margin: "0 auto", animation: "fadeIn 0.3s ease-in" }}>
          <ProductForm 
            atualizar={carregarDados} 
            produtoParaEditar={editando} 
            setEditando={(val) => {
               setEditando(val);
               if(!val) setAbaAtiva("lista"); // Volta para a lista após salvar/cancelar
            }} 
          />
        </div>
      )}
    </div>
  );
}

// ESTILOS PARA AS ABAS
const btnAtivo = { 
  padding: "8px 20px", 
  background: "#0369a1", 
  color: "white", 
  border: "none", 
  borderRadius: "8px", 
  cursor: "pointer", 
  fontWeight: "bold",
  transition: "0.2s"
};

const btnInativo = { 
  padding: "8px 20px", 
  background: "transparent", 
  color: "#64748b", 
  border: "none", 
  borderRadius: "8px", 
  cursor: "pointer",
  transition: "0.2s"
};
