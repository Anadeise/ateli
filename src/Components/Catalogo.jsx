import React, { useState, useEffect } from "react";
import { listarProdutos } from "../services/airtable";

export default function Catalogo() {
  const [produtos, setProdutos] = useState([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);

  // Busca as configurações de telefone e logo do localStorage (Aba Ajustes)
  const settings = JSON.parse(localStorage.getItem("settings") || "{}");
  
  // Garante que o telefone tenha apenas números e o código do país (55)
  const seuTelefone = settings.telefone ? settings.telefone.replace(/\D/g, "") : "";

  useEffect(() => {
    async function carregar() {
      try {
        const dados = await listarProdutos();
        setProdutos(dados);
      } catch (err) {
        console.error("Erro ao carregar catálogo:", err);
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  // Filtra produtos pela busca
  const produtosFiltrados = produtos.filter(p => 
    p.Produto && p.Produto.toLowerCase().includes(busca.toLowerCase())
  );

  // --- FUNÇÃO AJUSTADA E CORRIGIDA ---
    const enviarWhatsApp = (nomeProduto) => {
    if (!seuTelefone) {
      alert("⚠️ Ops! Cadastre seu telefone na aba 'Ajustes' para o botão do WhatsApp funcionar.");
      return;
    }

    const texto = `Olá! Vi no seu catálogo e gostaria de mais informações sobre: *${nomeProduto}* ✨`;
    const mensagemFormatada = encodeURIComponent(texto);

    // O SEGREDO ESTÁ AQUI: Tem que ter o $ antes da { e as crases ` envolvendo tudo
    const url = `https://wa.me/${5522998163445}?text=${mensagemFormatada}`;
    
    window.open(url, "_blank");
  };

  // -----------------------------------

  if (carregando) return <p style={{ textAlign: "center", padding: "50px" }}>Carregando vitrine... ✨</p>;

  return (
    <div style={container}>
      <div style={header}>
        <div>
          <h1 style={{ color: "#0369a1", margin: 0 }}>✨ Vitrine de Produtos</h1>
          <p style={{ color: "#64748b", margin: "5px 0 0", fontSize: "14px" }}>Confira nossas fofuras personalizadas</p>
        </div>
        <input 
          type="text" 
          placeholder="🔍 Buscar no catálogo..." 
          value={busca} 
          onChange={(e) => setBusca(e.target.value)} 
          style={buscaInput}
        />
      </div>

      {produtosFiltrados.length === 0 ? (
        <p style={{ textAlign: "center", color: "#94a3b8", marginTop: "50px" }}>Nenhum produto encontrado com esse nome. 😕</p>
      ) : (
        <div style={vitrine}>
          {produtosFiltrados.map((p) => (
            <div key={p.id} style={card}>
              <div style={fotoArea}>
                {p.Foto ? (
                  <img src={Array.isArray(p.Foto) ? p.Foto[0].url : p.Foto.url} alt={p.Produto} style={imgStyle} />
                ) : (
                  <div style={{ textAlign: "center", color: "#cbd5e1" }}>
                    <span style={{ fontSize: "40px" }}>📸</span><br/>
                    <small>Sem foto no momento</small>
                  </div>
                )}
              </div>
              
              <div style={info}>
                <h3 style={nomeProd}>{p.Produto}</h3>
                <p style={descProd}>{p.Descrição || "Personalizado com muito amor e carinho para você."}</p>
                
                <div style={footerCard}>
                  <div style={precoTag}>
                    <small style={{ fontSize: "12px", fontWeight: "normal" }}>R$</small> {Number(p.Preço || 0).toFixed(2)}
                  </div>
                  <button 
                    onClick={() => enviarWhatsApp(p.Produto)}
                    style={btnPedido}
                  >
                    Pedir 💬
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ESTILOS (Mantidos como os originais)
const container = { padding: "10px" };
const header = { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px", flexWrap: "wrap", gap: "15px" };
const buscaInput = { padding: "12px 20px", borderRadius: "25px", border: "1px solid #cbd5e1", width: "100%", maxWidth: "300px", outline: "none", fontSize: "14px", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.05)" };
const vitrine = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "20px" };
const card = { background: "white", borderRadius: "18px", overflow: "hidden", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9", display: "flex", flexDirection: "column" };
const fotoArea = { width: "100%", height: "220px", background: "#f8fafc", display: "flex", justifyContent: "center", alignItems: "center", overflow: "hidden", borderBottom: "1px solid #f1f5f9" };
const imgStyle = { width: "100%", height: "100%", objectFit: "cover" };
const info = { padding: "15px", display: "flex", flexDirection: "column", flex: 1 };
const nomeProd = { margin: "0 0 8px 0", fontSize: "17px", color: "#1e293b", fontWeight: "bold" };
const descProd = { fontSize: "12px", color: "#64748b", marginBottom: "15px", lineHeight: "1.5", flex: 1 };
const footerCard = { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto" };
const precoTag = { fontSize: "18px", fontWeight: "bold", color: "#0369a1" };
const btnPedido = { padding: "8px 15px", background: "#25d366", color: "white", border: "none", borderRadius: "10px", fontWeight: "bold", cursor: "pointer", fontSize: "13px", transition: "0.2s" };
