import React, { useState, useEffect } from "react";
import { criarProduto, atualizarProduto, listarMateriais } from "../services/airtable";

export default function ProductForm({ atualizar, produtoParaEditar, setEditando }) {
  const [nome, setNome] = useState("");
  const [preco, setPreco] = useState("");
  const [materiaisDisponiveis, setMateriaisDisponiveis] = useState([]);
  const [composicao, setComposicao] = useState([]);

  useEffect(() => {
    listarMateriais().then(setMateriaisDisponiveis);

    if (produtoParaEditar) {
      setNome(produtoParaEditar.Produto || "");
      setPreco(produtoParaEditar.Preço || "");

      try {
        let comp = [];
        if (produtoParaEditar.Composicao_Detalhada) {
          comp = typeof produtoParaEditar.Composicao_Detalhada === "string"
            ? JSON.parse(produtoParaEditar.Composicao_Detalhada)
            : produtoParaEditar.Composicao_Detalhada;
        }
        setComposicao(Array.isArray(comp) ? comp : []);
      } catch (err) {
        console.error("Erro ao carregar composição:", err);
        setComposicao([]);
      }
    }
  }, [produtoParaEditar]);

  const toNum = (val) => {
    const v = Array.isArray(val) ? val[0] : val;
    if (v === undefined || v === null || v === "") return 0;
    const n = typeof v === "string" ? parseFloat(v.replace(",", ".")) : v;
    return isNaN(n) ? 0 : n;
  };

  const custoUnitarioMaterial = (mat) => toNum(mat["Preço Pago"]);

  const addMaterial = (e) => {
    const idSelecionado = e.target.value;
    if (!idSelecionado) return;

    const mat = materiaisDisponiveis.find((m) => m.id === idSelecionado);
    if (mat) {
      if (composicao.find((item) => item.id === idSelecionado)) {
        alert("Este material já está na lista!");
        return;
      }

      setComposicao([
        ...composicao,
        {
          id: mat.id,
          nome: mat.Material,
          precoUnit: custoUnitarioMaterial(mat),
          qtd: 1
        }
      ]);
    }
    e.target.value = "";
  };

  const removerMaterial = (index) => {
    setComposicao(composicao.filter((_, i) => i !== index));
  };

  const custoMateriais = composicao.reduce((acc, curr) => {
    return acc + (toNum(curr.qtd) * toNum(curr.precoUnit || 0));
  }, 0);

  const lucroEstimado = toNum(preco) - custoMateriais;

  const salvar = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    const dadosParaAPI = {
      "Produto": nome,
      "Preço": Number(toNum(preco)),
      "Composicao_Detalhada": JSON.stringify(composicao)
    };

    try {
      if (produtoParaEditar?.id) {
        await atualizarProduto(produtoParaEditar.id, dadosParaAPI);
      } else {
        await criarProduto(dadosParaAPI);
      }
      alert("Produto salvo!");
      if (atualizar) await atualizar();
      if (setEditando) setEditando(null);
    } catch (err) {
      alert("Erro ao salvar.");
    }
  };

  return (
    <form onSubmit={salvar} style={formStyle}>
      <h4 style={{ marginTop: 0, color: "#0369a1" }}>
        {produtoParaEditar ? "Editar Produto" : "Novo Produto"}
      </h4>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
        <div>
          <label style={labelStyle}>Nome do Produto</label>
          <input value={nome} onChange={(e) => setNome(e.target.value)} required style={input} />
        </div>
        <div>
          <label style={labelStyle}>Preço de Venda (R$)</label>
          <input value={preco} onChange={(e) => setPreco(e.target.value)} required style={input} />
        </div>
      </div>

      <div style={{ marginTop: "10px" }}>
        <label style={labelStyle}>Adicionar Material:</label>
        <select onChange={addMaterial} style={input} value="">
          <option value="">+ Selecionar Material</option>
          {materiaisDisponiveis
            .filter((m) => m.Material && toNum(m["Preço Pago"]) > 0)
            .map((m) => (
              <option key={m.id} value={m.id}>
                {m.Material} (R$ {custoUnitarioMaterial(m).toFixed(2)})
              </option>
            ))
          }
        </select>
      </div>

      <div style={listaMats}>
        {composicao.map((item, i) => (
          <div key={i} style={itemMat}>
            <span style={{ flex: 1 }}>{item.nome}</span>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="number"
                value={item.qtd}
                step="0.01"
                onChange={(e) => {
                  const nova = [...composicao];
                  nova[i].qtd = e.target.value;
                  setComposicao(nova);
                }}
                style={inputQtd}
              />
              <button type="button" onClick={() => removerMaterial(i)} style={{ border: "none", background: "none", cursor: "pointer" }}>X</button>
            </div>
          </div>
        ))}
      </div>

      <div style={resumoCusto}>
        <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "5px" }}>
          Materiais: <strong>R$ {custoMateriais.toFixed(2)}</strong>
        </div>
        <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "10px" }}>
          <strong>Lucro estimado:</strong>
          <span style={{
            color: lucroEstimado > 0 ? "#10b981" : "#ef4444",
            fontWeight: "bold",
            fontSize: "20px",
            marginLeft: "10px"
          }}>
            R$ {lucroEstimado.toFixed(2).replace(".", ",")}
          </span>
        </div>
      </div>

      <button type="submit" style={btnSalvar}>Salvar Produto</button>
      {setEditando && (
        <button type="button" onClick={() => setEditando(null)} style={btnCancelar}>Cancelar</button>
      )}
    </form>
  );
}

const inputQtd = { width: "60px", padding: "5px", borderRadius: "5px", border: "1px solid #cbd5e1", textAlign: "center" };
const formStyle = { background: "white", padding: "20px", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" };
const labelStyle = { fontSize: "11px", fontWeight: "bold", color: "#64748b", textTransform: "uppercase", display: "block", marginBottom: "5px" };
const input = { width: "100%", padding: "10px", marginBottom: "12px", borderRadius: "8px", border: "1px solid #cbd5e1", boxSizing: "border-box" };
const listaMats = { margin: "10px 0", maxHeight: "180px", overflowY: "auto", borderTop: "1px solid #f1f5f9", paddingTop: "10px" };
const itemMat = { display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "13px", marginBottom: "8px", padding: "8px", background: "#f8fafc", borderRadius: "8px", border: "1px solid #f1f5f9" };
const resumoCusto = { padding: "15px 0", borderTop: "2px solid #f1f5f9", marginBottom: "15px", textAlign: "right" };
const btnSalvar = { width: "100%", padding: "12px", background: "#0369a1", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "14px" };
const btnCancelar = { width: "100%", padding: "10px", background: "none", color: "#64748b", border: "none", marginTop: "10px", cursor: "pointer" };
