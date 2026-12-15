/** Revisión simulada. No abre el archivo: solo sortea un resultado. Cerca de 80 % aprobado. */

const OBSERVACIONES = {
  solicitud: [
    "La solicitud no trae la firma del propietario.",
    "Falta la lista numerada de los documentos del expediente.",
  ],
  cip: [
    "El certificado de informaciones previas está vencido.",
    "El certificado no corresponde al rol indicado en la ficha.",
  ],
  plano: [
    "El plano no indica las distancias a los deslindes.",
    "Falta la planta de cubiertas o un corte con las alturas.",
  ],
  eett: [
    "Las especificaciones no describen la materialidad declarada en la ficha.",
    "Falta la partida de acondicionamiento térmico.",
  ],
  declaracion_arquitecto: ["La declaración no indica la norma que la obra declara cumplir."],
  informe_arquitecto: ["El informe no describe el destino ni la superficie de la ficha."],
  factibilidad: ["El certificado sanitario no menciona el alcantarillado."],
  calculo: [
    "La memoria no indica la zona sísmica ni el tipo de suelo.",
    "Faltan los planos de fundaciones.",
  ],
  avaluo: ["El certificado de avalúo no muestra el rol de la ficha."],
  fotografias: ["Las fotos no muestran todos los frentes de lo construido."],
  declaracion_propietario: ["La declaración no está firmada."],
  catastrofe: ["La constancia no identifica el inmueble de la ficha."],
  vivienda_social: ["El documento no acredita el programa de vivienda social."],
  copropietarios: ["El acta no autoriza expresamente esta obra."],
  ine: ["El comprobante de la encuesta de edificación no tiene número de ingreso."],
  seim: ["El certificado SEIM no indica si el proyecto exige IMIV."],
  imiv: ["Falta el comprobante de ingreso del IMIV al SEIM."],
  generica: ["El documento no coincide con los datos de la ficha."],
};

export function revisarDocumento(requisito) {
  if (Math.random() < 0.8) return { estado: "aprobado", texto: "" };
  const pool = OBSERVACIONES[requisito.id] || OBSERVACIONES.generica;
  const texto = pool[Math.floor(Math.random() * pool.length)];
  return { estado: "observado", texto };
}
