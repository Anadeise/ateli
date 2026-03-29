import {
  atualizarCliente,
  atualizarCusto,
  atualizarMaterial,
  atualizarPedido,
  atualizarProduto,
  atualizarServico,
  calcularSugestaoRateio,
  criarCliente,
  criarCusto,
  criarMaterial,
  criarPedido,
  criarProduto,
  criarServico,
  excluirCliente,
  excluirCusto,
  excluirMaterial,
  excluirPedido,
  excluirProduto,
  excluirServico,
  listarClientes,
  listarCustos,
  listarMateriais,
  listarPedidos,
  listarProdutos,
  listarServicos,
  salvarClienteWhatsApp,
  atualizarEstoque,
} from "../lib/airtable-service.js";

const recursos = {
  clientes: {
    listar: listarClientes,
    criar: criarCliente,
    atualizar: atualizarCliente,
    excluir: excluirCliente,
  },
  produtos: {
    listar: listarProdutos,
    criar: criarProduto,
    atualizar: atualizarProduto,
    excluir: excluirProduto,
  },
  servicos: {
    listar: listarServicos,
    criar: criarServico,
    atualizar: atualizarServico,
    excluir: excluirServico,
  },
  materiais: {
    listar: listarMateriais,
    criar: criarMaterial,
    atualizar: atualizarMaterial,
    excluir: excluirMaterial,
  },
  pedidos: {
    listar: listarPedidos,
    criar: criarPedido,
    atualizar: atualizarPedido,
    excluir: excluirPedido,
  },
  custos: {
    listar: listarCustos,
    criar: criarCusto,
    atualizar: atualizarCusto,
    excluir: excluirCusto,
  },
};

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  try {
    const recurso = String(req.query?.resource || "").toLowerCase();
    const id = req.query?.id;

    if (recurso === "clientes-whatsapp" && req.method === "POST") {
      const resultado = await salvarClienteWhatsApp(req.body || {});
      return res.status(200).json(resultado);
    }

    if (recurso === "rateio" && req.method === "GET") {
      const valor = await calcularSugestaoRateio();
      return res.status(200).json({ valor });
    }

    if (recurso === "estoque" && req.method === "PUT") {
      if (!id) {
        return res.status(400).json({ error: "Missing id" });
      }
      const resultado = await atualizarEstoque(id, req.body?.Quantidade);
      return res.status(200).json(resultado);
    }

    const operacoes = recursos[recurso];
    if (!operacoes) {
      return res.status(400).json({ error: "Resource not supported" });
    }

    if (req.method === "GET") {
      const dados = await operacoes.listar();
      return res.status(200).json(dados);
    }

    if (req.method === "POST") {
      const resultado = await operacoes.criar(req.body || {});
      return res.status(200).json(resultado);
    }

    if (req.method === "PUT") {
      if (!id) {
        return res.status(400).json({ error: "Missing id" });
      }
      const resultado = await operacoes.atualizar(id, req.body || {});
      return res.status(200).json(resultado);
    }

    if (req.method === "DELETE") {
      if (!id) {
        return res.status(400).json({ error: "Missing id" });
      }
      const resultado = await operacoes.excluir(id);
      return res.status(200).json(resultado);
    }

    res.setHeader("Allow", "GET,POST,PUT,DELETE,OPTIONS");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Internal server error" });
  }
}
