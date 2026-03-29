import Airtable from "airtable";

const CAMPOS = {
  preco: ["Preço", "PreÃ§o", "Preco"],
  precoPago: ["Preço Pago", "PreÃ§o Pago", "Preco Pago"],
  descricao: ["Descrição", "DescriÃ§Ã£o", "Descricao"],
  servico: ["Serviço", "ServiÃ§o", "Servico"],
  situacao: ["Situação", "SituaÃ§Ã£o", "Situacao"],
  custoAutomatico: ["Custo Automático", "Custo AutomÃ¡tico", "Custo Automatico"],
  custoUnitario: ["Custo Unitário", "Custo UnitÃ¡rio", "Custo Unitario"],
  precoVenda: ["Preço de venda", "PreÃ§o de venda", "Preco de venda"],
};

function obterConfig() {
  const apiKey = process.env.AIRTABLE_API_KEY;
  const baseId = process.env.AIRTABLE_BASE_ID;

  if (!apiKey || !baseId) {
    throw new Error("AIRTABLE_API_KEY e AIRTABLE_BASE_ID precisam estar configurados no servidor.");
  }

  return { apiKey, baseId };
}

function criarBase() {
  const { apiKey, baseId } = obterConfig();
  return new Airtable({ apiKey }).base(baseId);
}

function normalizarTelefone(telefone) {
  return String(telefone || "").replace(/\D/g, "");
}

