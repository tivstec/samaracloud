import { useEffect, useState } from "react";
import api from "../services/api.js";
import ProcessList from "./ProcessList.jsx";
import ProcessForm from "./ProcessForm.jsx";
import Clients from "./Clients.jsx";
import TribunalIntegration from "./TribunalIntegration.jsx";
import ProcessDetails from "./ProcessDetails.jsx";
import Audiencias from "./Audiencias.jsx";
import PrioritizationMatrix from "./PrioritizationMatrix.jsx";
import DeadlineAlerts from "./DeadlineAlerts.jsx";
import Users from "./Users.jsx";

function Dashboard({ token, user, onLogout }) {
  const tabs = [
    { key: "overview", label: "Visão Geral" },
    { key: "processos", label: "Processos" },
    { key: "prioridade", label: "Prioridade" },
    { key: "clientes", label: "Clientes" },
    { key: "audiencias", label: "Audiências" },
    { key: "tjrs", label: "TJRS" },
  ];

  if (user?.perfil === "admin") {
    tabs.push({ key: "usuarios", label: "Usuários" });
  }
  const [activeTab, setActiveTab] = useState("overview");
  const [kpis, setKpis] = useState({ abertos: 0, alta_prioridade: 0, atrasados: 0 });
  const [processos, setProcessos] = useState([]);
  const [filters, setFilters] = useState({ status: "", area: "", prioridade: "" });
  const [loading, setLoading] = useState(true);
  const [loadingProcessos, setLoadingProcessos] = useState(true);
  const [selectedProcessId, setSelectedProcessId] = useState(null);

  const loadProcessos = async () => {
    setLoadingProcessos(true);
    try {
      const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString();
      const processosRes = await api.get(`/processes${query ? `?${query}` : ""}`);
      setProcessos(processosRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingProcessos(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const kpiRes = await api.get("/processes/kpis");
        setKpis(kpiRes.data);
        await loadProcessos();
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  useEffect(() => {
    if (activeTab === "overview" || activeTab === "processos") {
      loadProcessos();
    }
  }, [filters, activeTab]);

  const handleSelectProcess = (id) => {
    setSelectedProcessId(id);
  };

  const handleBack = () => {
    setSelectedProcessId(null);
  };

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Gestão de Processos Judiciais</h1>
          <p>Automatize andamentos, controle prazos e priorize decisões estratégicas.</p>
          <p className="small-note">Usuário: {user.nome} ({user.perfil})</p>
        </div>
        <button onClick={onLogout}>Sair</button>
      </header>

      {!selectedProcessId && (
        <>
          <nav className="tabs">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                className={activeTab === tab.key ? "tab active" : "tab"}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {activeTab === "overview" && (
            <>
              <section className="kpis-grid">
                <article>
                  <h2>{kpis.abertos}</h2>
                  <p>Processos Abertos</p>
                </article>
                <article>
                  <h2>{kpis.alta_prioridade}</h2>
                  <p>Alta Prioridade</p>
                </article>
                <article>
                  <h2>{kpis.atrasados}</h2>
                  <p>Prazos Atrasados</p>
                </article>
              </section>
              <section className="panel-card filter-panel">
                <h3>Filtrar processos</h3>
                <div className="filter-row">
                  <label>
                    Status
                    <select name="status" value={filters.status} onChange={(e) => setFilters((current) => ({ ...current, status: e.target.value }))}>
                      <option value="">Todos</option>
                      <option value="aberto">Aberto</option>
                      <option value="em andamento">Em andamento</option>
                      <option value="concluído">Concluído</option>
                    </select>
                  </label>
                  <label>
                    Área
                    <select name="area" value={filters.area} onChange={(e) => setFilters((current) => ({ ...current, area: e.target.value }))}>
                      <option value="">Todas</option>
                      <option value="Consumidor">Consumidor</option>
                      <option value="Trabalhista">Trabalhista</option>
                      <option value="Família">Família</option>
                      <option value="Cível">Cível</option>
                      <option value="Tributário">Tributário</option>
                    </select>
                  </label>
                  <label>
                    Prioridade
                    <select name="prioridade" value={filters.prioridade} onChange={(e) => setFilters((current) => ({ ...current, prioridade: e.target.value }))}>
                      <option value="">Todas</option>
                      <option value="alta">Alta</option>
                      <option value="media">Média</option>
                      <option value="baixa">Baixa</option>
                    </select>
                  </label>
                </div>
              </section>
              <DeadlineAlerts onSelect={handleSelectProcess} />
              <section className="process-list">
                <h2>Últimos processos</h2>
                {loading || loadingProcessos ? <p>Carregando...</p> : <ProcessList processos={processos} onSelectProcess={handleSelectProcess} />}
              </section>
            </>
          )}

          {activeTab === "processos" && (
            <>
              <ProcessForm token={token} />
              <section className="process-list">
                <h2>Processos registrados</h2>
                {loadingProcessos ? <p>Carregando...</p> : <ProcessList processos={processos} onSelectProcess={handleSelectProcess} />}
              </section>
            </>
          )}
          {activeTab === "prioridade" && <PrioritizationMatrix processos={processos} />}
          {activeTab === "clientes" && <Clients token={token} />}
          {activeTab === "audiencias" && <Audiencias />}
          {activeTab === "tjrs" && <TribunalIntegration token={token} />}
          {activeTab === "usuarios" && user?.perfil === "admin" && <Users token={token} />}
        </>
      )}

      {selectedProcessId && <ProcessDetails processoId={selectedProcessId} onBack={handleBack} />}
    </main>
  );
}

export default Dashboard;
