import { useExpedita, useProyecto } from "../state.jsx";
const PASOS = [
  { id: "ficha", nombre: "Ficha" },
  { id: "requisitos", nombre: "Requisitos" },
  { id: "analisis", nombre: "Análisis" },
  { id: "reporte", nombre: "Reporte" },
];

export default function Barra() {
  const { estado, ir, salir } = useExpedita();
  const proyecto = useProyecto();
  const arquitecto = estado.session?.rol === "arquitecto";
  const enExpediente = arquitecto && proyecto && PASOS.some((paso) => paso.id === estado.screen);
  const crumb = enExpediente ? proyecto.nombre : arquitecto ? "Expedientes" : "Tus expedientes";

  return (
    <header className="barra no-print">
      <div className="marca">
        <span className="logo" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="28" height="28">
            <rect width="32" height="32" rx="8" fill="#1f9d62" />
            <path d="M9.5 9.5h8.2l5.3 5.3v8.5a1.7 1.7 0 0 1-1.7 1.7H9.5a1.7 1.7 0 0 1-1.7-1.7v-12a1.7 1.7 0 0 1 1.7-1.7z" fill="none" stroke="#fff" strokeWidth="1.7" />
            <path d="M17.4 9.6v5.2h5.2" fill="none" stroke="#fff" strokeWidth="1.7" />
            <path d="M11.2 19.2l2.3 2.3 5.6-5.8" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </span>
        <div className="marca-texto">
          <strong>expedita</strong>
          <span>{crumb}</span>
        </div>
      </div>
      {enExpediente ? (
        <nav className="pasos" aria-label="Pasos del expediente">
          {PASOS.map((paso) => (
            <button
              key={paso.id}
              type="button"
              aria-current={estado.screen === paso.id ? "step" : undefined}
              onClick={() => ir(paso.id)}
            >
              {paso.nombre}
            </button>
          ))}
        </nav>
      ) : (
        <p className="perfil">{arquitecto ? "Arquitecto" : "Propietario"} · {estado.session?.nombre}</p>
      )}
      <div className="barra-acciones">
        {enExpediente ? (
          <button type="button" className="btn btn-ghost" onClick={() => ir("proyectos")}>
            Expedientes
          </button>
        ) : null}
        <button type="button" className="btn btn-ghost" onClick={salir}>
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}
