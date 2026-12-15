/**
 * Reglas documentales de Expedita.
 *
 * Fuentes consultadas:
 * - OGUC, D.S. 47/1992, art. 5.1.4 (obra menor), 5.1.6 (permiso de obra nueva),
 *   5.1.7 (proyecto de cálculo estructural), 1.5.1 (IMIV) y 5.1.6 N°16.
 * - LGUC, arts. 170 a 174, y Ley 20.958 (aportes al espacio público y SEIM).
 * - Ley 20.898, de regularización de viviendas de autoconstrucción («Ley del Mono»).
 * - Ley 21.442, de copropiedad inmobiliaria.
 *
 * El formulario único de estadísticas de edificación (Encuesta de Edificación del INE)
 * y el certificado SEIM se tratan como documentos ordinarios del expediente.
 * El IMIV entra solo si quien prepara el expediente marca que el SEIM lo exige.
 *
 * Donde el criterio está recortado, el texto de la razón dice «simplificado para prototipo».
 */

export const TIPOS = [
  { id: "obra_nueva", nombre: "Obra nueva" },
  { id: "obra_menor", nombre: "Obra menor" },
  {
    id: "regularizacion",
    nombre: "Regularización",
    subtipos: [
      { id: "ley_mono", nombre: "Ley del Mono / Ley 20.898" },
      { id: "catastrofe", nombre: "Regularización por catástrofe" },
    ],
  },
  { id: "ampliacion_social", nombre: "Permiso de ampliación de vivienda social" },
];

export const MATERIALIDADES = [
  { id: "albanileria", nombre: "Albañilería" },
  { id: "hormigon", nombre: "Hormigón" },
  { id: "madera", nombre: "Madera" },
  { id: "acero", nombre: "Acero" },
  { id: "mixta", nombre: "Mixta" },
];

export const DESTINOS = [
  { id: "vivienda", nombre: "Vivienda" },
  { id: "comercio", nombre: "Comercio" },
  { id: "equipamiento", nombre: "Equipamiento" },
  { id: "otro", nombre: "Otro" },
];

export const RESULTADOS_SEIM = [
  { id: "sin_indicar", nombre: "Aún no indicado" },
  { id: "sin_imiv", nombre: "No exige IMIV" },
  { id: "requiere_imiv", nombre: "Exige IMIV" },
];

const MATERIAL_ESTRUCTURAL = new Set(["hormigon", "acero", "mixta"]);

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function nombreMaterialidad(id) {
  return MATERIALIDADES.find((item) => item.id === id)?.nombre || "sin indicar";
}

export function nombreTipo(proyecto) {
  const tipo = TIPOS.find((item) => item.id === proyecto?.tipo);
  if (!tipo) return "Expediente";
  const sub = tipo.subtipos?.find((item) => item.id === proyecto.subtipo);
  return sub ? `${tipo.nombre} · ${sub.nombre}` : tipo.nombre;
}

/** Superficie edificada que usa la regla de cálculo. Obra nueva mira lo proyectado; ampliación y obra menor suman lo existente. */
export function superficieEdificada(proyecto) {
  const ficha = proyecto?.ficha || {};
  const existente = num(ficha.superficieExistente);
  const proyectada = num(ficha.superficieProyectada);
  if (proyecto?.tipo === "obra_nueva") return proyectada;
  if (proyecto?.tipo === "regularizacion") return Math.max(existente, proyectada);
  return existente + proyectada;
}

/**
 * OGUC art. 5.1.7: hay proyecto de cálculo, salvo obras menores y edificaciones
 * de superficie menor de 100 m² (también clases C-F con ocupación menor de 20 personas,
 * no modeladas aquí), si la obra se ejecuta conforme al Capítulo 6 del Título 5.
 * Simplificado para prototipo: con 2 o más pisos, u hormigón, acero o mixta, la memoria
 * se pide aunque la superficie sea menor de 100 m².
 */
export function requiereCalculo(proyecto) {
  if (!proyecto || proyecto.tipo === "obra_menor") return false;
  const ficha = proyecto.ficha || {};
  const pisos = num(ficha.pisos) || 1;
  if (MATERIAL_ESTRUCTURAL.has(ficha.materialidad) || pisos >= 2) return true;
  return superficieEdificada(proyecto) >= 100;
}

function razonCalculo(proyecto) {
  const ficha = proyecto.ficha || {};
  const superficie = superficieEdificada(proyecto);
  const pisos = num(ficha.pisos) || 1;
  const motivos = [];
  if (superficie >= 100) motivos.push(`la superficie edificada es ${superficie} m²`);
  if (pisos >= 2) motivos.push(`el proyecto tiene ${pisos} pisos`);
  if (MATERIAL_ESTRUCTURAL.has(ficha.materialidad)) {
    motivos.push(`la materialidad es ${nombreMaterialidad(ficha.materialidad).toLowerCase()}`);
  }
  const porque = motivos.length ? motivos.join("; ") : "las características de la ficha lo exigen";
  return `Se pide la memoria de cálculo y los planos de estructura porque ${porque}. La OGUC art. 5.1.7 exime la obra menor y, en principio, la edificación bajo 100 m². Exigir memoria por pisos o por materialidad bajo ese metraje es simplificado para prototipo.`;
}

