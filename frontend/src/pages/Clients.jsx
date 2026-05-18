import { useEffect, useState } from "react";
import api from "../services/api.js";

function Clients({ token }) {
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState({ nome: "", tipo: "Pessoa Física", email: "", telefone: "" });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const loadClients = async () => {
      try {
        const response = await api.get("/clients");
        setClientes(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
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
      const response = await api.post("/clients", form);
      setClientes((current) => [...current, response.data]);
      setForm({ nome: "", tipo: "Pessoa Física", email: "", telefone: "" });
      setMessage("Cliente cadastrado com sucesso.");
    } catch (error) {
      console.error(error);
      setMessage("Erro ao cadastrar cliente.");
    }
  };

  return (
    <section className="panel">
      <header className="panel-header">
        <div>
          <h2>Gestão de Clientes</h2>
          <p>Cadastro unificado de clientes e controle simplificado.</p>
        </div>
      </header>
      <div className="panel-grid">
        <div className="panel-card">
          <h3>Cadastro rápido</h3>
          <form onSubmit={handleSubmit} className="small-form">
            <label>
              Nome
              <input name="nome" value={form.nome} onChange={handleChange} required />
            </label>
            <label>
              Tipo
              <select name="tipo" value={form.tipo} onChange={handleChange}>
                <option>Pessoa Física</option>
                <option>Pessoa Jurídica</option>
              </select>
            </label>
            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={handleChange} />
            </label>
            <label>
              Telefone
              <input name="telefone" value={form.telefone} onChange={handleChange} />
            </label>
            <button type="submit">Salvar cliente</button>
            {message && <p className="success-message">{message}</p>}
          </form>
        </div>

        <div className="panel-card">
          <h3>Clientes cadastrados</h3>
          {loading ? (
            <p>Carregando clientes...</p>
          ) : clientes.length === 0 ? (
            <p>Nenhum cliente encontrado.</p>
          ) : (
            <ul className="list-clean">
              {clientes.map((cliente) => (
                <li key={cliente.id}>
                  <strong>{cliente.nome}</strong>
                  <span>{cliente.tipo}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export default Clients;
