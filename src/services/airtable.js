const API_BASE = "/api/airtable";

async function request(resource, { method = "GET", id, body } = {}) {
  const params = new URLSearchParams({ resource });
  if (id) params.set("id", id);

  const response = await fetch(`${API_BASE}?${params.toString()}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || `Erro na requisição para ${resource}.`);
  }

  return data;
}

export async function buscarClientePorTelefone() {
  throw new Error("buscarClientePorTelefone não está exposto no frontend.");
}

export async function listarClientes() {
  return await request("clientes");
}

export async function criarCliente(dados) {
  return await request("clientes", { method: "POST", body: dados });
}

export async function atualizarCliente(id, dados) {
  return await request("clientes", { method: "PUT", id, body: dados });
}

export async function salvarClienteWhatsApp(dados) {
  return await request("clientes-whatsapp", { method: "POST", body: dados });
}

export async function excluirCliente(id) {
  return await request("clientes", { method: "DELETE", id });
}

export async function listarProdutos() {
  return await request("produtos");
}

export async function criarProduto(dados) {
  return await request("produtos", { method: "POST", body: dados });
}

export async function atualizarProduto(id, dados) {
  return await request("produtos", { method: "PUT", id, body: dados });
}

export async function excluirProduto(id) {
  return await request("produtos", { method: "DELETE", id });
}

export async function listarServicos() {
  return await request("servicos");
}

export async function criarServico(dados) {
  return await request("servicos", { method: "POST", body: dados });
}

export async function atualizarServico(id, dados) {
  return await request("servicos", { method: "PUT", id, body: dados });
}

export async function excluirServico(id) {
  return await request("servicos", { method: "DELETE", id });
}

export async function listarMateriais() {
  return await request("materiais");
}

export async function atualizarEstoque(id, novaQtd) {
  return await request("estoque", { method: "PUT", id, body: { Quantidade: Number(novaQtd || 0) } });
}

export async function criarMaterial(dados) {
  return await request("materiais", { method: "POST", body: dados });
}

export async function atualizarMaterial(id, dados) {
  return await request("materiais", { method: "PUT", id, body: dados });
}

export async function excluirMaterial(id) {
  return await request("materiais", { method: "DELETE", id });
}

export async function listarPedidos() {
  return await request("pedidos");
}

export async function criarPedido(dados) {
  return await request("pedidos", { method: "POST", body: dados });
}

export async function atualizarPedido(id, dados) {
  return await request("pedidos", { method: "PUT", id, body: dados });
}

export async function excluirPedido(id) {
  return await request("pedidos", { method: "DELETE", id });
}

export async function listarCustos() {
  return await request("custos");
}

export async function criarCusto(dados) {
  return await request("custos", { method: "POST", body: dados });
}

export async function atualizarCusto(id, dados) {
  return await request("custos", { method: "PUT", id, body: dados });
}

export async function calcularSugestaoRateio() {
  const data = await request("rateio");
  return Number(data?.valor || 0);
}

export async function excluirCusto(id) {
  return await request("custos", { method: "DELETE", id });
}
