import { useState, useEffect } from "react";
import {
  criarCliente,
  atualizarCliente,
  salvarClienteWhatsApp
} from "../services/airtable";

export default function ClienteForm({ atualizar, clienteParaEditar, setEditando }) {
  const estadoInicial = {
    Cliente: "",
    Telefone: "",
    Cidade: "",
    Estado: "RJ",
    Categoria: "Regular",
    "Total de pedidos": 0
  };

  const [formData, setFormData] = useState(estadoInicial);
  const [modoRapidoWhatsApp, setModoRapidoWhatsApp] = useState(false);

  useEffect(() => {
    if (clienteParaEditar) {
      setFormData(clienteParaEditar);
      setModoRapidoWhatsApp(false);
      return;
    }

    setFormData(estadoInicial);
  }, [clienteParaEditar]);

  const handleChange = (campo, valor) => {
    setFormData((estadoAtual) => ({
      ...estadoAtual,
      [campo]: valor
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (clienteParaEditar) {
        await atualizarCliente(clienteParaEditar.id, formData);
        alert("Cliente atualizado com sucesso!");
        setEditando(null);
      } else if (modoRapidoWhatsApp) {
        await salvarClienteWhatsApp(formData);
        alert("Cliente do WhatsApp salvo com sucesso!");
      } else {
        await criarCliente(formData);
        alert("Novo cliente cadastrado!");
      }

      setFormData(estadoInicial);
      setModoRapidoWhatsApp(false);
      atualizar();
    } catch (error) {
      console.error("Erro ao salvar cliente:", error);
      alert("Erro ao salvar: verifique a conexao com o Airtable.");
    }
  };

  const handleCancelar = () => {
    setEditando(null);
    setModoRapidoWhatsApp(false);
    setFormData(estadoInicial);
  };

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <h3 style={{ color: "#1e40af", marginBottom: "15px" }}>
        {clienteParaEditar ? "Editar Cliente" : "Novo Cliente"}
      </h3>

      {!clienteParaEditar && (
        <div style={switchBoxStyle}>
          <button
            type="button"
            onClick={() => setModoRapidoWhatsApp(false)}
            style={modoRapidoWhatsApp ? toggleBtn : toggleBtnAtivo}
          >
            Cadastro Normal
          </button>
          <button
            type="button"
            onClick={() => setModoRapidoWhatsApp(true)}
            style={modoRapidoWhatsApp ? toggleBtnAtivo : toggleBtn}
          >
            Cliente do WhatsApp
          </button>
        </div>
      )}

      <div style={groupStyle}>
        <label style={labelStyle}>Nome do Cliente</label>
        <input
          placeholder="Ex: Maria Oliveira"
          value={formData.Cliente || ""}
          onChange={(e) => handleChange("Cliente", e.target.value)}
          required
          style={inputStyle}
        />
      </div>

      <div style={groupStyle}>
        <label style={labelStyle}>Telefone / WhatsApp</label>
        <input
          placeholder="(22) 99999-9999"
          value={formData.Telefone || ""}
          onChange={(e) => handleChange("Telefone", e.target.value)}
          style={inputStyle}
        />
      </div>

      {!modoRapidoWhatsApp && (
        <div style={{ display: "flex", gap: "10px" }}>
          <div style={{ flex: 2 }}>
            <label style={labelStyle}>Cidade</label>
            <input
              placeholder="Campos"
              value={formData.Cidade || ""}
              onChange={(e) => handleChange("Cidade", e.target.value)}
              style={inputStyle}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>UF</label>
            <input
              placeholder="RJ"
              value={formData.Estado || ""}
              onChange={(e) => handleChange("Estado", e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>
      )}

      {modoRapidoWhatsApp && !clienteParaEditar && (
        <p style={helperTextStyle}>
          Salva pelo telefone, evita cliente duplicado e marca a origem como
          WhatsApp.
        </p>
      )}

      <button type="submit" style={btnStyle}>
        {clienteParaEditar
          ? "Atualizar Dados"
          : modoRapidoWhatsApp
            ? "Salvar Cliente do WhatsApp"
            : "Salvar Cliente"}
      </button>

      {clienteParaEditar && (
        <button type="button" onClick={handleCancelar} style={cancelBtn}>
          Cancelar Edicao
        </button>
      )}
    </form>
  );
}

const formStyle = {
  padding: "20px",
  border: "1px solid #bfdbfe",
  borderRadius: "12px",
  background: "#f8fafc",
  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)"
};

const groupStyle = { marginBottom: "12px" };
const labelStyle = {
  fontSize: "12px",
  fontWeight: "bold",
  color: "#64748b",
  marginBottom: "4px",
  display: "block"
};
const inputStyle = {
  width: "100%",
  padding: "10px",
  borderRadius: "6px",
  border: "1px solid #cbd5e1",
  outline: "none"
};
const switchBoxStyle = { display: "flex", gap: "8px", marginBottom: "14px" };
const toggleBtn = {
  flex: 1,
  padding: "8px 10px",
  borderRadius: "8px",
  border: "1px solid #cbd5e1",
  background: "#fff",
  color: "#334155",
  cursor: "pointer",
  fontWeight: "bold"
};
const toggleBtnAtivo = {
  ...toggleBtn,
  background: "#dbeafe",
  border: "1px solid #60a5fa",
  color: "#1d4ed8"
};
const helperTextStyle = {
  marginTop: "10px",
  marginBottom: "0",
  color: "#475569",
  fontSize: "12px",
  background: "#eff6ff",
  border: "1px solid #bfdbfe",
  borderRadius: "8px",
  padding: "10px"
};

const btnStyle = {
  width: "100%",
  padding: "12px",
  background: "#2563eb",
  color: "#fff",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: "bold",
  marginTop: "10px"
};

const cancelBtn = {
  width: "100%",
  padding: "10px",
  marginTop: "8px",
  background: "#94a3b8",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer"
};
