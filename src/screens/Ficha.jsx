import { useEffect, useState } from "react";
import { Casilla, Campo, Opciones } from "../components/ui.jsx";
import { DESTINOS, MATERIALIDADES, RESULTADOS_SEIM, advertenciaTipo } from "../rules/requisitos.js";
import { useExpedita, useProyecto } from "../state.jsx";

function aFormulario(ficha) {
  const texto = (value) => (value === null || value === undefined ? "" : String(value));
  return {
    ...ficha,
    superficieTerreno: texto(ficha.superficieTerreno),
    superficieExistente: texto(ficha.superficieExistente),
    superficieProyectada: texto(ficha.superficieProyectada),
    pisos: texto(ficha.pisos || 1),
  };
}

function normalizar(form) {
  const numero = (value) => (value === "" ? "" : Number(value));
  return {
    ...form,
    direccion: form.direccion.trim(),
    comuna: form.comuna.trim(),
    rolSii: form.rolSii.trim(),
    propietario: form.propietario.trim(),
    superficieTerreno: numero(form.superficieTerreno),
    superficieExistente: numero(form.superficieExistente),
    superficieProyectada: numero(form.superficieProyectada),
    pisos: numero(form.pisos),
  };
}

function validar(form, tipo) {
  const errors = {};
  if (!form.direccion.trim()) errors.direccion = "Indica la dirección.";
  if (!form.comuna.trim()) errors.comuna = "Indica la comuna.";
  if (!form.rolSii.trim()) errors.rolSii = "Indica el rol SII.";
  if (!form.propietario.trim()) errors.propietario = "Indica el nombre del propietario.";
  if (!(Number(form.superficieTerreno) > 0)) errors.superficieTerreno = "Indica la superficie del terreno.";
  if (tipo === "obra_nueva") {
    if (!(Number(form.superficieProyectada) > 0)) errors.superficieProyectada = "Indica la superficie proyectada.";
  } else if (!(Number(form.superficieExistente) > 0)) {
    errors.superficieExistente = "Indica la superficie construida existente.";
  }
  if (tipo !== "regularizacion" && tipo !== "obra_nueva" && !(Number(form.superficieProyectada) > 0)) {
    errors.superficieProyectada = "Indica la superficie que se amplía o se interviene.";
  }
  if (tipo === "regularizacion" && form.superficieProyectada !== "" && Number(form.superficieProyectada) < 0) {
    errors.superficieProyectada = "La superficie no puede ser negativa.";
  }
  if (!(Number(form.pisos) >= 1)) errors.pisos = "Indica al menos un piso.";
  if (!form.materialidad) errors.materialidad = "Elige la materialidad.";
  if (!form.destino) errors.destino = "Elige el destino.";
  if (form.viviendaSocial && form.destino !== "vivienda") {
    errors.destino = "La vivienda social solo puede tener destino vivienda.";
  }
  return errors;
}

