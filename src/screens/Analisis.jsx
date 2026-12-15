import { etiquetaSituacion, evaluarExpediente } from "../rules/requisitos.js";
import { useExpedita, useProyecto } from "../state.jsx";
import { Pill, formatoTamano } from "../components/ui.jsx";

export default function Analisis() {
  const proyecto = useProyecto();
  const { analizarTodos, analizarUno, adjuntar, ir } = useExpedita();
  if (!proyecto) return null;
  const evaluacion = evaluarExpediente(proyecto);

  function reemplazar(id, event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    adjuntar(id, { nombre: file.name, tamano: file.size });
  }

  let alerta = (
    <div className="alerta neutral">
      <p className="kicker">Resultado</p>
      <h2>Todavía no hay un análisis</h2>
      <p>Al analizar, cada documento adjuntado recibe una revisión simulada. Expedita no abre el archivo ni asegura la aprobación de la DOM.</p>
    </div>
  );
  if (evaluacion.analizado && evaluacion.apto) {
    alerta = (
      <div className="alerta ok">
        <p className="kicker">Resultado</p>
        <h2>Apto para ingresar a la DOM</h2>
        <p>Todos los requisitos de este expediente quedaron aprobados en la revisión simulada. Expedita no asegura la aprobación de la DOM.</p>
      </div>
    );
  } else if (evaluacion.analizado) {
    const partes = [];
    if (evaluacion.faltan.length) partes.push(`${evaluacion.faltan.length} sin documento`);
    if (evaluacion.observados.length) partes.push(`${evaluacion.observados.length} ${evaluacion.observados.length === 1 ? "observado" : "observados"}`);
    if (evaluacion.sinRevisar.length) partes.push(`${evaluacion.sinRevisar.length} sin revisión vigente`);
    alerta = (
      <div className="alerta">
        <p className="kicker">Resultado</p>
        <h2>No apto para ingresar a la DOM</h2>
        <p>Faltan documentos o hay documentos observados. Corrígelos y vuelve a analizar.</p>
        <p>{partes.join(", ")}. Expedita no asegura la aprobación de la DOM.</p>
      </div>
    );
  }

  return (
    <section>
      <header className="cabeza">
        <div>
          <h1>Análisis</h1>
          <p className="intro">La revisión es simulada y se inclina hacia aprobado. Si un documento sale observado, reemplázalo y analízalo otra vez.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={analizarTodos}>
          {evaluacion.analizado ? "Volver a analizar" : "Analizar expediente"}
        </button>
      </header>
      {alerta}
      <div className="resumen">
        <article><strong>{evaluacion.faltan.length}</strong><span>Faltan</span></article>
        <article><strong>{evaluacion.observados.length}</strong><span>Observados</span></article>
        <article><strong>{evaluacion.aprobados.length}</strong><span>Aprobados</span></article>
      </div>
      <div className="lista">
        {evaluacion.filas.map((fila) => (
          <article key={fila.id} className="doc">
            <div>
              <strong>{fila.titulo}</strong>
              <small>{fila.razon}</small>
              {fila.adjunto ? <small>{fila.adjunto.nombre} · {formatoTamano(fila.adjunto.tamano)}</small> : <small>Sin documento</small>}
              {fila.situacion === "observado" ? <p className="observacion">{fila.adjunto.revision.texto}</p> : null}
            </div>
            <div className="doc-acciones">
              <Pill tipo={fila.situacion === "aprobado" ? "ok" : fila.situacion === "observado" ? "pendiente" : fila.situacion === "sin_revisar" ? "file" : "na"}>
                {fila.situacion === "falta" ? "Falta" : etiquetaSituacion(fila.situacion)}
              </Pill>
              {fila.adjunto ? (
                <>
                  <label className="btn btn-ghost file-btn">
                    Reemplazar
                    <span className="sr-only"> {fila.titulo}</span>
                    <input type="file" onChange={(event) => reemplazar(fila.id, event)} />
                  </label>
                  <button type="button" className="btn btn-ghost" onClick={() => analizarUno(fila.id)}>Analizar de nuevo</button>
                </>
              ) : (
                <button type="button" className="btn btn-ghost" onClick={() => ir("requisitos")}>Adjuntar</button>
              )}
            </div>
          </article>
        ))}
      </div>
      <div className="fila-botones">
        <button type="button" className="btn btn-primary" onClick={() => ir("reporte")}>Ver reporte</button>
      </div>
    </section>
  );
}
