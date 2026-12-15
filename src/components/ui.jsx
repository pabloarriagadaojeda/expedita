export function formatoTamano(bytes) {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1).replace(".", ",")} MB`;
}

export function formatoFecha(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-CL", { dateStyle: "long", timeStyle: "short" }).format(date);
}

export function Campo({ id, label, hint, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint ? <small>{hint}</small> : null}
      {error ? <small className="error" id={`${id}-error`}>{error}</small> : null}
    </div>
  );
}

export function Opciones({ label, value, options, onChange }) {
  const id = `op-${label.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <div className="field wide">
      <span className="solo-label" id={id}>{label}</span>
      <div className="choices" role="group" aria-labelledby={id}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
          >
            {option.nombre}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Casilla({ label, hint, checked, onChange, disabled }) {
  return (
    <label className={`switch${disabled ? " is-disabled" : ""}`}>
      <span>
        <strong>{label}</strong>
        {hint ? <small>{hint}</small> : null}
      </span>
      <input type="checkbox" checked={Boolean(checked)} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}

export function Pill({ tipo, children }) {
  return <span className={`pill ${tipo || ""}`}>{children}</span>;
}
