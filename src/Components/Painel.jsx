import React, { useState, useEffect } from "react";
import Home from "../pages/Home"; 
import Clientes from "../pages/Clientes"; 
import Produtos from "./Produtos";
import Servicos from "../pages/servicos"; 
import Orders from "./Orders";
import Cost from "./Cost";
import Materiais from "./Materiais"; 
import SettingsForm from "./SettingsForm"; 
import RelatorioCustos from "../pages/RelatorioCustos"; 
import OrderForm from "./OrderForm";
import Catalogo from "./Catalogo"; 

import { listarPedidos, listarCustos, listarMateriais } from "../services/airtable";

export default function Painel() {
  const [abaAtiva, setAbaAtiva] = useState("home");
  const [resumo, setResumo] = useState({ faturamento: 0, custos: 0, lucro: 0 });
  
  // ESTADOS PARA O MODAL E EDIÇÃO
  const [mostrarForm, setMostrarForm] = useState(false);
  const [pedidoParaEditar, setPedidoParaEditar] = useState(null);

  const toNum = (valor) => {
    const v = Array.isArray(valor) ? valor[0] : valor;
    if (v === undefined || v === null || v === "") return 0;
    const n = typeof v === "string" ? parseFloat(v.replace(",", ".")) : v;
    return isNaN(n) ? 0 : n;
  };

  const getReceitaPedido = (pedido) => {
    const receita = toNum(pedido["Receita do pedido"]);
    if (receita > 0) return receita;

    const valorTotal = toNum(pedido["Valor total"]);
    if (valorTotal > 0) return valorTotal;

    return toNum(pedido["Preço"]) * toNum(pedido.Quantidade || 1);
  };

  const getCustoPedido = (pedido, receita, lucro) => {
    const custo = toNum(pedido["total personalizado"]);
    if (custo > 0) return custo;
    return receita > 0 ? receita - lucro : 0;
  };

           async function carregarDashboard() {
    try {
      const [pedidos] = await Promise.all([listarPedidos()]);
      
      let totalFat = 0;
      let totalLuc = 0;
      let totalCus = 0;

      pedidos.forEach(p => {
        // 1. Pega o Faturamento (Receita)
        const receita = getReceitaPedido(p);
        
        // 2. Pega o Lucro Estimado
        const lucro = toNum(p["Lucro estimado"]);

        // 3. Lógica do Custo: 
        // Se o campo 'Custo total' estiver vazio (0), o código calcula a diferença (Receita - Lucro)
        // Isso garante que o card de Custo não fique zerado na tela.
        let custoDoPedido = getCustoPedido(p, receita, lucro);

        totalFat += receita;
        totalLuc += lucro;
        totalCus += custoDoPedido;
      });
      
      setResumo({ 
        faturamento: totalFat, 
        custos: totalCus, 
        lucro: totalLuc 
      });
    } catch (err) { 
      console.error("Erro ao carregar dashboard:", err); 
    }
  }





  useEffect(() => { carregarDashboard(); }, [abaAtiva]);

  // Função para abrir o modal (limpo para novo ou com dados para editar)
  const abrirModalPedido = (pedido = null) => {
    setPedidoParaEditar(pedido);
    setMostrarForm(true);
  };

  const renderizarConteudo = () => {
    switch (abaAtiva) {
      case "home": return <Home setAbaAtiva={setAbaAtiva} resumo={resumo} />;
      case "clientes": return <Clientes />;
      case "produtos": return <Produtos />;
      case "servicos": return <Servicos />;
      case "materiais": return <Materiais />;
      case "pedidos":  return (
        <Orders 
          abrirNovoPedido={() => abrirModalPedido(null)} 
          editarPedido={(p) => abrirModalPedido(p)} 
        />
      );
      case "custos":   return <Cost />;
      case "relatorios": return <RelatorioCustos />; 
      case "catalogo": return <Catalogo />;
      case "ajustes":  return <SettingsForm />;
      default: return <Home setAbaAtiva={setAbaAtiva} resumo={resumo} />;
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#f8fafc" }}>
      {/* SIDEBAR FIXA */}
      <aside style={{ width: "230px", background: "#E0F2FE", borderRight: "1px solid #BAE6FD", padding: "20px", position: "fixed", height: "100vh" }}>
        <h2 style={{ textAlign: "center", marginBottom: "30px", color: "#0369a1", fontSize: "20px" }}>
            {JSON.parse(localStorage.getItem("settings") || "{}").nomeAtelie || "Gestão Ateliê"}
        </h2>
        <nav style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <button onClick={() => setAbaAtiva("home")} style={abaAtiva === "home" ? btnAtivo : btnStyle}>🏠 Início</button>
          <button onClick={() => setAbaAtiva("clientes")} style={abaAtiva === "clientes" ? btnAtivo : btnStyle}>👥 Clientes</button>
          <button onClick={() => setAbaAtiva("produtos")} style={abaAtiva === "produtos" ? btnAtivo : btnStyle}>📦 Produtos</button>
          <button onClick={() => setAbaAtiva("servicos")} style={abaAtiva === "servicos" ? btnAtivo : btnStyle}>✂️ Serviços</button>
          <button onClick={() => setAbaAtiva("materiais")} style={abaAtiva === "materiais" ? btnAtivo : btnStyle}>🧵 Materiais</button>
          <button onClick={() => setAbaAtiva("pedidos")} style={abaAtiva === "pedidos" ? btnAtivo : btnStyle}>🛒 Pedidos</button>
          <button onClick={() => setAbaAtiva("custos")} style={abaAtiva === "custos" ? btnAtivo : btnStyle}>💸 Custos</button>
          <button onClick={() => setAbaAtiva("catalogo")} style={abaAtiva === "catalogo" ? btnAtivo : btnStyle}>📖 Catálogo</button>
          <button onClick={() => setAbaAtiva("relatorios")} style={abaAtiva === "relatorios" ? btnAtivo : btnStyle}>📊 Relatórios</button>
          <button onClick={() => setAbaAtiva("ajustes")} style={abaAtiva === "ajustes" ? btnAtivo : btnStyle}>⚙️ Ajustes</button>
        </nav>
      </aside>

      {/* CONTEÚDO PRINCIPAL */}
      <main style={{ flex: 1, padding: "30px", marginLeft: "230px" }}>

      {/* O BLOCO QUE ESTAVA AQUI FOI REMOVIDO PARA LIMPAR A TELA */}
        
          
        <div style={{ background: "white", padding: "25px", borderRadius: "15px", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}>
          {renderizarConteudo()}
        </div>

        {/* MODAL DE PEDIDO (NOVO OU EDIÇÃO) */}
        {mostrarForm && (
          <div style={modalOverlay}>
            <div style={modalContent}>
              <OrderForm 
                pedidoEdicao={pedidoParaEditar} 
                atualizar={() => { carregarDashboard(); setMostrarForm(false); }} 
                fechar={() => { setMostrarForm(false); setPedidoParaEditar(null); }} 
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ESTILOS (Mantidos como os seus originais)
const btnStyle = { padding: "12px", border: "none", borderRadius: "8px", background: "transparent", textAlign: "left", cursor: "pointer", color: "#475569", fontWeight: "500", transition: "0.2s" };
const btnAtivo = { ...btnStyle, background: "#0369a1", color: "white" };
const cardResumo = { flex: 1, padding: "20px", borderRadius: "12px", fontWeight: "bold", fontSize: "15px", boxShadow: "0 2px 4px rgba(0,0,0,0.05)" };
const modalOverlay = { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.6)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 };
const modalContent = { background: "white", borderRadius: "15px", maxWidth: "600px", width: "95%", position: "relative", overflow: "hidden" };
