import dotenv from "dotenv";
import cors from "cors";
import express from "express";
import airtableHandler from "./api/airtable.js";
import { salvarClienteWhatsApp } from "./lib/airtable-service.js";

dotenv.config({ path: ".env.local" });
dotenv.config();

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

function primeiroValor(...valores) {
  return valores.find((valor) => valor !== undefined && valor !== null && valor !== "");
}

function extrairDadosClienteWhatsApp(payload = {}) {
  const contato = payload.contact || payload.contato || payload.customer || payload.cliente || {};
  const message = payload.message || payload.messages?.[0] || {};
  const profile = payload.profile || contato.profile || {};
  const telefone = primeiroValor(
    payload.from,
    payload.phone,
    payload.telefone,
    payload.customer_phone,
    payload.client_phone,
    contato.phone,
    contato.telefone,
    contato.wa_id,
    contato.number,
    message.from,
    message.author
  );

  const nome = primeiroValor(
    payload.name,
    payload.nome,
    payload.customer_name,
    payload.client_name,
    contato.name,
    contato.nome,
    profile.name,
    message.pushName
  );

  const cidade = primeiroValor(payload.city, payload.cidade, contato.city, contato.cidade);
  const estado = primeiroValor(payload.state, payload.estado, contato.state, contato.estado);
  const categoria = primeiroValor(
    payload.category,
    payload.categoria,
    contato.category,
    contato.categoria,
    "Regular"
  );

  return {
    Cliente: nome || "Cliente WhatsApp",
    Telefone: telefone || "",
    Cidade: cidade || "",
    Estado: estado || "RJ",
    Categoria: categoria,
  };
}

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.all("/api/airtable", (req, res) => airtableHandler(req, res));

app.post("/webhook/whatsapp", async (req, res) => {
  try {
    const dadosCliente = extrairDadosClienteWhatsApp(req.body);

    if (!dadosCliente.Telefone) {
      return res.status(400).json({
        ok: false,
        error: "Telefone nao encontrado no payload do WhatsApp.",
      });
    }

    const resultado = await salvarClienteWhatsApp(dadosCliente);

    return res.json({
      ok: true,
      acao: resultado.acao,
      clienteId: resultado.cliente?.id || null,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
});

app.listen(port, () => {
  console.log(`Servidor backend ativo na porta ${port}`);
});
