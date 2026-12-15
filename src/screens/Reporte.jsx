import { useState } from "react";
import { formatoFecha } from "../components/ui.jsx";
import { etiquetaSituacion, evaluarExpediente, mensajeFamilia, nombreTipo } from "../rules/requisitos.js";
import { useExpedita, useProyecto } from "../state.jsx";

export default function Reporte() {
  const proyecto = useProyecto();
  const { editarMensaje, ir } = useExpedita();
  const [aviso, setAviso] = useState("");
  if (!proyecto) return null;
  const evaluacion = evaluarExpediente(proyecto);
  const pendientes = evaluacion.filas.filter((fila) => fila.situacion !== "aprobado");

  function textoDe(fila) {
    if (Object.prototype.hasOwnProperty.call(proyecto.mensajes, fila.id)) return proyecto.mensajes[fila.id];
    return mensajeFamilia(fila);
  }

  async function copiar(texto) {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(texto);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      const area = document.createElement("textarea");
      area.value = texto;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      area.remove();
    }
    setAviso(ok ? "Mensaje copiado" : "No se pudo copiar. Selecciona el mensaje y cópialo a mano.");
    window.setTimeout(() => setAviso(""), 2600);
  }

  function copiarTodos() {
    const texto = pendientes.map((fila) => textoDe(fila)).filter(Boolean).join("\n\n");
    if (!texto) {
      setAviso("No hay mensajes pendientes para copiar.");
      window.setTimeout(() => setAviso(""), 2600);
      return;
    }
    copiar(texto);
  }

  return (
    <section className="reporte">
      <header className="cabeza">
        <div>
          <h1>Reporte de estado</h1>
          <p className="intro">{proyecto.nombre} · {proyecto.ficha.comuna} · {nombreTipo(proyecto)}</p>
          {proyecto.analizadoEn ? <p className="intro">Fecha del análisis: {formatoFecha(proyecto.analizadoEn)}</p> : null}
        </div>
      </header>
      {!evaluacion.analizado ? (
        <div className="alerta neutral">
          <h2>El reporte sale del último análisis</h2>
          <button type="button" className="btn btn-primary no-print" onClick={() => ir("analisis")}>Ir al análisis</button>
        </div>
      ) : (
        <>
          <div className="reporte-grid">
            {evaluacion.apto ? (
              <div className="alerta ok">
                <p className="kicker">Resultado</p>
                <h2>Apto para ingresar a la DOM</h2>
                <p>La revisión simulada no dejó documentos faltantes ni observados. Expedita no asegura la aprobación de la DOM.</p>
              </div>
            ) : (
              <div className="alerta">
                <p className="kicker">Resultado</p>
                <h2>No apto para ingresar a la DOM</h2>
                <p>Faltan documentos o hay documentos observados. Corrígelos y vuelve a analizar.</p>
                <p>
                  {evaluacion.faltan.length} sin documento, {evaluacion.observados.length} {evaluacion.observados.length === 1 ? "observado" : "observados"}
                  {evaluacion.sinRevisar.length ? `, ${evaluacion.sinRevisar.length} sin revisión vigente` : ""}.
                  {" "}Expedita no asegura la aprobación de la DOM.
                </p>
              </div>
            )}
            <aside className="lado no-print">
              <button type="button" className="btn btn-primary" onClick={() => window.print()}>Exportar reporte</button>
              {pendientes.length ? <button type="button" className="btn btn-ghost" onClick={copiarTodos}>Copiar mensaje</button> : null}
              <button type="button" className="btn btn-ghost" onClick={() => ir("requisitos")}>Volver a los requisitos</button>
              <p className="hint">Se abre la impresión del navegador para imprimir o guardar como PDF. No se envía el expediente a ningún servidor.</p>
            </aside>
          </div>
          <h2 className="sub">Estado de los requisitos</h2>
          <ol className="estado-lista">
            {evaluacion.filas.map((fila) => (
              <li key={fila.id}>
                <strong>{fila.titulo}</strong> — {fila.situacion === "falta" ? "Falta" : etiquetaSituacion(fila.situacion)}
                {fila.situacion === "observado" ? <span> {fila.adjunto.revision.texto}</span> : null}
              </li>
            ))}
          </ol>
          <h2 className="sub">Mensaje para la familia</h2>
          {pendientes.length === 0 ? <p className="hint">No hay mensajes pendientes.</p> : (
            <div className="lista">
              {pendientes.map((fila) => (
                <article key={fila.id} className="doc">
                  <label className="familia">
                    <span>{fila.titulo}</span>
                    <textarea rows={3} value={textoDe(fila)} onChange={(event) => editarMensaje(fila.id, event.target.value)} />
                  </label>
                  <button type="button" className="btn btn-ghost no-print" onClick={() => copiar(textoDe(fila))} aria-label={`Copiar el mensaje para la familia: ${fila.titulo}`}>
                    Copiar
                  </button>
                </article>
              ))}
            </div>
          )}
        </>
      )}
      <p className="aviso-vivo" role="status" aria-live="polite">{aviso}</p>
    </section>
  );
}
