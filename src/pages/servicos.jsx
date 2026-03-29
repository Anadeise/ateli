import { useState, useEffect } from "react";
import { listarServicos } from "../services/airtable";
import ServicoForm from "../Components/ServicoForm";
import ServicoList from "../Components/ServicoList";

export default function Servicos() {
  const [servicos, setServicos] = useState([]);
  const [editando, setEditando] = useState(null); // Estado para o serviço em edição

  const carregarDados = async () => {
    const dados = await listarServicos();
    setServicos(dados);
  };

  useEffect(() => { carregarDados(); }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Gestão de Serviços</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "20px" }}>
        <ServicoForm 
          atualizar={carregarDados} 
          servicoParaEditar={editando} 
          setEditando={setEditando} 
        />
        <ServicoList 
          servicos={servicos} 
          atualizar={carregarDados} 
          aoEditar={(s) => setEditando(s)} 
        />
      </div>
    </div>
  );
}
