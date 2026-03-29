import React, { useEffect, useRef, useState } from "react";
import { excluirPedido, listarMateriais, listarPedidos, listarServicos } from "../services/airtable";
import { useReactToPrint } from "react-to-print";
import ReciboPDF from "./ReciboPDF";

export default function Orders(props) {
  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [materiaisBaixos, setMateriaisBaixos] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [pedidoParaImprimir, setPedidoParaImprimir] = useState(null);
  const componenteRef = useRef(null);

  const toNum = (valor) => {
    const v = Array.isArray(valor) ? valor[0] : valor;
    if (v === undefined || v === null || v === "") return 0;
    const n = typeof v === "string" ? parseFloat(v.replace(",", ".")) : v;
    return Number.isNaN(n) ? 0 : n;
  };

  const getCodigoPedido = (pedido) => {
    return pedido.Pedido_ID || (pedido.id ? `#${pedido.id.slice(-5).toUpperCase()}` : "#00000");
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

  const getNomeItem = (pedido) => {
    if (pedido.NomeProduto) return pedido.NomeProduto;

    const servicoId = Array.isArray(pedido.Serviço) ? pedido.Serviço[0] : pedido.Serviço;
    if (servicoId) {
      const servico = servicos.find((item) => item.id === servicoId);
      if (servico?.Serviço) return servico.Serviço;
    }

    return "Item";
  };

  const handlePrint = useReactToPrint({
    contentRef: componenteRef
  });

  async function carregar() {
    setCarregando(true);
    try {
      const [peds, materiais, listaServicos] = await Promise.all([
        listarPedidos(),
        listarMateriais(),
        listarServicos()
      ]);

      setPedidos(peds || []);
      setServicos(listaServicos || []);

      const filtrados = (materiais || []).filter((mat) => {
        const qtd = Number(mat.Quantidade || 0);
        return qtd > 0 && qtd < 5;
      });
      setMateriaisBaixos(filtrados);
    } catch (error) {
      console.error("Erro ao carregar pedidos:", error);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  const montarPedidoImpressao = (pedidoSelecionado) => {
    const codigo = pedidoSelecionado.Pedido_ID;
    const registrosDoPedido = codigo
      ? pedidos.filter((item) => item.Pedido_ID === codigo)
      : [pedidoSelecionado];

    const itens = registrosDoPedido.map((item) => {
      const quantidade = toNum(item.Quantidade || 1);
      const preco = toNum(item["Preço"] || 0);
      return {
        id: item.id,
        nome: getNomeItem(item),
        quantidade,
        preco,
        total: preco * quantidade
      };
    });

    return {
      ...pedidoSelecionado,
      NomeServico: !pedidoSelecionado.NomeProduto ? getNomeItem(pedidoSelecionado) : "",
      itens,
      Valor_total_agrupado: itens.reduce((acc, item) => acc + item.total, 0)
    };
  };

  const dispararImpressao = (pedido) => {
    setPedidoParaImprimir(montarPedidoImpressao(pedido));
    setTimeout(() => handlePrint(), 300);
  };

  const montarLinkZap = (pedido, tipo) => {
    const nomeCli = pedido.NomeCliente || pedido.Cliente || "Cliente";
    const nomeItem = getNomeItem(pedido);
    const idPedido = getCodigoPedido(pedido);

    let telLimpo = String(pedido.Telefone || "").replace(/\D/g, "");
    if (!telLimpo) return null;
    if (telLimpo.length <= 11) telLimpo = `55${telLimpo}`;

    let texto = `Olá ${nomeCli}! Sobre o seu pedido ${idPedido} (${nomeItem}): `;
    if (tipo === "recebido") texto += "já recebi aqui e logo começo a produzir!";
    else if (tipo === "producao") texto += "já entrei na fase de produção!";
    else texto += "está prontinho para entrega!";

    return `https://wa.me/${telLimpo}?text=${encodeURIComponent(texto)}`;
  };

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      {materiaisBaixos.length > 0 && (
        <div style={{ background: "#fee2e2", padding: "10px", borderRadius: "8px", color: "#b91c1c", marginBottom: "15px" }}>
          Estoque baixo: {materiaisBaixos.map((m) => m.Material).join(", ")}
        </div>
      )}

      <div style={{ background: "white", padding: "20px", borderRadius: "12px", boxShadow: "0 2px 10px rgba(0,0,0,0.1)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
          <h2 style={{ color: "#1e40af", margin: 0 }}>Gestão de Pedidos</h2>
          <button onClick={() => props.abrirNovoPedido?.()} style={btnNovo}>+ Novo Pedido</button>
        </div>

        {carregando ? (
          <p>Carregando...</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "2px solid #f1f5f9" }}>
                <th style={{ padding: "12px" }}>Cliente / Item</th>
                <th style={{ padding: "12px" }}>Mensagens</th>
                <th style={{ padding: "12px" }}>Financeiro</th>
                <th style={{ padding: "12px" }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map((pedido) => {
                const receita = getReceitaPedido(pedido);
                const lucro = toNum(pedido["Lucro estimado"]);
                const custo = getCustoPedido(pedido, receita, lucro);

                return (
                  <tr key={pedido.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "12px" }}>
                      <small style={{ color: "#2563eb", fontWeight: "bold", display: "block", fontSize: "10px" }}>
                        {getCodigoPedido(pedido)}
                      </small>
                      <strong>{pedido.NomeCliente || pedido.Cliente || "Cliente"}</strong>
                      <br />
                      <small style={{ color: "#64748b" }}>
                        {getNomeItem(pedido)} ({pedido.Quantidade || 1}x)
                      </small>
                    </td>

                    <td style={{ padding: "12px" }}>
                      <div style={{ display: "flex", gap: "10px", fontSize: "20px" }}>
                        {montarLinkZap(pedido, "recebido") ? (
                          <>
                            <a href={montarLinkZap(pedido, "recebido")} target="_blank" rel="noreferrer" title="Recebido">📩</a>
                            <a href={montarLinkZap(pedido, "producao")} target="_blank" rel="noreferrer" title="Em produção">🎨</a>
                            <a href={montarLinkZap(pedido, "finalizado")} target="_blank" rel="noreferrer" title="Finalizado">✅</a>
                          </>
                        ) : (
                          "---"
                        )}
                      </div>
                    </td>

                    <td style={{ padding: "12px" }}>
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <strong style={{ color: "#1e40af" }}>
                          {receita.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                        </strong>
                        <small style={{ color: "#16a34a", fontSize: "11px", fontWeight: "bold" }}>
                          Lucro: R$ {lucro.toFixed(2).replace(".", ",")}
                        </small>
                        <small style={{ color: "#64748b", fontSize: "10px" }}>
                          Custo: R$ {custo.toFixed(2).replace(".", ",")}
                        </small>
                      </div>
                    </td>

                    <td style={{ padding: "12px" }}>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button onClick={() => props.editarPedido?.(pedido)} style={btnAcao}>✏️</button>
                        <button onClick={() => dispararImpressao(pedido)} style={btnAcao}>🖨️</button>
                        <button
                          onClick={() => window.confirm("Excluir?") && excluirPedido(pedido.id).then(carregar)}
                          style={{ ...btnAcao, color: "red" }}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ position: "absolute", top: "-9999px", left: "-9999px" }}>
        <ReciboPDF ref={componenteRef} pedido={pedidoParaImprimir} />
      </div>
    </div>
  );
}

const btnNovo = {
  background: "#2563eb",
  color: "white",
  padding: "10px 15px",
  borderRadius: "8px",
  border: "none",
  cursor: "pointer"
};

const btnAcao = {
  background: "none",
  border: "1px solid #e2e8f0",
  padding: "5px 8px",
  borderRadius: "6px",
  cursor: "pointer"
};
