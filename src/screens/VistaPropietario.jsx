import { formatoFecha, Pill } from "../components/ui.jsx";
import { etiquetaSituacion, evaluarExpediente, mensajeFamilia, nombreTipo } from "../rules/requisitos.js";
import { useExpedita } from "../state.jsx";

function visibles(session, proyectos) {
  const nombre = session.nombre.trim().toLowerCase();
  const propios = proyectos.filter((proyecto) => {
    const dueno = (proyecto.ficha.propietario || "").trim().toLowerCase();
    return dueno && (dueno.includes(nombre) || nombre.includes(dueno));
  });
  if (propios.length) return { lista: propios, aviso: "" };
  return {
    lista: proyectos.filter((proyecto) => proyecto.esEjemplo),
    aviso: "No hay expedientes a tu nombre. Se muestra el proyecto de ejemplo.",
  };
}

function estadoDe(proyecto) {
  const evaluacion = evaluarExpediente(proyecto);
  if (!evaluacion.analizado) return { tipo: "na", texto: "En preparación" };
  if (evaluacion.apto) return { tipo: "ok", texto: "Apto para ingresar" };
  return { tipo: "pendiente", texto: "No apto para ingresar a la DOM" };
}

export default function VistaPropietario() {
  const { estado, verDetalle, ir } = useExpedita();
  const { lista, aviso } = visibles(estado.session, estado.proyectos);

  if (estado.screen === "detalle") {
    const proyecto = estado.proyectos.find((item) => item.id === estado.detalleId) || lista[0];
    if (!proyecto) return null;
    const evaluacion = evaluarExpediente(proyecto);
    const pendientes = evaluacion.filas.filter((fila) => fila.situacion !== "aprobado");
    const pill = estadoDe(proyecto);
    return (
      <section>
        <header className="cabeza">
          <div>
            {proyecto.esEjemplo ? <p className="kicker">Proyecto de ejemplo</p> : null}
            <h1>{proyecto.nombre}</h1>
            <p className="intro">{nombreTipo(proyecto)} · {proyecto.ficha.direccion}, {proyecto.ficha.comuna}</p>
            {proyecto.analizadoEn ? <p className="intro">Fecha del análisis: {formatoFecha(proyecto.analizadoEn)}</p> : null}
          </div>
          <button type="button" className="btn btn-ghost" onClick={() => ir("propietario")}>Volver</button>
        </header>
        <div className={evaluacion.apto ? "alerta ok" : evaluacion.analizado ? "alerta" : "alerta neutral"}>
          <p className="kicker">Estado</p>
          <h2>{evaluacion.analizado ? (evaluacion.apto ? "Apto para ingresar a la DOM" : "No apto para ingresar a la DOM") : "En preparación"}</h2>
          {evaluacion.analizado && !evaluacion.apto ? <p>Faltan documentos o hay documentos observados. Corrígelos y vuelve a analizar.</p> : null}
          <p>Esta vista es de consulta. El arquitecto es quien adjunta documentos y vuelve a analizar. Expedita no asegura la aprobación de la DOM.</p>
        </div>
        <h2 className="sub">Lo que falta</h2>
        {pendientes.length === 0 ? <p className="hint">No hay documentos pendientes en el último análisis.</p> : (
          <div className="lista">
            {pendientes.map((fila) => (
              <article key={fila.id} className="doc">
                <div>
                  <strong>{fila.titulo}</strong>
                  <small>{mensajeFamilia(fila)}</small>
                </div>
                <Pill tipo={pill.tipo === "ok" ? "ok" : fila.situacion === "observado" ? "pendiente" : "na"}>
                  {fila.situacion === "falta" ? "Falta" : etiquetaSituacion(fila.situacion)}
                </Pill>
              </article>
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <section>
      <header className="cabeza">
        <div>
          <h1>Tus expedientes</h1>
          <p className="intro">Puedes ver el estado y lo que falta. No puedes modificar el expediente.</p>
        </div>
      </header>
      {aviso ? <p className="aviso">{aviso}</p> : null}
      <div className="lista">
        {lista.map((proyecto) => {
          const pill = estadoDe(proyecto);
          const evaluacion = evaluarExpediente(proyecto);
          const pendientes = evaluacion.filas.filter((fila) => fila.situacion !== "aprobado");
          return (
            <article key={proyecto.id} className="doc">
              <div>
                {proyecto.esEjemplo ? <p className="kicker">Proyecto de ejemplo</p> : null}
                <strong>{proyecto.nombre}</strong>
                <small>{nombreTipo(proyecto)} · {proyecto.ficha.direccion}</small>
                <small>{pendientes.length ? `${pendientes.length} puntos pendientes` : "Sin pendientes en el último análisis"}</small>
              </div>
              <div className="doc-acciones">
                <Pill tipo={pill.tipo}>{pill.texto}</Pill>
                <button type="button" className="btn btn-primary" onClick={() => verDetalle(proyecto.id)}>Ver estado</button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
