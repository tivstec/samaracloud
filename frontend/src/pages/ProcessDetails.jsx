import { useEffect, useState } from "react";
import api from "../services/api.js";

function ProcessDetails({ processoId, onBack }) {
  const [processo, setProcesso] = useState(null);
  const [andamentos, setAndamentos] = useState([]);
  const [audiencias, setAudiencias] = useState([]);
  const [formAndamento, setFormAndamento] = useState({ descricao: "", data_movimentacao: "", origem: "TJRS" });
  const [formAudiencia, setFormAudiencia] = useState({ data_hora: "", local: "", observacoes: "" });
  const [editMode, setEditMode] = useState(false);
  const [processForm, setProcessForm] = useState({
    numero: "",
    assunto: "",
    area: "",
    fase: "",
    status: "",
    prazo_final: "",
    prioridade: "",
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const loadProcess = async () => {
      try {
        const [processoRes, andamentoRes, audienciaRes] = await Promise.all([
          api.get(`/processes/${processoId}`),
          api.get(`/andamentos/${processoId}`),
          api.get(`/audiencias/${processoId}`),
        ]);
        const processoData = processoRes.data;
        setProcesso(processoData);
        setProcessForm({
          numero: processoData.numero || "",
          assunto: processoData.assunto || "",
          area: processoData.area || "",
          fase: processoData.fase || "",
          status: processoData.status || "",
          prazo_final: processoData.prazo_final || "",
          prioridade: processoData.prioridade || "",
        });
        setAndamentos(andamentoRes.data);
        setAudiencias(audienciaRes.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadProcess();
  }, [processoId]);

  const handleAndamentoChange = (event) => {
    const { name, value } = event.target;
    setFormAndamento((current) => ({ ...current, [name]: value }));
  };

  const handleAudienciaChange = (event) => {
    const { name, value } = event.target;
    setFormAudiencia((current) => ({ ...current, [name]: value }));
  };

  const handleSubmitAndamento = async (event) => {
    event.preventDefault();
    try {
      const response = await api.post(`/andamentos/${processoId}`, formAndamento);
      setAndamentos((current) => [response.data, ...current]);
      setFormAndamento({ descricao: "", data_movimentacao: "", origem: "TJRS" });
      setMessage("Andamento adicionado com sucesso.");
    } catch (error) {
      console.error(error);
      setMessage("Erro ao adicionar andamento.");
    }
  };

  const handleSubmitAudiencia = async (event) => {
    event.preventDefault();
    try {
      const response = await api.post(`/audiencias/${processoId}`, formAudiencia);
      setAudiencias((current) => [response.data, ...current]);
      setFormAudiencia({ data_hora: "", local: "", observacoes: "" });
      setMessage("Audiência cadastrada com sucesso.");
    } catch (error) {
      console.error(error);
      setMessage("Erro ao cadastrar audiência.");
    }
  };

  const handleProcessChange = (event) => {
    const { name, value } = event.target;
    setProcessForm((current) => ({ ...current, [name]: value }));
  };

  const handleUpdateProcess = async (event) => {
    event.preventDefault();
    try {
      const response = await api.put(`/processes/${processoId}`, processForm);
      setProcesso(response.data);
      setEditMode(false);
      setMessage("Processo atualizado com sucesso.");
    } catch (error) {
      console.error(error);
      setMessage("Erro ao atualizar processo.");
    }
  };

  const handleDeleteProcess = async () => {
    if (!confirm("Deseja realmente excluir este processo?")) return;
    try {
      await api.delete(`/processes/${processoId}`);
      onBack();
    } catch (error) {
      console.error(error);
      setMessage("Erro ao excluir processo.");
    }
  };

  if (loading) return <p>Carregando detalhes do processo...</p>;
  if (!processo) return <p>Processo não encontrado.</p>;

  return (
    <section className="panel">
      <header className="panel-header">
        <div>
          <h2>Detalhes do processo</h2>
          <p>Visualize andamentos, audiencias e cadastre movimentações cruciais.</p>
        </div>
        <button type="button" className="tab" onClick={onBack}>Voltar</button>
      </header>

      <div className="panel-grid">
        <div className="panel-card">
          <div className="details-header-row">
            <h3>{processo.numero}</h3>
            <div className="button-row">
              <button type="button" className="secondary-button" onClick={() => setEditMode((current) => !current)}>
                {editMode ? "Cancelar" : "Editar processo"}
              </button>
              <button type="button" className="secondary-button" onClick={handleDeleteProcess}>
                Excluir
              </button>
            </div>
          </div>
          {editMode ? (
            <form onSubmit={handleUpdateProcess} className="panel-form">
              <label>
                Número
                <input name="numero" value={processForm.numero} onChange={handleProcessChange} required />
              </label>
              <label>
                Assunto
                <input name="assunto" value={processForm.assunto} onChange={handleProcessChange} />
              </label>
              <label>
                Área
                <input name="area" value={processForm.area} onChange={handleProcessChange} />
              </label>
              <label>
                Fase
                <input name="fase" value={processForm.fase} onChange={handleProcessChange} />
              </label>
              <label>
                Status
                <select name="status" value={processForm.status} onChange={handleProcessChange}>
                  <option value="aberto">Aberto</option>
                  <option value="em andamento">Em andamento</option>
                  <option value="concluído">Concluído</option>
                </select>
              </label>
              <label>
                Prazo final
                <input type="date" name="prazo_final" value={processForm.prazo_final} onChange={handleProcessChange} />
              </label>
              <label>
                Prioridade
                <select name="prioridade" value={processForm.prioridade} onChange={handleProcessChange}>
                  <option value="alta">Alta</option>
                  <option value="media">Média</option>
                  <option value="baixa">Baixa</option>
                </select>
              </label>
              <button type="submit">Salvar alterações</button>
            </form>
          ) : (
            <>
              <p><strong>Cliente:</strong> {processo.cliente || "-"}</p>
              <p><strong>Área:</strong> {processo.area}</p>
              <p><strong>Fase:</strong> {processo.fase}</p>
              <p><strong>Status:</strong> {processo.status}</p>
              <p><strong>Prazo final:</strong> {processo.prazo_final || "-"}</p>
              <p><strong>Prioridade:</strong> {processo.prioridade}</p>
              <p><strong>Assunto:</strong> {processo.assunto}</p>
            </>
          )}
        </div>

        <div className="panel-card">
          <h3>Adicionar andamento</h3>
          <form onSubmit={handleSubmitAndamento} className="panel-form">
            <label>
              Descrição
              <textarea name="descricao" value={formAndamento.descricao} onChange={handleAndamentoChange} required rows="4" />
            </label>
            <label>
              Data de movimentação
              <input type="date" name="data_movimentacao" value={formAndamento.data_movimentacao} onChange={handleAndamentoChange} required />
            </label>
            <label>
              Origem
              <input name="origem" value={formAndamento.origem} onChange={handleAndamentoChange} />
            </label>
            <button type="submit">Salvar andamento</button>
          </form>
        </div>

        <div className="panel-card">
          <h3>Adicionar audiência</h3>
          <form onSubmit={handleSubmitAudiencia} className="panel-form">
            <label>
              Data e hora
              <input type="datetime-local" name="data_hora" value={formAudiencia.data_hora} onChange={handleAudienciaChange} required />
            </label>
            <label>
              Local
              <input name="local" value={formAudiencia.local} onChange={handleAudienciaChange} required />
            </label>
            <label>
              Observações
              <textarea name="observacoes" value={formAudiencia.observacoes} onChange={handleAudienciaChange} rows="3" />
            </label>
            <button type="submit">Salvar audiência</button>
          </form>
        </div>
      </div>

      {message && <p className="success-message">{message}</p>}

      <div className="panel-card">
        <h3>Andamentos recentes</h3>
        {andamentos.length === 0 ? (
          <p>Nenhum andamento registrado.</p>
        ) : (
          <ul className="list-clean">
            {andamentos.map((item) => (
              <li key={item.id}>
                <div>
                  <strong>{item.descricao}</strong>
                  <p>{item.origem} • {item.data_movimentacao}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="panel-card">
        <h3>Audiências agendadas</h3>
        {audiencias.length === 0 ? (
          <p>Nenhuma audiência agendada.</p>
        ) : (
          <ul className="list-clean">
            {audiencias.map((item) => (
              <li key={item.id}>
                <div>
                  <strong>{new Date(item.data_hora).toLocaleString()}</strong>
                  <p>{item.local}</p>
                  <p>{item.observacoes}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default ProcessDetails;