export function advertenciaTipo(proyecto) {
  const proyectada = num(proyecto?.ficha?.superficieProyectada);
  if (proyecto?.tipo === "obra_menor" && proyectada > 100) {
    return "La OGUC trata como obra menor la ampliación de hasta 100 m². Sobre esa superficie el ingreso suele ser un permiso de ampliación. El listado sigue el tipo que elegiste.";
  }
  return "";
}

export function requisitosDe(proyecto) {
  if (!proyecto?.tipo) return [];
  const ficha = proyecto.ficha || {};
  const tipo = proyecto.tipo;
  const subtipo = proyecto.subtipo;
  const lista = [];
  const agregar = (id, titulo, razon) => lista.push({ id, titulo, razon });

  agregar(
    "solicitud",
    "Solicitud de ingreso a la DOM",
    "La solicitud va firmada por el propietario y el arquitecto. OGUC art. 5.1.6 N°1; en obra menor, art. 5.1.4.",
  );

  if (tipo === "obra_nueva" || tipo === "ampliacion_social" || tipo === "obra_menor") {
    agregar(
      "cip",
      "Certificado de informaciones previas",
      tipo === "obra_menor"
        ? "La obra menor acompaña fotocopia del certificado de informaciones previas. OGUC art. 5.1.4."
        : "El permiso de edificación acompaña el certificado de informaciones previas vigente. OGUC art. 5.1.6 N°2.",
    );
  }

  agregar(
    "plano",
    tipo === "regularizacion" ? "Plano de lo construido" : tipo === "obra_menor" ? "Plano o croquis de la obra" : "Plano de arquitectura",
    tipo === "regularizacion"
      ? "El plano muestra lo ya construido: emplazamiento, plantas y elevaciones. Simplificado para prototipo, a partir de la práctica de regularización y de la Ley 20.898."
      : tipo === "obra_menor"
        ? "La obra menor se grafica con croquis de emplazamiento y un plano de planta y elevaciones. OGUC art. 5.1.4."
        : "Planos de ubicación, emplazamiento, plantas, cortes y elevaciones. OGUC art. 5.1.6 N°7.",
  );

  agregar(
    "eett",
    "Especificaciones técnicas (EETT)",
    tipo === "obra_menor"
      ? "Especificaciones técnicas resumidas de las partidas relevantes. OGUC art. 5.1.4."
      : "Especificaciones de las partidas del proyecto, incluidas seguridad contra incendio y acondicionamiento térmico cuando corresponde. OGUC art. 5.1.6 N°11.",
  );

  if (tipo === "obra_menor") {
    agregar(
      "declaracion_arquitecto",
      "Declaración del arquitecto",
      "El arquitecto declara que la obra menor cumple la LGUC y la OGUC. OGUC art. 5.1.4.",
    );
  } else {
    agregar(
      "informe_arquitecto",
      "Informe del arquitecto",
      tipo === "regularizacion"
        ? "Informe que describe lo que se regulariza. Simplificado para prototipo (Ley 20.898 y práctica de regularización)."
        : "En una vivienda, el arquitecto puede informar el proyecto bajo declaración jurada si no hay revisor independiente. OGUC art. 5.1.6 N°4. Pedirlo siempre en obra nueva y ampliación es simplificado para prototipo.",
    );
  }

  if (tipo === "obra_nueva" || tipo === "ampliacion_social") {
    agregar(
      "factibilidad",
      "Factibilidad de agua potable y alcantarillado",
      "Certificado de la empresa sanitaria, o proyecto aprobado si no hay concesionaria en el sector. OGUC art. 5.1.6 N°6.",
    );
  }

  if (requiereCalculo(proyecto)) {
    agregar("calculo", "Memoria de cálculo y planos de estructura", razonCalculo(proyecto));
  }

  if (tipo === "regularizacion") {
    agregar(
      "avaluo",
      "Certificado de avalúo fiscal",
      "Acredita el rol del Servicio de Impuestos Internos del inmueble. Simplificado para prototipo.",
    );
    agregar(
      "fotografias",
      "Registro fotográfico",
      "Fotos de lo construido para contrastarlas con el plano. Simplificado para prototipo.",
    );
    agregar(
      "declaracion_propietario",
      "Declaración jurada del propietario",
      subtipo === "ley_mono"
        ? "La Ley 20.898 pide la declaración del propietario sobre la vivienda que se regulariza."
        : "Declaración del propietario sobre lo afectado. Simplificado para prototipo.",
    );
  }

  if (tipo === "regularizacion" && subtipo === "catastrofe") {
    agregar(
      "catastrofe",
      "Constancia de catástrofe",
      "Documento municipal o decreto que acredita la emergencia. No reemplaza un artículo único como la Ley 20.898: simplificado para prototipo.",
    );
  }

  if (tipo === "ampliacion_social" || ficha.viviendaSocial) {
    agregar(
      "vivienda_social",
      "Acreditación de vivienda social",
      "Certificado o resolución del programa que acredita la vivienda social. Simplificado para prototipo.",
    );
  }

  if (ficha.condominio) {
    agregar(
      "copropietarios",
      "Autorización de copropietarios",
      "En condominio, la obra sobre bienes comunes o que altera la unidad necesita el acuerdo de la asamblea. Ley 21.442. Simplificado para prototipo.",
    );
  }

  agregar(
    "ine",
    "Certificado de ingreso de la Encuesta de Edificación INE",
    "Corresponde al formulario único de estadísticas de edificación. OGUC art. 5.1.6 N°3. En este prototipo se pide en todos los tipos de expediente: simplificado para prototipo.",
  );

  agregar(
    "seim",
    "Certificado SEIM",
    "Certificado del Sistema de Evaluación de Impacto en la Movilidad. Indica si el proyecto debe presentar un IMIV. Ley 20.958 y OGUC arts. 1.5.1 y 5.1.6 N°16.",
  );

  if (ficha.seimResultado === "requiere_imiv") {
    agregar(
      "imiv",
      "Informe de Mitigación de Impacto Vial (IMIV)",
      "El resultado marcado del certificado SEIM exige IMIV. A la DOM se acompaña su ingreso o la resolución que lo aprueba, según la categoría. OGUC art. 1.5.1.",
    );
  }

  return lista;
}

