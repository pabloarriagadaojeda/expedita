export function fichaVacia() {
  return {
    direccion: "",
    comuna: "Concepción",
    rolSii: "",
    propietario: "",
    superficieTerreno: "",
    superficieExistente: "",
    superficieProyectada: "",
    pisos: "1",
    materialidad: "albanileria",
    destino: "vivienda",
    viviendaSocial: false,
    condominio: false,
    seimResultado: "sin_indicar",
  };
}

export function crearEjemplo() {
  return {
    id: "ejemplo",
    esEjemplo: true,
    nombre: "Proyecto de ejemplo — Regularización, calle de ejemplo 120",
    tipo: "regularizacion",
    subtipo: "ley_mono",
    analizadoEn: "2026-12-14T15:00:00.000Z",
    ficha: {
      direccion: "Calle de ejemplo 120",
      comuna: "Concepción",
      rolSii: "1234-56",
      propietario: "Familia Ejemplo",
      superficieTerreno: 180,
      superficieExistente: 62,
      superficieProyectada: 62,
      pisos: 1,
      materialidad: "albanileria",
      destino: "vivienda",
      viviendaSocial: true,
      condominio: false,
      seimResultado: "sin_imiv",
    },
    adjuntos: {
      plano: {
        nombre: "Plano-ejemplo.pdf",
        tamano: 240000,
        revision: { estado: "observado", texto: "El plano no indica las distancias a los deslindes." },
      },
      eett: {
        nombre: "EETT-ejemplo.pdf",
        tamano: 88000,
        revision: { estado: "aprobado", texto: "" },
      },
    },
    mensajes: {},
  };
}

export function estadoInicial() {
  return {
    version: 1,
    session: null,
    screen: "proyectos",
    activeId: "ejemplo",
    detalleId: "ejemplo",
    proyectos: [crearEjemplo()],
  };
}
