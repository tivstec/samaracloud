function ProcessList({ processos, onSelectProcess }) {
  if (processos.length === 0) {
    return <p>Nenhum processo encontrado.</p>;
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Nº Processo</th>
          <th>Cliente</th>
          <th>Área</th>
          <th>Fase</th>
          <th>Status</th>
          <th>Prazo</th>
        </tr>
      </thead>
      <tbody>
        {processos.map((processo) => (
          <tr key={processo.id} onClick={() => onSelectProcess(processo.id)} className="clickable-row">
            <td>{processo.numero}</td>
            <td>{processo.cliente}</td>
            <td>{processo.area}</td>
            <td>{processo.fase}</td>
            <td>{processo.status}</td>
            <td>{processo.prazo_final || "-"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default ProcessList;
