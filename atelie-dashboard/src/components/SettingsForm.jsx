import { useState, useEffect } from "react";

export default function SettingsForm({ settings, onSave }) {
  const [form, setForm] = useState(settings);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div style={container}>
      <h2>Configurações do Ateliê</h2>
      <input name="atelier_name" placeholder="Nome do ateliê" value={form.atelier_name || ""} onChange={handleChange} style={input}/>
      <input name="phone" placeholder="Telefone" value={form.phone || ""} onChange={handleChange} style={input}/>
      <input name="email" placeholder="Email" value={form.email || ""} onChange={handleChange} style={input}/>
      <input name="instagram" placeholder="Instagram" value={form.instagram || ""} onChange={handleChange} style={input}/>
      <textarea name="message" placeholder="Mensagem do comprovante" value={form.message || ""} onChange={handleChange} style={input}/>
      <button style={button} onClick={() => onSave(form)}>Salvar</button>
    </div>
  );
}

const container = { background: "#fff", padding: 20, borderRadius: 10 };
const input = { display: "block", marginBottom: 10, padding: 8, width: "100%" };
const button = { padding: 10, background: "#4f46e5", color: "#fff", border: "none", borderRadius: 6 };