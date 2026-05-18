import { useState } from "react";
import api from "../services/api.js";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);

    try {
      const response = await api.post("/auth/login", { email, password });
      onLogin(response.data.token, response.data.user);
    } catch (err) {
      setError("Falha ao autenticar. Verifique usuário e senha.");
    }
  };

  return (
    <main className="page-center">
      <section className="card">
        <h1>Entrar</h1>
        <p>Gestão de Processos Judiciais</p>
        <form onSubmit={handleSubmit}>
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Senha
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit">Entrar</button>
        </form>
      </section>
    </main>
  );
}

export default Login;
