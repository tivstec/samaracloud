import { useEffect, useState } from "react";
import api from "../services/api.js";

function Users() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ nome: "", email: "", senha: "", perfil: "colaborador" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get("/users");
      setUsers(response.data);
    } catch (err) {
      console.error(err);
      setError("Não foi possível carregar os usuários.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);

    try {
      await api.post("/users", form);
      setForm({ nome: "", email: "", senha: "", perfil: "colaborador" });
      await loadUsers();
    } catch (err) {
      console.error(err);
      setError("Erro ao criar usuário. Verifique os dados e tente novamente.");
    }
  };

  const handleDelete = async (userId) => {
    try {
      await api.delete(`/users/${userId}`);
      await loadUsers();
    } catch (err) {
      console.error(err);
      setError("Erro ao excluir usuário.");
    }
  };

  return (
    <section className="panel-card">
      <h2>Gestão de usuários</h2>
      <p>Gerencie acessos e perfis do sistema.</p>

      <form className="form-grid" onSubmit={handleSubmit}>
        <label>
          Nome
          <input value={form.nome} onChange={(e) => setForm((current) => ({ ...current, nome: e.target.value }))} required />
        </label>
        <label>
          Email
          <input type="email" value={form.email} onChange={(e) => setForm((current) => ({ ...current, email: e.target.value }))} required />
        </label>
        <label>
          Senha
          <input type="password" value={form.senha} onChange={(e) => setForm((current) => ({ ...current, senha: e.target.value }))} required />
        </label>
        <label>
          Perfil
          <select value={form.perfil} onChange={(e) => setForm((current) => ({ ...current, perfil: e.target.value }))}>
            <option value="colaborador">Colaborador</option>
            <option value="admin">Administrador</option>
          </select>
        </label>
        <button type="submit">Criar usuário</button>
      </form>

      {error && <p className="error">{error}</p>}

      <div className="table-card">
        <h3>Usuários registrados</h3>
        {loading ? (
          <p>Carregando...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Perfil</th>
                <th>Criado em</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.nome}</td>
                  <td>{user.email}</td>
                  <td>{user.perfil}</td>
                  <td>{new Date(user.criado_em).toLocaleDateString()}</td>
                  <td>
                    <button type="button" onClick={() => handleDelete(user.id)}>
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

export default Users;
