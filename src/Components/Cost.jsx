import React, { useEffect, useState } from "react";
import {
  criarCusto,
  excluirCusto,
  listarCustos,
  listarMateriais,
  listarProdutos,
} from "../services/airtable";

export default function Cost() {
  const [abaAtiva, setAbaAtiva] = useState("calculadora");
  const [produtos, setProdutos] = useState([]);
  const [materiais, setMateriais] = useState([]);
  const [todosCustos, setTodosCustos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const [produtoSelecionado, setProdutoSelecionado] = useState(null);
  const [tempoTrabalho, setTempoTrabalho] = useState(0.2);
  const [horasTrabalhadasMes, setHorasTrabalhadasMes] = useState(160);
  const [valorHora, setValorHora] = useState(21.85);
  const [margemLucro, setMargemLucro] = useState(35);
  const [outrosCustos, setOutrosCustos] = useState(5.0);

  const [novoCusto, setNovoCusto] = useState({ Nome: "", Preco: 0, Tipo: "Fixo" });

  const toNum = (valor) => {
    const v = Array.isArray(valor) ? valor[0] : valor;
    if (v === undefined || v === null || v === "") return 0;
    const n = typeof v === "string" ? parseFloat(v.replace(",", ".")) : v;
    return Number.isNaN(n) ? 0 : n;
  };

  const normalizarChave = (texto) =>
    String(texto || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9]/g, "")
      .toLowerCase();

  const lerCampo = (obj, ...nomesPossiveis) => {
    if (!obj) return undefined;

    const mapa = Object.keys(obj).reduce((acc, chave) => {
      acc[normalizarChave(chave)] = obj[chave];
      return acc;
    }, {});

    for (const nome of nomesPossiveis) {
      const valor = mapa[normalizarChave(nome)];
      if (valor !== undefined && valor !== null && valor !== "") {
        return valor;
      }
    }

    return undefined;
  };

  const lerComposicao = (valor) => {
    try {
      const parsed = typeof valor === "string" ? JSON.parse(valor || "[]") : valor || [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const calcularCustoMateriais = (produto) => {
    const custoUnitario = toNum(lerCampo(produto, "Custo Unitario", "Custo Unitário"));
    if (custoUnitario > 0) return custoUnitario;

    const custoAutomatico = toNum(lerCampo(produto, "Custo Automatico", "Custo Automático"));
    if (custoAutomatico > 0) return custoAutomatico;

    const composicao = lerComposicao(produto?.Composicao_Detalhada);
    return composicao.reduce((acc, item) => {
      const materialAtual = materiais.find((m) => m.id === item.id);
      const precoUnitario = materialAtual
        ? toNum(lerCampo(materialAtual, "Preco Pago", "Preço Pago"))
        : toNum(item.precoUnit || 0);

      return acc + toNum(item.qtd) * precoUnitario;
    }, 0);
  };

  async function carregar() {
    setCarregando(true);
    try {
      const [p, c, m] = await Promise.all([
        listarProdutos(),
        listarCustos(),
        listarMateriais(),
      ]);
      setProdutos(p);
      setTodosCustos(c);
      setMateriais(m);
    } catch (err) {
      console.error(err);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  const divisorH = toNum(horasTrabalhadasMes) > 0 ? toNum(horasTrabalhadasMes) : 1;
  const custoMateriais = calcularCustoMateriais(produtoSelecionado);
  const maoDeObraTotal = toNum(tempoTrabalho) * toNum(valorHora);

  const subtotalFixos = todosCustos
    .filter((c) => c.Tipo === "Fixo")
    .reduce((acc, cur) => acc + toNum(tempoTrabalho) * (toNum(lerCampo(cur, "Preco", "Preço")) / divisorH), 0);

  const subtotalVariaveis = todosCustos
    .filter((c) => c.Tipo === "Variavel" || c.Tipo === "Variável")
    .reduce((acc, cur) => acc + toNum(tempoTrabalho) * (toNum(lerCampo(cur, "Preco", "Preço")) / divisorH), 0);

  const custoTotalProducao =
    custoMateriais + maoDeObraTotal + subtotalFixos + subtotalVariaveis + toNum(outrosCustos);
  const precoFinal = custoTotalProducao * (1 + toNum(margemLucro) / 100);

  const handleSalvarCusto = async () => {
    if (!novoCusto.Nome || toNum(novoCusto.Preco) <= 0) {
      return alert("Preencha o nome e o valor!");
    }

    await criarCusto({
      ...novoCusto,
      Preco: toNum(novoCusto.Preco),
      "PreÃ§o": toNum(novoCusto.Preco),
    });
    setNovoCusto({ Nome: "", Preco: 0, Tipo: "Fixo" });
    carregar();
  };

  if (carregando) return <div style={{ padding: "20px" }}>Carregando...</div>;

  return (
    <div style={{ padding: "10px" }}>
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "20px",
          borderBottom: "2px solid #e2e8f0",
        }}
      >
        <button onClick={() => setAbaAtiva("calculadora")} style={abaAtiva === "calculadora" ? tabAtiva : tabInativa}>
          Calculadora
        </button>
        <button onClick={() => setAbaAtiva("tabela")} style={abaAtiva === "tabela" ? tabAtiva : tabInativa}>
          Gerenciar Custos Fixos
        </button>
      </div>

      {abaAtiva === "calculadora" ? (
        <div style={layoutGrid}>
          <div style={coluna}>
            <div style={card}>
              <label style={label}>Produto (Materiais):</label>
              <select
                style={input}
                value={produtoSelecionado?.id || ""}
                onChange={(e) => setProdutoSelecionado(produtos.find((p) => p.id === e.target.value) || null)}
              >
                <option value="">Selecione...</option>
                {produtos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.Produto}
                  </option>
                ))}
              </select>
              {produtoSelecionado && <small style={{ color: "#0369a1" }}>Custo Base: R$ {custoMateriais.toFixed(2)}</small>}
            </div>

            <div style={card}>
              <label style={label}>Tempo de Trabalho (Horas):</label>
              <input type="number" step="0.1" value={tempoTrabalho} onChange={(e) => setTempoTrabalho(e.target.value)} style={input} />
            </div>

            <div style={card}>
              <div style={{ marginBottom: "15px" }}>
                <label style={label}>Horas Disponiveis no Mes:</label>
                <input type="number" value={horasTrabalhadasMes} onChange={(e) => setHorasTrabalhadasMes(e.target.value)} style={input} />
              </div>
              <div style={{ display: "flex", gap: "10px" }}>
                <div style={{ flex: 1 }}>
                  <label style={label}>Valor Hora:</label>
                  <input type="number" value={valorHora} onChange={(e) => setValorHora(e.target.value)} style={input} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={label}>Margem %:</label>
                  <input type="number" value={margemLucro} onChange={(e) => setMargemLucro(e.target.value)} style={input} />
                </div>
              </div>
            </div>
          </div>

          <div style={coluna}>
            <div style={painelResultado}>
              <h3 style={{ marginTop: 0, color: "#1e40af" }}>Resumo do Calculo</h3>
              <div style={itemLinha}>
                <span>1. Materiais:</span>
                <span>R$ {custoMateriais.toFixed(2)}</span>
              </div>
              <div style={itemLinha}>
                <span>2. Mao de Obra:</span>
                <span>R$ {maoDeObraTotal.toFixed(2)}</span>
              </div>
              <div style={itemLinha}>
                <span>3. Custos Fixos:</span>
                <span>R$ {subtotalFixos.toFixed(2)}</span>
              </div>
              <div style={itemLinha}>
                <span>4. Custos Variaveis:</span>
                <span>R$ {subtotalVariaveis.toFixed(2)}</span>
              </div>
              <div style={itemLinha}>
                <span>5. Outros:</span>
                <span>R$ {toNum(outrosCustos).toFixed(2)}</span>
              </div>
              <div style={{ height: "1px", background: "#bfdbfe", margin: "10px 0" }} />
              <div style={itemLinha}>
                <strong>CUSTO TOTAL:</strong>
                <strong style={{ color: "#b91c1c" }}>R$ {custoTotalProducao.toFixed(2)}</strong>
              </div>
              <div style={precoDestaque}>
                <span style={{ fontSize: "13px", color: "#64748b" }}>PRECO FINAL SUGERIDO</span>
                <div style={{ fontSize: "30px", fontWeight: "bold", color: "#166534" }}>R$ {precoFinal.toFixed(2)}</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div style={card}>
          <h3 style={{ color: "#0369a1", marginTop: 0 }}>Cadastro de Custos Fixos</h3>
          <div
            style={{
              display: "flex",
              gap: "10px",
              marginBottom: "20px",
              background: "#f1f5f9",
              padding: "15px",
              borderRadius: "8px",
            }}
          >
            <input placeholder="Ex: Internet" value={novoCusto.Nome} onChange={(e) => setNovoCusto({ ...novoCusto, Nome: e.target.value })} style={input} />
            <input type="number" placeholder="Valor" value={novoCusto.Preco} onChange={(e) => setNovoCusto({ ...novoCusto, Preco: e.target.value })} style={input} />
            <select value={novoCusto.Tipo} onChange={(e) => setNovoCusto({ ...novoCusto, Tipo: e.target.value })} style={input}>
              <option value="Fixo">Fixo</option>
              <option value="Variavel">Variavel</option>
            </select>
            <button onClick={handleSalvarCusto} style={btnPlus}>
              Add
            </button>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "2px solid #eee" }}>
                <th style={{ padding: "10px" }}>Nome</th>
                <th style={{ padding: "10px" }}>Valor</th>
                <th style={{ padding: "10px" }}>Acoes</th>
              </tr>
            </thead>
            <tbody>
              {todosCustos.map((c) => (
                <tr key={c.id} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "10px" }}>{c.Nome}</td>
                  <td style={{ padding: "10px" }}>R$ {toNum(lerCampo(c, "Preco", "Preço")).toFixed(2)}</td>
                  <td style={{ padding: "10px" }}>
                    <button
                      onClick={() => window.confirm("Excluir?") && excluirCusto(c.id).then(carregar)}
                      style={{ color: "red", border: "none", background: "none", cursor: "pointer" }}
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const layoutGrid = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" };
const coluna = { display: "flex", flexDirection: "column", gap: "15px" };
const card = { background: "white", padding: "15px", borderRadius: "10px", border: "1px solid #e2e8f0" };
const painelResultado = {
  background: "#eff6ff",
  padding: "25px",
  borderRadius: "15px",
  border: "1px solid #bfdbfe",
  position: "sticky",
  top: "20px",
};
const label = {
  fontSize: "12px",
  fontWeight: "bold",
  color: "#475569",
  display: "block",
  marginBottom: "5px",
};
const input = {
  width: "100%",
  padding: "10px",
  borderRadius: "8px",
  border: "1px solid #cbd5e1",
  fontSize: "14px",
  boxSizing: "border-box",
};
const itemLinha = { display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "15px" };
const precoDestaque = {
  textAlign: "center",
  marginTop: "20px",
  padding: "15px",
  background: "#f0fdf4",
  borderRadius: "12px",
  border: "1px solid #bbf7d0",
};
const tabAtiva = {
  padding: "10px 20px",
  background: "#1e40af",
  color: "white",
  border: "none",
  borderRadius: "8px 8px 0 0",
  cursor: "pointer",
  fontWeight: "bold",
};
const tabInativa = {
  padding: "10px 20px",
  background: "#f1f5f9",
  color: "#64748b",
  border: "none",
  borderRadius: "8px 8px 0 0",
  cursor: "pointer",
};
const btnPlus = {
  background: "#1e40af",
  color: "white",
  border: "none",
  padding: "10px 20px",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: "bold",
};
