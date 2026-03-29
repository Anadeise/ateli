import React, { useEffect, useState } from "react";
import { atualizarPedido, criarPedido, listarClientes, listarProdutos, listarServicos } from "../services/airtable";

export default function OrderForm({ pedidoEdicao, atualizar, fechar }) {
  const [clientes, setClientes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [clienteId, setClienteId] = useState("");
  const [pagamento, setPagamento] = useState("Pix");
  const [carregando, setCarregando] = useState(false);
  const [carrinho, setCarrinho] = useState([]);
  const [itemAtual, setItemAtual] = useState({ tipo: "produto", itemId: "", quantidade: 1, preco: 0 });

  useEffect(() => {
    async function carregarDados() {
      const [listaClientes, listaProdutos, listaServicos] = await Promise.all([
        listarClientes(),
        listarProdutos(),
        listarServicos()
      ]);

      setClientes(listaClientes || []);
      setProdutos(listaProdutos || []);
      setServicos(listaServicos || []);

      if (pedidoEdicao) {
        const idCli = Array.isArray(pedidoEdicao["Cliente 2"]) ? pedidoEdicao["Cliente 2"][0] : pedidoEdicao["Cliente 2"];
        const idProd = Array.isArray(pedidoEdicao.Produto) ? pedidoEdicao.Produto[0] : pedidoEdicao.Produto;
        const idServ = Array.isArray(pedidoEdicao["Serviço"]) ? pedidoEdicao["Serviço"][0] : pedidoEdicao["Serviço"];
        const ehServico = Boolean(idServ);

        setClienteId(idCli || "");
        setPagamento(pedidoEdicao["Forma de Pagamento"] || "Pix");
        setCarrinho([
          {
            id: pedidoEdicao.id,
            tipo: ehServico ? "servico" : "produto",
            itemId: ehServico ? idServ : idProd,
            produtoId: idProd || "",
            servicoId: idServ || "",
            nome: pedidoEdicao.NomeProduto || pedidoEdicao.NomeServico || pedidoEdicao["Serviço"] || "Item",
            quantidade: Number(pedidoEdicao.Quantidade || 1),
            preco: Number(pedidoEdicao["Preço"] || 0),
            total: Number(pedidoEdicao.Quantidade || 1) * Number(pedidoEdicao["Preço"] || 0)
          }
        ]);
      }
    }

    carregarDados();
  }, [pedidoEdicao]);

  const adicionarAoCarrinho = () => {
    if (!itemAtual.itemId) {
      alert("Selecione um item primeiro.");
      return;
    }

    const lista = itemAtual.tipo === "servico" ? servicos : produtos;
    const campoNome = itemAtual.tipo === "servico" ? "Serviço" : "Produto";
    const itemBase = lista.find((x) => x.id === itemAtual.itemId);

    setCarrinho([
      ...carrinho,
      {
        tipo: itemAtual.tipo,
        itemId: itemAtual.itemId,
        produtoId: itemAtual.tipo === "produto" ? itemAtual.itemId : "",
        servicoId: itemAtual.tipo === "servico" ? itemAtual.itemId : "",
        nome: itemBase ? itemBase[campoNome] : "Item",
        quantidade: itemAtual.quantidade,
        preco: itemAtual.preco,
        total: itemAtual.quantidade * itemAtual.preco
      }
    ]);

    setItemAtual({ tipo: itemAtual.tipo, itemId: "", quantidade: 1, preco: 0 });
  };

  const removerDoCarrinho = (index) => {
    setCarrinho(carrinho.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!clienteId || carrinho.length === 0) {
      alert("Escolha o cliente e pelo menos um item.");
      return;
    }

    setCarregando(true);
    try {
      const codigoPedido = pedidoEdicao?.Codigo_Pedido || `PED-${Date.now()}`;

      for (const item of carrinho) {
        const payload = {
          clienteId,
          produtoId: item.tipo === "produto" ? item.produtoId : "",
          servicoId: item.tipo === "servico" ? item.servicoId : "",
          quantidade: item.quantidade,
          preco: item.preco,
          pagamento,
          situacao: pedidoEdicao?.["Situação"] || "Em andamento",
          Codigo_Pedido: codigoPedido
        };

        if (item.id && String(item.id).startsWith("rec")) {
          await atualizarPedido(item.id, payload);
        } else {
          await criarPedido(payload);
        }
      }

      alert("Pedido salvo com sucesso!");
      atualizar();
      fechar();
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar pedido.");
    } finally {
      setCarregando(false);
    }
  };

  const totalPedido = carrinho.reduce((acc, item) => acc + item.total, 0);
  const opcoesAtuais = itemAtual.tipo === "servico" ? servicos : produtos;
  const campoNomeAtual = itemAtual.tipo === "servico" ? "Serviço" : "Produto";

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <h2 style={{ color: "#1e40af", margin: "0 0 20px 0" }}>
        {pedidoEdicao ? "Editar Pedido" : "Novo Pedido"}
      </h2>

      <div style={{ display: "flex", gap: "15px", marginBottom: "20px" }}>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Cliente</label>
          <select style={inputStyle} value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
            <option value="">Selecione...</option>
            {clientes.map((cliente) => (
              <option key={cliente.id} value={cliente.id}>
                {cliente.Cliente}
              </option>
            ))}
          </select>
        </div>

        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Pagamento</label>
          <select style={inputStyle} value={pagamento} onChange={(e) => setPagamento(e.target.value)}>
            <option value="Pix">Pix</option>
            <option value="Dinheiro">Dinheiro</option>
            <option value="50% Entrada / 50% na entrega">50% Entrada / 50% na entrega</option>
          </select>
        </div>
      </div>

      <div style={secaoAdd}>
        <label style={labelStyle}>Adicionar Item</label>
        <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
          <select
            style={{ ...inputStyle, width: "140px" }}
            value={itemAtual.tipo}
            onChange={(e) => setItemAtual({ tipo: e.target.value, itemId: "", quantidade: 1, preco: 0 })}
          >
            <option value="produto">Produto</option>
            <option value="servico">Serviço</option>
          </select>

          <select
            style={{ ...inputStyle, flex: 2 }}
            value={itemAtual.itemId}
            onChange={(e) => {
              const itemBase = opcoesAtuais.find((x) => x.id === e.target.value);
              setItemAtual({
                ...itemAtual,
                itemId: e.target.value,
                preco: Number(itemBase?.["Preço"] || 0)
              });
            }}
          >
            <option value="">{itemAtual.tipo === "servico" ? "Serviço..." : "Produto..."}</option>
            {opcoesAtuais.map((item) => (
              <option key={item.id} value={item.id}>
                {item[campoNomeAtual]}
              </option>
            ))}
          </select>

          <input
            type="number"
            style={{ ...inputStyle, width: "70px" }}
            value={itemAtual.quantidade}
            onChange={(e) => setItemAtual({ ...itemAtual, quantidade: Number(e.target.value) })}
          />

          <button type="button" onClick={adicionarAoCarrinho} style={btnPlus}>+</button>
        </div>
      </div>

      <div style={carrinhoBox}>
        <label style={{ ...labelStyle, borderBottom: "1px solid #eee", paddingBottom: "5px" }}>Carrinho</label>
        {carrinho.map((item, index) => (
          <div key={index} style={itemLinha}>
            <span>
              {item.quantidade}x {item.nome} <small style={{ color: "#64748b" }}>({item.tipo})</small>
            </span>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <span>R$ {item.total.toFixed(2).replace(".", ",")}</span>
              <button type="button" onClick={() => removerDoCarrinho(index)} style={btnDel}>X</button>
            </div>
          </div>
        ))}
        <div style={totalStyle}>Total: R$ {totalPedido.toFixed(2).replace(".", ",")}</div>
      </div>

      <div style={footer}>
        <button type="button" onClick={fechar} style={btnC}>Cancelar</button>
        <button type="submit" disabled={carregando} style={btnS}>
          {carregando ? "Salvando..." : "Confirmar Pedido"}
        </button>
      </div>
    </form>
  );
}

