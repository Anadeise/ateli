import React, { useState, useEffect } from "react";

export default function SettingsForm() {
  const [settings, setSettings] = useState({
    nomeAtelie: "",
    endereco: "",
    telefone: "",
    email: "",
    logoUrl: "" 
  });

  useEffect(() => {
    const saved = localStorage.getItem("settings");
    if (saved) {
      const parsed = JSON.parse(saved);
      // Garante que se algum campo sumiu no save, ele volte como vazio e não undefined
      setSettings({
        nomeAtelie: parsed.nomeAtelie || "",
        endereco: parsed.endereco || "",
        telefone: parsed.telefone || "",
        email: parsed.email || "",
        logoUrl: parsed.logoUrl || ""
      });
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings({ ...settings, [name]: value });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettings({ ...settings, logoUrl: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const salvarSettings = () => {
    localStorage.setItem("settings", JSON.stringify(settings));
    alert("✨ Identidade do Ateliê salva com sucesso!");
    // Força um recarregamento leve para o sistema todo saber da mudança
    window.location.reload(); 
  };

  return (
    <div style={{ padding: 25, background: "#fff", borderRadius: 15, border: "1px solid #BAE6FD" }}>
      <h3 style={{ color: "#0369a1", marginBottom: 20 }}>🌸 Identidade e Logo do Ateliê</h3>
      
      <div style={{ display: "flex", flexDirection: "column", gap: 15, maxWidth: 450 }}>
        
        {/* VISUALIZAÇÃO DA LOGO */}
        <div style={{ textAlign: "center", padding: "15px", border: "2px dashed #BAE6FD", borderRadius: "10px", background: "#F0F9FF" }}>
          {settings.logoUrl ? (
            <div style={{ position: 'relative' }}>
               <img src={settings.logoUrl} alt="Sua Logo" style={{ maxHeight: 100, marginBottom: 10, borderRadius: "5px" }} />
               <button onClick={() => setSettings({...settings, logoUrl: ""})} style={{position: 'absolute', top: 0, right: 0, border: 'none', background: 'red', color: 'white', borderRadius: '50%', cursor: 'pointer', width: '20px', height: '20px', fontSize: '10px'}}>X</button>
            </div>
          ) : (
            <p style={{ fontSize: "12px", color: "#64748b" }}>Nenhuma logo selecionada</p>
          )}
          <br />
          <label style={btnUpload}>
            📷 Selecionar Logo no PC
            <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: "none" }} />
          </label>
        </div>

        <label style={labelStyle}>Nome do Ateliê:</label>
        <input style={inputStyle} type="text" placeholder="Ex: Anadeise Personalizados" name="nomeAtelie" value={settings.nomeAtelie || ""} onChange={handleChange} />
        
        <label style={labelStyle}>Endereço:</label>
        <input style={inputStyle} type="text" placeholder="Rua, Número, Bairro" name="endereco" value={settings.endereco || ""} onChange={handleChange} />
        
        <label style={labelStyle}>WhatsApp:</label>
        <input style={inputStyle} type="text" placeholder="(00) 00000-0000" name="telefone" value={settings.telefone || ""} onChange={handleChange} />
        
        <label style={labelStyle}>E-mail:</label>
        <input style={inputStyle} type="email" placeholder="contato@seuatelie.com" name="email" value={settings.email || ""} onChange={handleChange} />

        <button onClick={salvarSettings} style={btnSalvar}>💾 Salvar Configurações</button>
      </div>
    </div>
  );
}

const labelStyle = { fontSize: "12px", fontWeight: "bold", color: "#0369a1", marginBottom: "-10px" };
const inputStyle = { padding: "12px", borderRadius: "8px", border: "1px solid #E0F2FE", outline: "none", background: "#F8FAFC" };
const btnSalvar = { padding: "15px", background: "#FCE7F3", color: "#9D174D", border: "1px solid #FBCFE8", borderRadius: 8, cursor: "pointer", fontWeight: "bold", marginTop: "10px" };
const btnUpload = { padding: "8px 15px", background: "#E0F2FE", color: "#0369a1", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "bold", border: "1px solid #BAE6FD", display: "inline-block" };
