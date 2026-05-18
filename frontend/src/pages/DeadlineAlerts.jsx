import { useEffect, useState } from "react";
import api from "../services/api.js";

function DeadlineAlerts({ onSelect }) {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const response = await api.get("/processes/alerts");
        setAlerts(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  const formatLabel = (alerta) => {
    if (alerta === "atrasado") return "Atrasado";
    if (alerta === "proximo") return "Próximo";
    return "Normal";
  };

  return (
    <section className="panel-card">
      <div className="panel-header">
        <div>
          <h3>Alertas de prazos</h3>
          <p>Os compromissos mais urgentes são exibidos aqui.</p>
        </div>
      </div>
      {loading ? (
        <p>Carregando alertas...</p>
      ) : alerts.length === 0 ? (
        <p>Nenhum prazo crítico encontrado.</p>
      ) : (
        <ul className="list-clean">
          {alerts.map((item) => (
            <li key={item.id} className={`alert-row ${item.alerta}`} onClick={() => onSelect(item.id)}>
              <div>
                <strong>{item.numero}</strong>
                <p>{item.cliente || "Sem cliente"} • {item.status}</p>
              </div>
              <div className="alert-meta">
                <span>{formatLabel(item.alerta)}</span>
                <small>{item.alerta === "atrasado" ? "Vencido" : `${item.dias_restantes} dias`}</small>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default DeadlineAlerts;