function normalizarChave(chave) {
  return String(chave || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toLowerCase();
}

function obterCampo(origem, candidatos, fallback) {
  if (!origem) return fallback;

  for (const nome of candidatos) {
    if (Object.prototype.hasOwnProperty.call(origem, nome) && origem[nome] !== undefined) {
      return origem[nome];
    }
  }

  const mapa = Object.keys(origem).reduce((acc, chave) => {
    acc[normalizarChave(chave)] = origem[chave];
    return acc;
  }, {});

  for (const nome of candidatos) {
    const valor = mapa[normalizarChave(nome)];
    if (valor !== undefined) {
      return valor;
    }
  }

  return fallback;
}

function numero(valor, fallback = 0) {
  const bruto = Array.isArray(valor) ? valor[0] : valor;
  if (bruto === undefined || bruto === null || bruto === "") return fallback;
  const convertido = typeof bruto === "string" ? Number(bruto.replace(",", ".")) : Number(bruto);
  return Number.isNaN(convertido) ? fallback : convertido;
}

function texto(valor, fallback = "") {
  if (valor === undefined || valor === null) return fallback;
  return String(valor);
}

function arrayLink(valor) {
  if (!valor) return [];
  return Array.isArray(valor) ? valor.filter(Boolean) : [valor].filter(Boolean);
}

function mapearRegistro(reg, aliases = {}) {
  const fields = { ...reg.fields };

  for (const [chave, candidatos] of Object.entries(aliases)) {
    const valor = obterCampo(fields, candidatos);
    if (valor !== undefined) {
      fields[chave] = valor;
      for (const nome of candidatos) {
        if (!Object.prototype.hasOwnProperty.call(fields, nome)) {
          fields[nome] = valor;
        }
      }
    }
  }

  return { id: reg.id, ...fields };
}

function montarCamposCliente(dados = {}, origem) {
  const campos = {
    Cliente: dados.Cliente,
    Telefone: dados.Telefone,
    Estado: dados.Estado,
    Cidade: dados.Cidade,
    Categoria: dados.Categoria,
  };

  if (origem) {
    campos.Origem = origem;
  }

  return Object.fromEntries(Object.entries(campos).filter(([, valor]) => valor !== undefined));
}

function montarCamposProduto(dados = {}) {
  return {
    Produto: texto(obterCampo(dados, ["Produto"], "")),
    "Preço": numero(obterCampo(dados, CAMPOS.preco, 0)),
    Composicao_Detalhada: texto(obterCampo(dados, ["Composicao_Detalhada"], "[]")),
  };
}

function montarCamposServico(dados = {}) {
  return {
    Serviço: texto(obterCampo(dados, CAMPOS.servico, "")),
    "Preço": numero(obterCampo(dados, CAMPOS.preco, 0)),
    "Descrição": texto(obterCampo(dados, CAMPOS.descricao, "")),
    "Tempo Estimado": texto(obterCampo(dados, ["Tempo Estimado", "Duração", "Duracao"], "")),
  };
}

function montarCamposMaterial(dados = {}) {
  return {
    Material: texto(obterCampo(dados, ["Material"], "")),
    Quantidade: numero(obterCampo(dados, ["Quantidade"], 0)),
    "Preço Pago": numero(obterCampo(dados, CAMPOS.precoPago, 0)),
    Unidade: texto(obterCampo(dados, ["Unidade"], "Unid.")),
  };
}

function montarCamposPedido(dados = {}) {
  return {
    Pedido_ID: texto(obterCampo(dados, ["Codigo_Pedido", "Pedido_ID"], "")),
    "Cliente 2": arrayLink(obterCampo(dados, ["clienteId", "Cliente 2"])),
    Produto: arrayLink(obterCampo(dados, ["produtoId", "Produto"])),
    Serviço: arrayLink(obterCampo(dados, ["servicoId", ...CAMPOS.servico])),
    Quantidade: numero(obterCampo(dados, ["quantidade", "Quantidade"], 1)),
    "Preço": numero(obterCampo(dados, ["preco", ...CAMPOS.preco], 0)),
    "Situação": texto(obterCampo(dados, ["situacao", ...CAMPOS.situacao], "Em andamento")),
    "Forma de Pagamento": obterCampo(dados, ["pagamento", "Forma de Pagamento"]),
  };
}

function montarCamposCusto(dados = {}) {
  return {
    Nome: texto(obterCampo(dados, ["Nome"], "")),
    "Preço": numero(obterCampo(dados, CAMPOS.preco, 0)),
    "Descrição": texto(obterCampo(dados, CAMPOS.descricao, "")),
    Tipo: texto(obterCampo(dados, ["Tipo"], "Fixo")),
    Impacto: texto(obterCampo(dados, ["Impacto"], "Operacional")),
  };
}

async function criarOuAtualizarClienteComFallback(payload) {
  try {
    return await payload();
  } catch (error) {
    const mensagem = String(error?.message || "");
    const campoOrigemInvalido =
      mensagem.includes("Unknown field name") && mensagem.includes("Origem");

    if (!campoOrigemInvalido) {
      throw error;
    }

    return await payload(false);
  }
}

export async function buscarClientePorTelefone(telefone) {
  const telefoneNormalizado = normalizarTelefone(telefone);

  if (!telefoneNormalizado) {
    return null;
  }

  const registros = await criarBase()("Clientes").select({}).all();
  const existente = registros.find((reg) => {
    return normalizarTelefone(reg.fields?.Telefone) === telefoneNormalizado;
  });

  return existente ? { id: existente.id, ...existente.fields } : null;
}

export async function listarClientes() {
  const registros = await criarBase()("Clientes").select({}).all();
  return registros.map((reg) => ({ id: reg.id, ...reg.fields }));
}

export async function criarCliente(dados) {
  return await criarBase()("Clientes").create([{ fields: montarCamposCliente(dados) }]);
}

export async function atualizarCliente(id, dados) {
  return await criarBase()("Clientes").update([{ id, fields: montarCamposCliente(dados) }]);
}

export async function salvarClienteWhatsApp(dados) {
  const telefoneNormalizado = normalizarTelefone(dados?.Telefone);

  if (!telefoneNormalizado) {
    throw new Error("Telefone é obrigatório para salvar cliente via WhatsApp.");
  }

  const clienteExistente = await buscarClientePorTelefone(telefoneNormalizado);
  const dadosCliente = {
    ...clienteExistente,
    ...dados,
    Telefone: dados?.Telefone || clienteExistente?.Telefone || telefoneNormalizado,
  };

  if (clienteExistente?.id) {
    const atualizado = await criarOuAtualizarClienteComFallback((usarOrigem = true) =>
      criarBase()("Clientes").update([
        {
          id: clienteExistente.id,
          fields: montarCamposCliente(dadosCliente, usarOrigem ? "whatsapp" : undefined),
        },
      ])
    );

    return {
      acao: "atualizado",
      cliente: atualizado?.[0] || atualizado,
    };
  }

  const criado = await criarOuAtualizarClienteComFallback((usarOrigem = true) =>
    criarBase()("Clientes").create([
      {
        fields: montarCamposCliente(
          {
            ...dadosCliente,
            Telefone: dados?.Telefone || telefoneNormalizado,
          },
          usarOrigem ? "whatsapp" : undefined
        ),
      },
    ])
  );

  return {
    acao: "criado",
    cliente: criado?.[0] || criado,
  };
}

export async function excluirCliente(id) {
  return await criarBase()("Clientes").destroy(id);
}

export async function listarProdutos() {
  const registros = await criarBase()("Produtos").select({}).all();
  return registros.map((reg) =>
    mapearRegistro(reg, {
      Preço: CAMPOS.preco,
      "Custo Automático": CAMPOS.custoAutomatico,
      "Custo Unitário": CAMPOS.custoUnitario,
      "Preço de venda": CAMPOS.precoVenda,
    })
  );
}

export async function criarProduto(dados) {
  return await criarBase()("Produtos").create([{ fields: montarCamposProduto(dados) }]);
}

export async function atualizarProduto(id, dados) {
  return await criarBase()("Produtos").update([{ id, fields: montarCamposProduto(dados) }]);
}

export async function excluirProduto(id) {
  return await criarBase()("Produtos").destroy(id);
}

export async function listarServicos() {
  const registros = await criarBase()("Serviços").select({}).all();
  return registros.map((reg) =>
    mapearRegistro(reg, {
      Serviço: CAMPOS.servico,
      Preço: CAMPOS.preco,
      Descrição: CAMPOS.descricao,
    })
  );
}

export async function criarServico(dados) {
  return await criarBase()("Serviços").create([{ fields: montarCamposServico(dados) }]);
}

export async function atualizarServico(id, dados) {
  return await criarBase()("Serviços").update([{ id, fields: montarCamposServico(dados) }]);
}

export async function excluirServico(id) {
  return await criarBase()("Serviços").destroy(id);
}

export async function listarMateriais() {
  const registros = await criarBase()("Materiais")
    .select({
      filterByFormula: "AND(NOT({Material} = ''), {Preço Pago} > 0)",
    })
    .all();

  return registros.map((reg) =>
    mapearRegistro(reg, {
      "Preço Pago": CAMPOS.precoPago,
    })
  );
}

export async function atualizarEstoque(id, novaQtd) {
  return await criarBase()("Materiais").update([
    {
      id,
      fields: { Quantidade: numero(novaQtd) },
    },
  ]);
}

export async function criarMaterial(dados) {
  return await criarBase()("Materiais").create([{ fields: montarCamposMaterial(dados) }]);
}

export async function atualizarMaterial(id, dados) {
  return await criarBase()("Materiais").update([{ id, fields: montarCamposMaterial(dados) }]);
}

export async function excluirMaterial(id) {
  return await criarBase()("Materiais").destroy(id);
}

export async function listarPedidos() {
  const registros = await criarBase()("Pedidos").select({}).all();
  return registros.map((reg) =>
    mapearRegistro(reg, {
      Serviço: CAMPOS.servico,
      Preço: CAMPOS.preco,
      Situação: CAMPOS.situacao,
    })
  );
}

export async function criarPedido(dados) {
  return await criarBase()("Pedidos").create([{ fields: montarCamposPedido(dados) }]);
}

export async function atualizarPedido(id, dados) {
  return await criarBase()("Pedidos").update([{ id, fields: montarCamposPedido(dados) }]);
}

export async function excluirPedido(id) {
  return await criarBase()("Pedidos").destroy(id);
}

export async function listarCustos() {
  const registros = await criarBase()("Custos").select({}).all();
  return registros.map((reg) =>
    mapearRegistro(reg, {
      Preço: CAMPOS.preco,
      Descrição: CAMPOS.descricao,
    })
  );
}

export async function criarCusto(dados) {
  return await criarBase()("Custos").create([{ fields: montarCamposCusto(dados) }]);
}

export async function atualizarCusto(id, dados) {
  return await criarBase()("Custos").update([{ id, fields: montarCamposCusto(dados) }]);
}

export async function calcularSugestaoRateio() {
  const todosCustos = await listarCustos();
  const todosPedidos = await listarPedidos();

  const totalCustosFixos = todosCustos
    .filter((c) => c.Tipo === "Fixo")
    .reduce((acc, curr) => acc + numero(obterCampo(curr, CAMPOS.preco, 0)), 0);

  const volumeVendas = todosPedidos.length || 1;
  return totalCustosFixos / volumeVendas;
}

export async function excluirCusto(id) {
  return await criarBase()("Custos").destroy(id);
}
