import { salvarClienteWhatsApp } from "../../lib/airtable-service.js";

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

  const cidade = primeiroValor(
    payload.city,
    payload.cidade,
    contato.city,
    contato.cidade
  );

  const estado = primeiroValor(
    payload.state,
    payload.estado,
    contato.state,
    contato.estado
  );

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
    Categoria: categoria
  };
}

function validarSegredo(req) {
  const segredoConfigurado = process.env.WHATSAPP_WEBHOOK_SECRET;

  if (!segredoConfigurado) {
    return true;
  }

  const segredoRecebido = primeiroValor(
    req.headers["x-webhook-secret"],
    req.headers["x-vercel-protection-bypass"],
    req.query?.secret
  );

  return segredoRecebido === segredoConfigurado;
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    return res.status(200).json({ ok: true, endpoint: "whatsapp-webhook" });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  if (!validarSegredo(req)) {
    return res.status(401).json({ ok: false, error: "Unauthorized webhook" });
  }

  try {
    console.log("[api/webhook/whatsapp] payload recebido:");
    console.log(JSON.stringify(req.body, null, 2));

    const dadosCliente = extrairDadosClienteWhatsApp(req.body);

    if (!dadosCliente.Telefone) {
      return res.status(400).json({
        ok: false,
        error: "Telefone não encontrado no payload do WhatsApp."
      });
    }

    const resultado = await salvarClienteWhatsApp(dadosCliente);

    return res.status(200).json({
      ok: true,
      acao: resultado.acao,
      clienteId: resultado.cliente?.id || null
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: error.message
    });
  }
}
