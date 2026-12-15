import { formatoTamano, Pill } from "../components/ui.jsx";
import { advertenciaTipo, etiquetaSituacion, requisitosDe } from "../rules/requisitos.js";
import { useExpedita, useProyecto } from "../state.jsx";

export default function Requisitos() {
  const proyecto = useProyecto();
  const { adjuntar, quitar, ir } = useExpedita();
  if (!proyecto) return null;
  const requisitos = requisitosDe(proyecto);
  const aviso = advertenciaTipo(proyecto);

  function tomarArchivo(id, event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    adjuntar(id, { nombre: file.name, tamano: file.size });
  }

  function simular(id) {
    const kb = 80 + Math.floor(Math.random() * 240);
    adjuntar(id, { nombre: `ejemplo-${id}.pdf`, tamano: kb * 1024 });
  }

  return (
    <section>
      <header className="cabeza">
        <div>
          <h1>Requisitos del expediente</h1>
          <p className="intro">
            La lista sale de la ficha y del tipo de proyecto. Puedes elegir un archivo —solo se guardan el nombre y el tamaño— o simular el adjunto.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => ir("analisis")}>Ir al análisis</button>
      </header>
      {aviso ? <p className="aviso">{aviso}</p> : null}
      <div className="lista">
        {requisitos.map((requisito) => {
          const adjunto = proyecto.adjuntos[requisito.id];
          const situacion = adjunto?.revision?.estado || (adjunto ? "sin_revisar" : "falta");
          return (
            <article key={requisito.id} className="doc">
              <div>
                <strong>{requisito.titulo}</strong>
                <small>{requisito.razon}</small>
                {adjunto ? <small>{adjunto.nombre} · {formatoTamano(adjunto.tamano)}</small> : null}
              </div>
              <div className="doc-acciones">
                <Pill tipo={situacion === "aprobado" ? "ok" : situacion === "observado" ? "pendiente" : situacion === "sin_revisar" ? "file" : "na"}>
                  {adjunto ? (adjunto.revision ? etiquetaSituacion(adjunto.revision.estado) : "Adjuntado") : "Sin documento"}
                </Pill>
                <label className="btn btn-ghost file-btn">
                  {adjunto ? "Reemplazar" : "Adjuntar documento"}
                  <span className="sr-only"> {requisito.titulo}</span>
                  <input type="file" onChange={(event) => tomarArchivo(requisito.id, event)} />
                </label>
                <button type="button" className="btn btn-ghost" onClick={() => simular(requisito.id)}>Simular adjunto</button>
                {adjunto ? (
                  <button type="button" className="btn btn-ghost" onClick={() => quitar(requisito.id)} aria-label={`Quitar documento: ${requisito.titulo}`}>
                    Quitar documento
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