const formStyle = { padding: "25px", maxWidth: "550px", backgroundColor: "white" };
const labelStyle = { fontSize: "12px", fontWeight: "bold", color: "#64748b", display: "block", marginBottom: "5px" };
const inputStyle = { width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", outline: "none" };
const secaoAdd = { background: "#f8fafc", padding: "15px", borderRadius: "10px", border: "1px solid #e2e8f0", marginBottom: "20px" };
const btnPlus = { background: "#10b981", color: "white", border: "none", borderRadius: "8px", padding: "0 15px", cursor: "pointer", fontSize: "20px" };
const carrinhoBox = { border: "1px solid #e2e8f0", borderRadius: "10px", padding: "15px" };
const itemLinha = { display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f1f5f9", fontSize: "14px" };
const totalStyle = { textAlign: "right", marginTop: "15px", fontWeight: "bold", fontSize: "18px", color: "#1e40af" };
const footer = { display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "25px" };
const btnS = { background: "#2563eb", color: "white", border: "none", padding: "12px 25px", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" };
const btnC = { background: "#f1f5f9", color: "#64748b", border: "none", padding: "12px 25px", borderRadius: "8px", cursor: "pointer" };
const btnDel = { background: "#fee2e2", color: "#ef4444", border: "none", borderRadius: "50%", width: "24px", height: "24px", cursor: "pointer", fontSize: "10px", fontWeight: "bold", display: "flex", alignItems: "center", justifyContent: "center" };
