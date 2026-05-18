import { useEffect, useState } from "react";
import api from "../services/api.js";

function ProcessForm({ token }) {
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState({
    numero: "",
    assunto: "",
    area: "Consumidor",
    fase: "Inicial",
    status: "aberto",
    prazo_final: "",
    cliente_id: "",
    prioridade: "media",
  });
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const loadClients = async () => {
      try {
        const response = await api.get("/clients");
        setClientes(response.data);
      } catch (error) {
        console.error(error);
      }
    };
    loadClients();
  }, [token]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await api.post("/processes", form);
      setMessage("Processo cadastrado com sucesso.");
      setForm({ numero: "", assunto: "", area: "Consumidor", fase: "Inicial", status: "aberto", prazo_final: "", cliente_id: "", prioridade: "media" });
    } catch (error) {
      console.error(error);
      setMessage("Erro ao cadastrar processo.");
    }
  };

  return (
    <section className="panel">
      <header className="panel-header">
        <div>
          <h2>Novo Processo</h2>
          <p>Inclua processos e defina urgência, fase e cliente responsável.</p>
        </div>
      </header>
      <form onSubmit={handleSubmit} className="panel-form">
        <label>
          Número do processo
          <input name="numero" value={form.numero} onChange={handleChange} required />
        </label>
        <label>
          Assunto
          <input name="assunto" value={form.assunto} onChange={handleChange} required />
        </label>
        <label>
          Cliente
          <select name="cliente_id" value={form.cliente_id} onChange={handleChange} required>
            <option value="">Selecione um cliente</option>
            {clientes.map((cliente) => (
              <option key={cliente.id} value={cliente.id}>{cliente.nome}</option>
            ))}
          </select>
        </label>
        <label>
          Área
          <select name="area" value={form.area} onChange={handleChange}>
            <option>Consumidor</option>
            <option>Trabalhista</option>
            <option>Família</option>
            <option>Cível</option>
            <option>Tributário</option>
          </select>
        </label>
        <label>
          Fase processual
          <select name="fase" value={form.fase} onChange={handleChange}>
            <option>Inicial</option>
            <option>Interlocutória</option>
            <option>Execução</option>
            <option>Recursal</option>
            <option>Arquivado</option>
          </select>
        </label>
        <label>
          Status
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="aberto">Aberto</option>
            <option value="em andamento">Em andamento</option>
            <option value="concluído">Concluído</option>
          </select>
        </label>
        <label>
          Prazo final
          <input type="date" name="prazo_final" value={form.prazo_final} onChange={handleChange} />
        </label>
        <label>
          Prioridade
          <select name="prioridade" value={form.prioridade} onChange={handleChange}>
            <option value="alta">Alta</option>
            <option value="media">Média</option>
            <option value="baixa">Baixa</option>
          </select>
        </label>
        <button type="submit">Criar processo</button>
        {message && <p className="success-message">{message}</p>}
      </form>
    </section>
  );
}

export default ProcessForm;
