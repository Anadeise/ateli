import React, { useEffect, useState } from "react";
import { listarPedidos, listarProdutos, listarClientes, atualizarPedido } from "../services/airtable";

export default function ProductionDashboard() {
  const [pedidosProducao, setPedidosProducao] = useState([]);
  const [metricas, setMetricas] = useState({ tempoTotal: 0, lucroTotal: 0 });
  const [carregando, setCarregando] = useState(true);

  // --- FUNÇÃO "ESCUDO": Limpa campos de Lookup, Array e Vírgula ---
  const toNum = (val) => {
    // Se for uma lista (Lookup), pega o primeiro item. Se for nulo, retorna 0.
    const v = Array.isArray(val) ? val[0] : val;
    if (v === undefined || v === null || v === "") return 0;
    // Se for texto com vírgula, troca por ponto para o JS entender
    const n = typeof v === 'string' ? parseFloat(v.replace(',', '.')) : v;
    return isNaN(n) ? 0 : n;
  };

  async function carregarDados() {
    setCarregando(true);
    try {
      const [peds, prods, clis] = await Promise.all([listarPedidos(), listarProdutos(), listarClientes()]);
      
      // Filtra apenas pedidos em andamento
      const pendentes = peds.filter(p => p.Situação === "Em andamento");

      let minutos = 0;
      let lucroAcumulado = 0;

      const pedidosDetalhados = pendentes.map(p => {
        // Encontra informações do produto e cliente nos arrays do Airtable
        const prodInfo = prods.find(pr => pr.id === (p.Produto?.[0] || ""));
        const cliInfo = clis.find(c => c.id === (p["Cliente 2"]?.[0] || ""));

        // Cálculos protegidos com toNum
        const tempoUnitario = toNum(prodInfo?.["Tempo Estimado"] || 30);
        const qtd = toNum(p.Quantidade || 1);
        const lucroDoPedido = toNum(p["Lucro estimado"]);

        minutos += (tempoUnitario * qtd);
        lucroAcumulado += lucroDoPedido;
        // O "Escudo" contra o NaN
const limpar = (valor) => {
  // 1. Se for uma lista [10], pega só o 10
  const v = Array.isArray(valor) ? valor[0] : valor;
  // 2. Se estiver vazio, vira 0
  if (!v) return 0;
  // 3. Se tiver vírgula "21,85", vira "21.85"
  const n = typeof v === 'string' ? parseFloat(v.replace(',', '.')) : v;
  // 4. Se ainda assim não for número, vira 0
  return isNaN(n) ? 0 : n;
};


        return {
          ...p,
          Produto_Nome: prodInfo?.Produto || "Produto não encontrado",
          Telefone: cliInfo?.Telefone || "",
          Cliente_Nome: cliInfo?.Cliente || p.Cliente || "Cliente",
          Quantidade_Tratada: qtd
        };
      });

      setPedidosProducao(pedidosDetalhados);
      setMetricas({ tempoTotal: minutos, lucroTotal: lucroAcumulado });
    } catch (e) { 
      console.error("Erro ao carregar Robô:", e); 
    } finally { 
      setCarregando(false); 
    }
  }

  useEffect(() => { carregarDados(); }, []);

  const avisarCliente = (p) => {
    const tel = String(p.Telefone || "").replace(/\D/g, "");
    if (!tel) return alert("Sem telefone cadastrado!");
    
    const numeroFinal = tel.length <= 11 ? "55" + tel : tel;
    const mensagem = encodeURIComponent(`Olá ${p.Cliente_Nome}! Seu pedido de ${p.Quantidade_Tratada}x ${p.Produto_Nome} está pronto! 🎉`);
    
    const link = `https://wa.me/${numeroFinal}?text=${mensagem}`;
    window.open(link, "_blank");
  };

  const finalizarPedido = async (id) => {
    if(window.confirm("Concluir pedido?")) {
      try {
        await atualizarPedido(id, { "Situação": "Concluído" });
        carregarDados();
      } catch (err) {
        alert("Erro ao atualizar status.");
      }
    }
  };

  if (carregando) return <p style={{textAlign: "center", padding: "50px"}}>Robozinho carregando... 🤖</p>;

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h2 style={{ color: "#be185d", margin: 0 }}>🤖 Robô de Produção</h2>
        <button onClick={carregarDados} style={btnAtualizar}>🔄 Atualizar</button>
      </div>

      <div style={painelMetas}>
        <div style={cardMeta}>
          <span style={label}>Trabalho Estimado</span>
          <strong style={valor}>{Math.floor(metricas.tempoTotal / 60)}h {metricas.tempoTotal % 60}min</strong>
        </div>
        <div style={cardMeta}>
          <span style={label}>Lucro Previsto</span>
          <strong style={{ ...valor, color: "#16a34a" }}>
            R$ {metricas.lucroTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </strong>
        </div>
      </div>

      <div style={listaTarefas}>
        {pedidosProducao.length === 0 ? <p style={{textAlign: 'center', color: '#64748b'}}>Tudo pronto! ☕</p> : 
          pedidosProducao.map(p => (
            <div key={p.id} style={itemPedido}>
              <div style={{ flex: 1 }}>
                <small style={{ color: "#be185d", fontWeight: "bold", fontSize: "11px" }}>
                  #{p.id ? p.id.slice(-5).toUpperCase() : "00000"}
                </small><br/>
                <strong style={{ fontSize: "16px" }}>{p.Quantidade_Tratada}x {p.Produto_Nome}</strong>
                <div style={{ color: "#64748b", fontSize: "12px" }}>👤 {p.Cliente_Nome}</div>
              </div>
              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => avisarCliente(p)} style={btnZap}>WhatsApp 📲</button>
                <button onClick={() => finalizarPedido(p.id)} style={btnCheck}>Concluir ✅</button>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}

// --- ESTILOS ---
const containerStyle = { padding: "20px", background: "#fff", borderRadius: "20px", border: "1px solid #fbcfe8", maxWidth: "800px", margin: "0 auto" };
const headerStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" };
const painelMetas = { display: "flex", gap: "15px", marginBottom: "20px" };
const cardMeta = { flex: 1, background: "#fff5f8", padding: "20px", borderRadius: "15px", border: "1px solid #fbcfe8", textAlign: "center" };
const label = { fontSize: "11px", color: "#be185d", fontWeight: "bold", textTransform: "uppercase", display: "block" };
const valor = { fontSize: "22px", fontWeight: "bold", marginTop: "5px" };
const listaTarefas = { background: "#f8fafc", padding: "10px", borderRadius: "15px" };
const itemPedido = { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "15px", background: "white", borderRadius: "10px", marginBottom: "10px", border: "1px solid #e2e8f0" };
const btnZap = { background: "#25D366", color: "white", border: "none", padding: "8px 12px", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "12px" };
const btnCheck = { background: "#3b82f6", color: "white", border: "none", padding: "8px 12px", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "12px" };
const btnAtualizar = { background: "none", border: "1px solid #be185d", color: "#be185d", padding: "6px 15px", borderRadius: "20px", cursor: "pointer", fontSize: "12px" };
