import { useState } from "react";
import { useExpedita } from "../state.jsx";

const PERFILES = [
  {
    id: "arquitecto",
    nombre: "Arquitecto",
    texto: "Arma el expediente, adjunta documentos y revisa si está apto para ingresar a la DOM.",
    demoNombre: "Ana Soto",
    demoCorreo: "ana@estudio.cl",
  },
  {
    id: "propietario",
    nombre: "Propietario",
    texto: "Consulta el estado de tu expediente y lo que todavía falta, sin modificarlo.",
    demoNombre: "Familia Ejemplo",
    demoCorreo: "familia@correo.cl",
  },
];

export default function Ingreso() {
  const { entrar } = useExpedita();
  const [rol, setRol] = useState("arquitecto");
  const perfil = PERFILES.find((item) => item.id === rol);
  const [nombre, setNombre] = useState(perfil.demoNombre);
  const [correo, setCorreo] = useState(perfil.demoCorreo);
  const [error, setError] = useState("");

  function elegir(id) {
    const next = PERFILES.find((item) => item.id === id);
    setRol(id);
    setNombre(next.demoNombre);
    setCorreo(next.demoCorreo);
    setError("");
  }

  function enviar(event) {
    event.preventDefault();
    if (!nombre.trim() || !correo.trim()) {
      setError("Indica tu nombre y tu correo. Cualquier dato abre la demostración.");
      return;
    }
    entrar({ rol, nombre: nombre.trim(), correo: correo.trim() });
  }

  return (
    <section className="ingreso">
      <div>
        <p className="kicker">Expedita · Concepción</p>
        <h1>Prepara el expediente antes de la DOM</h1>
        <p className="lede">
          Autorrevisión para el arquitecto que arma el expediente, y una vista simple para el propietario.
          El ingreso es de demostración: no hay una cuenta real.
        </p>
      </div>
      <form className="tarjeta" onSubmit={enviar}>
        <h2>Entrar</h2>
        <div className="perfiles" role="group" aria-label="Perfil">
          {PERFILES.map((item) => {
            const seleccionado = rol === item.id;
            return (
              <button key={item.id} type="button" className="perfil-btn" aria-pressed={seleccionado} onClick={() => elegir(item.id)}>
                {seleccionado ? <span className="perfil-check" aria-hidden="true">✓</span> : null}
                <span>{item.nombre}</span>
                {seleccionado ? <small>Seleccionado</small> : null}
              </button>
            );
          })}
        </div>
        <p className="hint">{perfil.texto}</p>
        <label>
          Nombre
          <input value={nombre} onChange={(event) => setNombre(event.target.value)} autoComplete="name" />
        </label>
        <label>
          Correo
          <input type="email" value={correo} onChange={(event) => setCorreo(event.target.value)} autoComplete="username" />
        </label>
        {error ? <p className="error">{error}</p> : null}
        <button className="btn btn-primary" type="submit">Entrar</button>
      </form>
    </section>
  );
}
