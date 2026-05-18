import { useState } from "react";
import api from "../services/api.js";

function TribunalIntegration() {
  const [numero, setNumero] = useState("");
  const [processo, setProcesso] = useState(null);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);

  const handleStatus = async () => {
    setStatus(null);
    setError(null);
    try {
      const response = await api.get("/tribunal/status");
      setStatus(response.data);
    } catch (err) {
      setError("Não foi possível acessar o serviço do tribunal.");
      console.error(err);
    }
  };

  const handleSearch = async () => {
    if (!numero) return;
    setProcesso(null);
    setError(null);
    try {
      const response = await api.get(`/tribunal/process/${encodeURIComponent(numero)}`);
      setProcesso(response.data);
    } catch (err) {
      setError("Erro ao consultar processo no TJRS.");
      console.error(err);
    }
  };

  return (
    <section className="panel">
      <header className="panel-header">
        <div>
          <h2>Integração com TJRS</h2>
          <p>Consulta e status da API do tribunal para acompanhar andamentos automaticamente.</p>
        </div>
      </header>
      <div className="panel-grid">
        <div className="panel-card">
          <button type="button" onClick={handleStatus}>Verificar status do TJRS</button>
          {status && <pre className="code-block">{JSON.stringify(status, null, 2)}</pre>}
          {error && <p className="error">{error}</p>}
        </div>
        <div className="panel-card">
          <label>
            Nº do processo
            <input value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="0000000-00.0000.0.00.0000" />
          </label>
          <button type="button" onClick={handleSearch}>Buscar no TJRS</button>
          {processo && <pre className="code-block">{JSON.stringify(processo, null, 2)}</pre>}
        </div>
      </div>
    </section>
  );
}

export default TribunalIntegration;
