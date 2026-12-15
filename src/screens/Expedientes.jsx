import { evaluarExpediente, nombreTipo } from "../rules/requisitos.js";
import { useExpedita } from "../state.jsx";
import { Pill } from "../components/ui.jsx";

function resumen(proyecto) {
  const evaluacion = evaluarExpediente(proyecto);
  if (!evaluacion.analizado) return { tipo: "na", texto: "En preparación" };
  if (evaluacion.apto) return { tipo: "ok", texto: "Apto para ingresar" };
  return { tipo: "pendiente", texto: "No apto para ingresar a la DOM" };
}

export default function Expedientes() {
  const { estado, abrir, ir, eliminar, reiniciar } = useExpedita();

  function limpiar() {
    const ok = window.confirm("¿Volver a los datos de ejemplo? Se borrarán los expedientes creados en este navegador.");
    if (ok) reiniciar();
  }

  return (
    <section>
      <header className="cabeza">
        <div>
          <h1>Expedientes</h1>
          <p className="intro">Cada expediente junta la ficha del proyecto, los documentos y el resultado de la revisión.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => ir("nuevo")}>Nuevo expediente</button>
      </header>
      <div className="lista">
        {estado.proyectos.map((proyecto) => {
          const estadoCard = resumen(proyecto);
          return (
            <article key={proyecto.id} className="doc">
              <div>
                {proyecto.esEjemplo ? <p className="kicker">Proyecto de ejemplo</p> : null}
                <strong>{proyecto.nombre}</strong>
                <small>{nombreTipo(proyecto)} · {proyecto.ficha.direccion || "Sin dirección"} · {proyecto.ficha.comuna}</small>
              </div>
              <div className="doc-acciones">
                <Pill tipo={estadoCard.tipo}>{estadoCard.texto}</Pill>
                <button type="button" className="btn btn-primary" onClick={() => abrir(proyecto.id)}>Abrir</button>
                {proyecto.esEjemplo ? null : (
                  <button type="button" className="btn btn-ghost" onClick={() => eliminar(proyecto.id)}>Quitar</button>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <div className="herramientas">
        <button type="button" className="btn btn-ghost" onClick={limpiar}>Reiniciar datos de ejemplo</button>
        <p className="hint">El avance se guarda en este navegador.</p>
      </div>
    </section>
  );
}
