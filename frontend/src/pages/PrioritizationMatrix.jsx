import { useMemo } from "react";

function PrioritizationMatrix({ processos }) {
  const categories = useMemo(() => {
    const now = new Date();
    const urgent = [];
    const important = [];
    const neutral = [];
    const low = [];

    processos.forEach((processo) => {
      const prazo = processo.prazo_final ? new Date(processo.prazo_final) : null;
      const dias = prazo ? Math.ceil((prazo - now) / (1000 * 60 * 60 * 24)) : null;
      const overdue = prazo && dias < 0;
      const highPriority = processo.prioridade === "alta";
      const mediumPriority = processo.prioridade === "media";

      if (highPriority && (overdue || (dias !== null && dias <= 7))) {
        urgent.push(processo);
      } else if (highPriority || (mediumPriority && prazo && dias <= 14)) {
        important.push(processo);
      } else if (mediumPriority) {
        neutral.push(processo);
      } else {
        low.push(processo);
      }
    });

    return { urgent, important, neutral, low };
  }, [processos]);

  const formatCount = (list) => list.length;

  return (
    <section className="panel">
      <header className="panel-header">
        <div>
          <h2>Matriz de Priorização</h2>
          <p>Classifique demandas por urgência e importância para foco estratégico.</p>
        </div>
      </header>
      <div className="matrix-grid">
        <article>
          <h3>Urgente</h3>
          <p>{formatCount(categories.urgent)} processos</p>
          <small>Alta prioridade com prazo iminente ou vencido.</small>
        </article>
        <article>
          <h3>Importante</h3>
          <p>{formatCount(categories.important)} processos</p>
          <small>Alta prioridade ou médio com prazo próximo.</small>
        </article>
        <article>
          <h3>Neutral</h3>
          <p>{formatCount(categories.neutral)} processos</p>
          <small>Processos com prioridade média e prazo mais distante.</small>
        </article>
        <article>
          <h3>Baixa prioridade</h3>
          <p>{formatCount(categories.low)} processos</p>
          <small>Menor urgência; foco em gestão contínua.</small>
        </article>
      </div>
    </section>
  );
}

export default PrioritizationMatrix;