export default function Ficha() {
  const proyecto = useProyecto();
  const { actualizarFicha, ir } = useExpedita();
  const [form, setForm] = useState(() => (proyecto ? aFormulario(proyecto.ficha) : null));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (proyecto) setForm(aFormulario(proyecto.ficha));
  }, [proyecto?.id]);

  if (!proyecto || !form) {
    return (
      <section>
        <h1>Ficha del proyecto</h1>
        <button type="button" className="btn btn-primary" onClick={() => ir("proyectos")}>Volver a expedientes</button>
      </section>
    );
  }

  function cambiar(parcial) {
    const next = { ...form, ...parcial };
    if (parcial.viviendaSocial) next.destino = "vivienda";
    if (parcial.destino && parcial.destino !== "vivienda") next.viviendaSocial = false;
    setForm(next);
    actualizarFicha(normalizar(next));
  }

  function continuar(event) {
    event.preventDefault();
    const found = validar(form, proyecto.tipo);
    setErrors(found);
    if (Object.keys(found).length) return;
    actualizarFicha(normalizar(form));
    ir("requisitos");
  }

  const aviso = advertenciaTipo({ ...proyecto, ficha: normalizar(form) });
  const input = (id, label, hint) => (
    <Campo id={id} label={label} hint={hint} error={errors[id]}>
      <input
        id={id}
        value={form[id]}
        aria-invalid={Boolean(errors[id])}
        aria-describedby={errors[id] ? `${id}-error` : undefined}
        onChange={(event) => cambiar({ [id]: event.target.value })}
      />
    </Campo>
  );

  return (
    <section>
      <header className="cabeza">
        <div>
          <h1>Ficha del proyecto</h1>
          <p className="intro">Estos datos se completan antes de los documentos. Con ellos Expedita decide qué antecedentes pide el expediente.</p>
        </div>
      </header>
      <form className="formulario" onSubmit={continuar}>
        {input("direccion", "Dirección")}
        {input("comuna", "Comuna")}
        {input("rolSii", "Rol SII")}
        {input("propietario", "Propietario", "El propietario verá este expediente si entra con este nombre.")}
        <Campo id="superficieTerreno" label="Superficie de terreno (m²)" error={errors.superficieTerreno}>
          <input id="superficieTerreno" inputMode="decimal" min="0" value={form.superficieTerreno} onChange={(event) => cambiar({ superficieTerreno: event.target.value })} />
        </Campo>
        <Campo id="superficieExistente" label="Superficie construida existente (m²)" error={errors.superficieExistente}>
          <input id="superficieExistente" inputMode="decimal" min="0" value={form.superficieExistente} onChange={(event) => cambiar({ superficieExistente: event.target.value })} />
        </Campo>
        <Campo id="superficieProyectada" label="Superficie proyectada (m²)" hint="En obra nueva es la superficie nueva. En ampliación, lo que se agrega." error={errors.superficieProyectada}>
          <input id="superficieProyectada" inputMode="decimal" min="0" value={form.superficieProyectada} onChange={(event) => cambiar({ superficieProyectada: event.target.value })} />
        </Campo>
        <Campo id="pisos" label="Número de pisos" error={errors.pisos}>
          <input id="pisos" inputMode="numeric" min="1" value={form.pisos} onChange={(event) => cambiar({ pisos: event.target.value })} />
        </Campo>
        <Opciones label="Materialidad" value={form.materialidad} options={MATERIALIDADES} onChange={(materialidad) => cambiar({ materialidad })} />
        <Opciones
          label="Destino"
          value={form.destino}
          options={form.viviendaSocial ? DESTINOS.filter((item) => item.id === "vivienda") : DESTINOS}
          onChange={(destino) => cambiar({ destino })}
        />
        {form.viviendaSocial ? <p className="hint wide">La vivienda social solo corresponde al destino vivienda. Los otros destinos quedan fuera.</p> : null}
        <Casilla
          label="Es vivienda social (aplica al permiso de ampliación de vivienda social)"
          hint={form.destino === "vivienda" ? "Si está marcada, el expediente pide la acreditación de vivienda social." : "Solo puedes marcarla si el destino es vivienda. No aplica a equipamiento ni a otro destino."}
          checked={form.viviendaSocial}
          disabled={form.destino !== "vivienda"}
          onChange={(viviendaSocial) => cambiar({ viviendaSocial })}
        />
        <Casilla label="Condominio" hint="Si está marcado, el expediente pide la autorización de copropietarios." checked={form.condominio} onChange={(condominio) => cambiar({ condominio })} />
        <Campo id="seim" label="Resultado del certificado SEIM" hint="El SEIM indica si el proyecto debe presentar un IMIV. Si dice que lo exige, se agrega a los requisitos.">
          <select id="seim" value={form.seimResultado} onChange={(event) => cambiar({ seimResultado: event.target.value })}>
            {RESULTADOS_SEIM.map((item) => (
              <option key={item.id} value={item.id}>{item.nombre}</option>
            ))}
          </select>
        </Campo>
        {aviso ? <p className="aviso wide">{aviso}</p> : null}
        <div className="fila-botones wide">
          <button type="submit" className="btn btn-primary">Guardar y ver requisitos</button>
        </div>
      </form>
    </section>
  );
}
