import React from "react";

export default function Home({ setAbaAtiva }) {
  const settings = JSON.parse(localStorage.getItem("settings") || "{}");
  const nomeAtelie = settings.nomeAtelie || "seu Ateliê";

  // Lista de frases para inspirar seu dia
  const frases = [
    "Hoje é um ótimo dia para criar algo único! ✨",
    "Cada ponto conta uma história. Boa produção! 🧵",
    "Transforme fios e tecidos em sonhos hoje. 🌸",
    "Sua criatividade é o seu superpoder! 🚀",
    "Onde existe amor, existe arte. Mãos à obra! ❤️",
    "Que a sua inspiração seja tão infinita quanto o seu talento. 🎨",
    "Pequenos detalhes fazem grandes ateliês. 💎"
  ];

  // Escolhe uma frase aleatória
  const fraseDoDia = frases[Math.floor(Math.random() * frases.length)];

  return (
    <div style={{ textAlign: "center", padding: "60px 20px", background: "linear-gradient(180deg, #fff 0%, #fffaff 100%)", borderRadius: "20px" }}>
      <header style={{ marginBottom: "50px" }}>
        {/* LOGO NA HOME (Se houver) */}
        {settings.logoUrl && (
          <img src={settings.logoUrl} alt="Logo" style={{ maxHeight: "100px", marginBottom: "20px" }} />
        )}
        
        <h1 style={{ color: "#0369a1", fontSize: "2.8rem", margin: "0 0 10px 0", fontFamily: "serif" }}>
          🌸 Bem-vinda ao {nomeAtelie}
        </h1>
        
        <p style={{ color: "#BE185D", fontSize: "1.3rem", fontStyle: "italic", fontWeight: "500" }}>
          "{fraseDoDia}"
        </p>
      </header>

      <div style={{ display: "flex", justifyContent: "center", gap: "25px", flexWrap: "wrap" }}>
        <button onClick={() => setAbaAtiva("pedidos")} style={{ ...cardBotao, background: "#DBEAFE", color: "#1E3A8A", border: "2px solid #BFDBFE" }}>
          <span style={{ fontSize: "2.5rem" }}>🛒</span><br/>Novo Pedido
        </button>
        
        <button onClick={() => setAbaAtiva("clientes")} style={{ ...cardBotao, background: "#FCE7F3", color: "#831843", border: "2px solid #FBCFE8" }}>
          <span style={{ fontSize: "2.5rem" }}>👥</span><br/>Clientes
        </button>

        <button onClick={() => setAbaAtiva("materiais")} style={{ ...cardBotao, background: "#FEF9C3", color: "#713F12", border: "2px solid #FEF08A" }}>
          <span style={{ fontSize: "2.5rem" }}>🧵</span><br/>Estoque
        </button>

        <button onClick={() => setAbaAtiva("custos")} style={{ ...cardBotao, background: "#DCFCE7", color: "#064E3B", border: "2px solid #BBF7D0" }}>
          <span style={{ fontSize: "2.5rem" }}>💸</span><br/>Finanças
        </button>
      </div>

      <footer style={{ marginTop: "80px", color: "#94a3b8", fontSize: "0.85rem", letterSpacing: "1px" }}>
        SISTEMA EXCLUSIVO | FEITO COM AMOR PARA ARTESÃS ✨
      </footer>
    </div>
  );
}

const cardBotao = {
  width: "170px",
  height: "170px",
  borderRadius: "25px",
  cursor: "pointer",
  fontWeight: "bold",
  transition: "0.3s transform",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "10px",
  fontSize: "1rem",
  boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.05)"
};
