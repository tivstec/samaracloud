import { useEffect, useState } from "react";
import api from "../services/api.js";

function Audiencias() {
  const [audiencias, setAudiencias] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAudiencias = async () => {
      try {
        const response = await api.get("/audiencias");
        setAudiencias(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadAudiencias();
  }, []);

  return (
    <section className="panel">
      <header className="panel-header">
        <div>
          <h2>Gestão de Audiências</h2>
          <p>Agenda de audiências e compromissos processuais.</p>
        </div>
      </header>
      <div className="panel-card">
        {loading ? (
          <p>Carregando audiências...</p>
        ) : audiencias.length === 0 ? (
          <p>Nenhuma audiência agendada.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Data / Hora</th>
                <th>Processo</th>
                <th>Cliente</th>
                <th>Local</th>
                <th>Observações</th>
              </tr>
            </thead>
            <tbody>
              {audiencias.map((item) => (
                <tr key={item.id}>
                  <td>{new Date(item.data_hora).toLocaleString()}</td>
                  <td>{item.processo}</td>
                  <td>{item.cliente}</td>
                  <td>{item.local}</td>
                  <td>{item.observacoes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

export default Audiencias;
