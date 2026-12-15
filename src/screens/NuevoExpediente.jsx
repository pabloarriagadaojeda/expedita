import { useState } from "react";
import { TIPOS } from "../rules/requisitos.js";
import { useExpedita } from "../state.jsx";

export default function NuevoExpediente() {
  const { crear, ir } = useExpedita();
  const [nombre, setNombre] = useState("");
  const [tipo, setTipo] = useState("obra_nueva");
  const [subtipo, setSubtipo] = useState("ley_mono");
  const [error, setError] = useState("");
  const elegido = TIPOS.find((item) => item.id === tipo);

  function enviar(event) {
    event.preventDefault();
    if (!nombre.trim()) {
      setError("Ponle un nombre al expediente.");
      return;
    }
    if (tipo === "regularizacion" && !subtipo) {
      setError("Elige el tipo de regularización.");
      return;
    }
    crear({ nombre, tipo, subtipo });
  }

  return (
    <section>
      <header className="cabeza">
        <div>
          <h1>Nuevo expediente</h1>
          <p className="intro">Primero elige el tipo de proyecto. La ficha de la propiedad viene después, y con ella se arma la lista de documentos.</p>
        </div>
      </header>
      <form className="formulario" onSubmit={enviar}>
        <label className="field wide">
          Nombre del expediente
          <input value={nombre} onChange={(event) => setNombre(event.target.value)} maxLength={140} />
        </label>
        <div className="field wide">
          <span className="solo-label" id="tipo-label">Tipo de proyecto</span>
          <div className="tipos" role="group" aria-labelledby="tipo-label">
            {TIPOS.map((item) => (
              <button key={item.id} type="button" aria-pressed={tipo === item.id} onClick={() => setTipo(item.id)}>
                {item.nombre}
              </button>
            ))}
          </div>
        </div>
        {elegido?.subtipos ? (
          <div className="field wide">
            <span className="solo-label" id="subtipo-label">Tipo de regularización</span>
            <div className="choices" role="group" aria-labelledby="subtipo-label">
              {elegido.subtipos.map((item) => (
                <button key={item.id} type="button" aria-pressed={subtipo === item.id} onClick={() => setSubtipo(item.id)}>
                  {item.nombre}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {error ? <p className="error">{error}</p> : null}
        <div className="fila-botones">
          <button type="button" className="btn btn-ghost" onClick={() => ir("proyectos")}>Volver</button>
          <button type="submit" className="btn btn-primary">Continuar a la ficha</button>
        </div>
      </form>
    </section>
  );
}