export function evaluarExpediente(proyecto) {
  const requisitos = requisitosDe(proyecto);
  const filas = requisitos.map((requisito) => {
    const adjunto = proyecto?.adjuntos?.[requisito.id] || null;
    let situacion = "falta";
    if (adjunto?.revision?.estado === "aprobado") situacion = "aprobado";
    else if (adjunto?.revision?.estado === "observado") situacion = "observado";
    else if (adjunto) situacion = "sin_revisar";
    return { ...requisito, adjunto, situacion };
  });
  const analizado = Boolean(proyecto?.analizadoEn);
  const apto = analizado && filas.length > 0 && filas.every((fila) => fila.situacion === "aprobado");
  return {
    filas,
    analizado,
    apto,
    faltan: filas.filter((fila) => fila.situacion === "falta"),
    observados: filas.filter((fila) => fila.situacion === "observado"),
    sinRevisar: filas.filter((fila) => fila.situacion === "sin_revisar"),
    aprobados: filas.filter((fila) => fila.situacion === "aprobado"),
  };
}

const MENSAJES = {
  solicitud: "Falta la solicitud firmada para poder ingresar el expediente a la municipalidad.",
  cip: "Falta el certificado de informaciones previas del terreno.",
  plano: "Hay que corregir o completar el plano antes de entrar a la municipalidad.",
  eett: "Faltan las especificaciones técnicas del proyecto.",
  declaracion_arquitecto: "Falta la declaración del arquitecto sobre la obra.",
  informe_arquitecto: "Falta el informe del arquitecto.",
  factibilidad: "Falta el certificado de agua y alcantarillado.",
  calculo: "Falta la memoria de cálculo de la estructura.",
  avaluo: "Falta el certificado de avalúo del inmueble.",
  fotografias: "Faltan las fotos de lo que está construido.",
  declaracion_propietario: "Falta la declaración del propietario.",
  catastrofe: "Falta el documento que acredita la catástrofe.",
  vivienda_social: "Falta el documento que acredita que la vivienda es social.",
  copropietarios: "En el condominio falta la autorización de los copropietarios.",
  ine: "Falta el comprobante de ingreso de la encuesta de edificación.",
  seim: "Falta el certificado de movilidad (SEIM).",
  imiv: "El certificado de movilidad pidió un informe de impacto vial y todavía no está.",
};

export function mensajeFamilia(fila) {
  if (!fila || fila.situacion === "aprobado") return "";
  if (fila.situacion === "observado" && fila.adjunto?.revision?.texto) {
    return `Hay una observación en «${fila.titulo}». ${fila.adjunto.revision.texto}`;
  }
  if (fila.situacion === "sin_revisar") {
    return `«${fila.titulo}» está adjuntado, pero todavía no tiene una revisión vigente.`;
  }
  return MENSAJES[fila.id] || `Falta resolver «${fila.titulo}» antes de ingresar el expediente.`;
}

export function etiquetaSituacion(situacion) {
  if (situacion === "aprobado") return "Aprobado";
  if (situacion === "observado") return "Observado";
  if (situacion === "sin_revisar") return "Sin revisar";
  return "Falta";
}
