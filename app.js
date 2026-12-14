const STEPS = [
  { id: 2, name: "Documentos" },
  { id: 3, name: "Proyecto" },
  { id: 4, name: "Análisis" },
  { id: 5, name: "Reporte" },
];

const STORAGE_KEY = "expedita-caso-demo-v1";
const MOTIVOS = ["Venta con crédito hipotecario", "Otro"];

function createFiles() {
  return {
    plano: { label: "Plano de arquitectura", example: "Plano-planta.pdf", file: "Plano-planta.pdf", uploaded: true, formatOk: false, size: null },
    eett: { label: "Especificaciones técnicas (EETT)", example: "EETT-ampliacion.pdf", file: "EETT-ampliacion.pdf", uploaded: true, size: null },
    vecino: { label: "Autorización del vecino", example: "Autorizacion-vecino.pdf", file: "Autorizacion-vecino.pdf", uploaded: false, size: null },
    ine: { label: "Certificado de recepción del formulario INE", example: "Certificado-INE.pdf", file: "Certificado-INE.pdf", uploaded: false, size: null },
    seim: { label: "Certificado SEIM de impacto vial", example: "Certificado-SEIM.pdf", file: "Certificado-SEIM.pdf", uploaded: false, size: null },
    copro: { label: "Autorización de copropietarios", example: "Autorizacion-copropietarios.pdf", file: "Autorizacion-copropietarios.pdf", uploaded: false, size: null },
  };
}

function createInitialState() {
  return {
    loggedIn: false,
    screen: 1,
    analyzing: false,
    analyzed: false,
    analyzedAt: null,
    projectName: "Regularización, calle de ejemplo 120",
    comuna: "Concepción",
    tramite: "Regularización de ampliación de vivienda",
    motivo: "Venta con crédito hipotecario",
    condominio: false,
    adosamiento: true,
    certificado: "ine",
    files: createFiles(),
    familyEdits: {},
  };
}

const state = createInitialState();
let sessionToken = 0;
let toastTimer = 0;

const workspace = document.querySelector("#workspace");
const steps = document.querySelector("#steps");
const nextButton = document.querySelector("#next");
const logoutButton = document.querySelector("#logout");
const crumb = document.querySelector("#crumb");
const toast = document.querySelector("#toast");
const printReport = document.querySelector("#print-report");

function findings() {
  const plano = state.files.plano;
  const certId = state.certificado === "seim" ? "seim" : "ine";
  const cert = state.files[certId];
  const items = [
    {
      id: "vecino",
      title: "Autorización de vecino por adosamiento",
      status: !state.adosamiento ? "na" : state.files.vecino.uploaded ? "listo" : "pendiente",
      detail: !state.adosamiento
        ? "La ficha del proyecto indica que no se supera el porcentaje de adosamiento."
        : state.files.vecino.uploaded
          ? "El documento está adjuntado."
          : "El proyecto supera el adosamiento y el documento no está en el expediente.",
      action: "Conseguir la firma del vecino y adjuntarla antes de ingresar.",
      family: "Necesitamos que el vecino firme para poder ingresar la regularización.",
    },
    {
      id: certId,
      title: cert.label,
      status: cert.uploaded ? "listo" : "pendiente",
      detail: cert.uploaded
        ? "El certificado que corresponde a este proyecto está adjuntado."
        : state.certificado === "seim"
          ? "La ficha del proyecto pide el certificado SEIM. El formulario INE no reemplaza ese certificado."
          : "La ficha del proyecto pide el formulario INE. El certificado SEIM no corresponde.",
      action: state.certificado === "seim"
        ? "Adjuntar el certificado SEIM de impacto vial."
        : "Adjuntar el certificado de recepción del formulario INE.",
      family: "Este certificado es necesario para seguir con la venta con crédito.",
    },
    {
      id: "formato",
      title: "Formato de los documentos",
      status: !plano.uploaded ? "pendiente" : plano.formatOk ? "listo" : "pendiente",
      detail: !plano.uploaded
        ? "Falta el plano de arquitectura."
        : plano.formatOk
          ? "El plano adjuntado está en tamaño oficio y reserva la firma digital."
          : `${plano.file} está adjuntado, pero no está en tamaño oficio o no deja margen para la firma digital.`,
      action: "Dejar el plano en tamaño oficio y reservar el espacio de firma digital.",
      family: "Hay que corregir el formato de los papeles antes de entrar a la municipalidad.",
    },
    {
      id: "eett",
      title: "Especificaciones técnicas (EETT)",
      status: state.files.eett.uploaded ? "listo" : "pendiente",
      detail: state.files.eett.uploaded
        ? "Las modificaciones del proyecto están en el documento adjuntado."
        : "Falta el documento de especificaciones técnicas.",
      action: "Incorporar las modificaciones del proyecto en las EETT y adjuntarlas.",
      family: "Falta actualizar un documento técnico del expediente.",
    },
    {
      id: "copro",
      title: "Autorización de copropietarios",
      status: !state.condominio ? "na" : state.files.copro.uploaded ? "listo" : "pendiente",
      detail: !state.condominio
        ? "El inmueble no está en condominio, así que este documento no se pide."
        : state.files.copro.uploaded
          ? "El documento está adjuntado."
          : "El proyecto está en condominio y falta la autorización.",
      action: "Adjuntar la autorización de los copropietarios.",
      family: "En un condominio hace falta la autorización de los copropietarios.",
    },
  ];
  return items;
}

function counts(items) {
  return {
    pending: items.filter((item) => item.status === "pendiente"),
    ready: items.filter((item) => item.status === "listo"),
    skipped: items.filter((item) => item.status === "na"),
  };
}

function statusLabel(status) {
  if (status === "listo") return "Listo";
  if (status === "pendiente") return "Pendiente";
  return "No aplica";
}

function familyText(item) {
  if (Object.prototype.hasOwnProperty.call(state.familyEdits, item.id)) return state.familyEdits[item.id];
  return item.family;
}

function formatSize(bytes) {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1).replace(".", ",")} MB`;
}

function formatWhen(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-CL", { dateStyle: "long", timeStyle: "short" }).format(date);
}

function fileRow(id) {
  const file = state.files[id];
  const formatIssue = id === "plano" && file.uploaded && !file.formatOk;
  const klass = formatIssue ? "warn" : file.uploaded ? "ok" : "";
  const size = file.uploaded && file.size != null ? ` · ${formatSize(file.size)}` : "";
  const detail = !file.uploaded ? "" : formatIssue ? `${file.file}${size} · el formato no cumple` : `${file.file}${size}`;
  const fix = formatIssue
    ? `<button class="btn btn-ghost" type="button" data-action="fix-format">Corregir formato</button>`
    : "";
  const remove = file.uploaded
    ? `<button class="btn btn-ghost" type="button" data-action="detach" data-id="${id}" aria-label="Quitar documento: ${escapeAttr(file.label)}">Quitar documento</button>`
    : "";
  const attach = file.uploaded
    ? ""
    : `<label class="btn btn-ghost file-btn">Adjuntar documento<span class="visually-hidden"> para ${escapeText(file.label)}</span><input type="file" data-file="${id}"></label><button class="btn btn-ghost" type="button" data-action="attach" data-id="${id}" aria-label="Adjuntar ejemplo de ${escapeAttr(file.label)}">Adjuntar ejemplo</button>`;
  const detailHtml = detail ? `<small>${escapeText(detail)}</small>` : "";
  return `<article class="doc ${klass}"><div class="doc-main"><strong>${escapeText(file.label)}</strong>${detailHtml}</div><div class="doc-actions"><span class="pill ${file.uploaded ? "file" : "na"}">${file.uploaded ? "Adjuntado" : "Sin documento"}</span>${fix}${remove}${attach}</div></article>`;
}

function choiceButton(action, value, label, pressed) {
  return `<button type="button" data-action="${action}" data-value="${escapeAttr(value)}" aria-pressed="${pressed ? "true" : "false"}">${escapeText(label)}</button>`;
}

function screenLogin() {
  return `<section class="login">
    <div>
      <p class="kicker">Expedita · Concepción</p>
      <h1>Revisa el expediente antes de la DOM</h1>
      <p class="lede">Autorrevisión para arquitectos que preparan el expediente antes de ingresarlo a la Dirección de Obras Municipales.</p>
    </div>
    <form class="login-card" id="login-form">
      <h2>Iniciar sesión</h2>
      <p class="hint">Cualquier correo abre el caso demo.</p>
      <label>Correo<input type="email" value="arquitecto@estudio.cl" autocomplete="username"></label>
      <label>Contraseña<input type="password" value="demo" autocomplete="current-password"></label>
      <button class="btn btn-primary" type="submit">Entrar</button>
    </form>
  </section>`;
}

function screenDocs() {
  return `<header class="page-head"><div><h1>Documentos del expediente</h1><p class="intro">Adjunta los documentos del expediente. Puedes elegir un archivo de tu equipo —solo se registra el nombre y el tamaño; no se sube ni se lee el PDF— o usar «Adjuntar ejemplo».</p></div></header>
    <div class="list">
      ${fileRow("plano")}
      ${fileRow("eett")}
      ${fileRow("vecino")}
      ${fileRow("ine")}
      ${fileRow("seim")}
      ${fileRow("copro")}
    </div>`;
}

function screenProject() {
  const venta = state.motivo.startsWith("Venta");
  return `<header class="page-head"><div><h1>Ficha del proyecto</h1><p class="intro">Estos datos definen qué documentos exige el expediente.</p></div></header>
    <form class="form-grid">
      <label class="field wide">Nombre del proyecto<input data-field="projectName" value="${escapeAttr(state.projectName)}" maxlength="160" autocomplete="off"></label>
      <div class="field"><span class="field-label">Comuna</span><p class="field-value">${escapeText(state.comuna)}</p></div>
      <div class="field"><span class="field-label">Tipo de ingreso</span><p class="field-value">${escapeText(state.tramite)}</p></div>
      <div class="field wide"><span class="field-label" id="motivo-label">Motivo</span><div class="choice-row" role="group" aria-labelledby="motivo-label">${choiceButton("motivo", MOTIVOS[0], MOTIVOS[0], venta)}${choiceButton("motivo", MOTIVOS[1], MOTIVOS[1], state.motivo === "Otro")}</div></div>
      <label class="field switch"><span><strong>Condominio</strong><small>Si está activo, el análisis pide la autorización de copropietarios.</small></span><input data-field="condominio" type="checkbox" ${state.condominio ? "checked" : ""}></label>
      <label class="field switch"><span><strong>Supera el porcentaje de adosamiento</strong><small>Si está activo, el análisis pide la autorización del vecino.</small></span><input data-field="adosamiento" type="checkbox" ${state.adosamiento ? "checked" : ""}></label>
      <div class="field wide"><span class="field-label" id="cert-label">Certificado que corresponde</span><div class="choice-row" role="group" aria-labelledby="cert-label">${choiceButton("cert", "ine", "Formulario INE", state.certificado === "ine")}${choiceButton("cert", "seim", "Certificado SEIM", state.certificado === "seim")}</div></div>
    </form>`;
}

function screenAnalysis() {
  if (state.analyzing) {
    return `<header class="page-head"><div><h1>Análisis</h1><p class="intro">Cruzando los documentos adjuntados con la ficha del proyecto.</p></div></header><section class="working"><h2>Revisando el expediente…</h2><p class="help">Esto es una espera simulada. Expedita no abre los PDF ni interpreta el plano.</p></section>`;
  }
  if (!state.analyzed) {
    return `<header class="page-head"><div><h1>Análisis</h1><p class="intro">Cuando el expediente y la ficha del proyecto están listos, Expedita marca qué falta, qué está y qué no aplica.</p></div><button class="btn btn-primary" type="button" data-action="analyze">Analizar expediente</button></header><section class="working"><h2>${escapeText(state.projectName)}</h2><p class="help">${escapeText(state.comuna)} · ${escapeText(state.tramite)} · ${escapeText(state.motivo)}</p></section>`;
  }
  const items = findings();
  const { pending, ready, skipped } = counts(items);
  const rows = items.map((item) => `<article class="finding"><div class="finding-top"><strong>${escapeText(item.title)}</strong><span class="pill ${item.status}">${statusLabel(item.status)}</span></div><p>${escapeText(item.detail)}</p></article>`).join("");
  return `<header class="page-head"><div><h1>Análisis</h1><p class="intro">Resultado del cruce entre los documentos y la ficha del proyecto. Si cambias un documento o la ficha, hay que analizar de nuevo.</p></div><button class="btn btn-ghost" type="button" data-action="analyze">Volver a analizar</button></header>
    <div class="summary"><article><strong>${pending.length}</strong><span>Pendientes</span></article><article><strong>${ready.length}</strong><span>Listos</span></article><article><strong>${skipped.length}</strong><span>No aplican</span></article></div>
    <div class="findings">${rows}</div>`;
}

function screenReport() {
  const closed = `<p class="end-note">Último paso del recorrido: Siguiente está deshabilitado porque el reporte cierra el caso.</p>`;
  if (!state.analyzed) {
    return `<header class="page-head"><div><h1>Reporte de estado</h1><p class="intro">El reporte sale del último análisis.</p>${closed}</div><button class="btn btn-primary" type="button" data-action="goto" data-screen="4">Ir al análisis</button></header>`;
  }
  const items = findings();
  const { pending, ready, skipped } = counts(items);
  const blocked = pending.length > 0;
  const when = state.analyzedAt ? ` · Análisis del ${escapeText(formatWhen(state.analyzedAt))}` : "";
  const banner = blocked
    ? `<div class="alert"><span class="label">Recomendación</span><h2>No ingresar todavía</h2><p class="help">${ready.length + skipped.length} requisitos listos o que no aplican, ${pending.length} pendientes. Si ingresas hoy, el expediente puede volver por documentos o por formato. Expedita no asegura la aprobación de la DOM.</p></div>`
    : `<div class="alert ok"><span class="label">Recomendación</span><h2>Listo para una revisión final</h2><p class="help">El cruce documental no tiene pendientes. La DOM sigue siendo quien resuelve el ingreso. Expedita no asegura la aprobación.</p></div>`;
  const copyAll = blocked
    ? `<button class="btn btn-ghost" type="button" data-action="copy-all">Copiar mensaje</button>`
    : "";
  const fixes = pending.map((item, index) => `<article class="fix"><strong>${index + 1}. ${escapeText(item.title)}</strong><p>Acción: ${escapeText(item.action)}</p><label class="family-edit"><span>Mensaje para la familia</span><textarea data-family="${escapeAttr(item.id)}" rows="2">${escapeText(familyText(item))}</textarea></label><button class="btn btn-ghost" type="button" data-action="copy-one" data-id="${escapeAttr(item.id)}" aria-label="Copiar el mensaje para la familia: ${escapeAttr(item.title)}">Copiar</button></article>`).join("");
  return `<header class="page-head"><div><h1>Reporte de estado</h1><p class="intro">${escapeText(state.projectName)} · ${escapeText(state.comuna)}${when}</p>${closed}</div></header>
    <div class="report">${banner}<aside class="side-card"><button class="btn btn-primary" type="button" data-action="export">Exportar reporte</button>${copyAll}<button class="btn btn-ghost" type="button" data-action="goto" data-screen="2">Volver a los documentos</button><p class="hint">Se abre la impresión del navegador para imprimir o guardar como PDF. No se envía el expediente a ningún servidor.</p></aside></div>
    ${fixes ? `<div class="fixes">${fixes}</div>` : ""}`;
}

function escapeText(value) {
  return String(value).replace(/[&<>]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[char]));
}
function escapeAttr(value) {
  return escapeText(value).replace(/"/g, "&quot;");
}

function recommendationCopy(pending, ready, skipped) {
  const blocked = pending.length > 0;
  return {
    blocked,
    title: blocked ? "No ingresar todavía" : "Listo para una revisión final",
    summary: blocked
      ? `${ready.length + skipped.length} requisitos listos o que no aplican, ${pending.length} pendientes. Si ingresas hoy, el expediente puede volver por documentos o por formato.`
      : "El cruce documental no tiene pendientes. La DOM sigue siendo quien resuelve el ingreso.",
  };
}

function renderPrint() {
  if (!state.loggedIn || !state.analyzed) {
    printReport.innerHTML = "";
    return;
  }
  const items = findings();
  const { pending, ready, skipped } = counts(items);
  const copy = recommendationCopy(pending, ready, skipped);
  const when = state.analyzedAt ? formatWhen(state.analyzedAt) : "";
  const rows = items.map((item) => `<li><strong>${escapeText(item.title)}</strong> — ${statusLabel(item.status)}<p>${escapeText(item.detail)}</p></li>`).join("");
  const messages = pending.length
    ? pending.map((item) => `<li><strong>${escapeText(item.title)}</strong><p>${escapeText(familyText(item))}</p></li>`).join("")
    : "<li>No hay mensajes pendientes.</li>";
  printReport.innerHTML = `<p class="print-brand">expedita</p><h1>Reporte de estado</h1><p class="print-meta">${escapeText(state.projectName)} · ${escapeText(state.comuna)}</p><p class="print-meta">${escapeText(state.tramite)} · ${escapeText(state.motivo)}</p>${when ? `<p class="print-meta">Fecha del análisis: ${escapeText(when)}</p>` : ""}<section class="print-banner"><p class="print-kicker">Recomendación</p><h2>${copy.title}</h2><p>${escapeText(copy.summary)} Expedita no asegura la aprobación de la DOM.</p></section><h2>Estado de los requisitos</h2><ol class="print-reqs">${rows}</ol><h2>Mensajes para la familia</h2><ol class="print-family">${messages}</ol><p class="print-foot">Expedita no reemplaza a la DOM ni al arquitecto responsable. No verifica la línea de edificación, los distanciamientos ni el cálculo, y no asegura la aprobación del expediente.</p>`;
}

function persist() {
  try {
    const files = {};
    Object.keys(state.files).forEach((id) => {
      const file = state.files[id];
      files[id] = {
        file: file.file,
        uploaded: file.uploaded === true,
        formatOk: file.formatOk === true,
        size: typeof file.size === "number" ? file.size : null,
      };
    });
    const payload = {
      version: 1,
      loggedIn: state.loggedIn === true,
      screen: state.screen,
      analyzed: state.analyzed === true,
      analyzedAt: state.analyzedAt,
      projectName: state.projectName,
      comuna: state.comuna,
      tramite: state.tramite,
      motivo: state.motivo,
      condominio: state.condominio === true,
      adosamiento: state.adosamiento === true,
      certificado: state.certificado,
      files,
      familyEdits: state.familyEdits,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    /* Si el navegador bloquea el almacenamiento, el caso sigue en memoria. */
  }
}

function restore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return;
    state.loggedIn = data.loggedIn === true;
    const screen = Number(data.screen);
    state.screen = screen >= 1 && screen <= 5 ? screen : 1;
    state.analyzed = data.analyzed === true;
    state.analyzing = false;
    state.analyzedAt = typeof data.analyzedAt === "string" ? data.analyzedAt : null;
    if (typeof data.projectName === "string") state.projectName = data.projectName.slice(0, 160);
    if (typeof data.comuna === "string" && data.comuna) state.comuna = data.comuna.slice(0, 80);
    if (typeof data.tramite === "string" && data.tramite) state.tramite = data.tramite.slice(0, 120);
    if (data.motivo === "Otro" || (typeof data.motivo === "string" && data.motivo.startsWith("Venta"))) state.motivo = data.motivo.startsWith("Venta") ? MOTIVOS[0] : "Otro";
    state.condominio = data.condominio === true;
    state.adosamiento = data.adosamiento === true;
    state.certificado = data.certificado === "seim" ? "seim" : "ine";
    if (data.files && typeof data.files === "object") {
      Object.keys(state.files).forEach((id) => {
        const saved = data.files[id];
        if (!saved || typeof saved !== "object") return;
        const slot = state.files[id];
        slot.uploaded = saved.uploaded === true;
        if (typeof saved.file === "string" && saved.file) slot.file = saved.file.slice(0, 180);
        if (id === "plano") slot.formatOk = saved.formatOk === true;
        slot.size = typeof saved.size === "number" && saved.size >= 0 ? saved.size : null;
        if (!slot.uploaded) {
          slot.file = slot.example;
          slot.size = null;
          if (id === "plano") slot.formatOk = false;
        }
      });
    }
    state.familyEdits = {};
    if (data.familyEdits && typeof data.familyEdits === "object") {
      Object.keys(data.familyEdits).forEach((id) => {
        if (typeof data.familyEdits[id] === "string") state.familyEdits[id] = data.familyEdits[id].slice(0, 600);
      });
    }
  } catch (error) {
    /* Un guardado ilegible deja el caso demo inicial. */
  }
}

function render() {
  const screens = { 1: screenLogin, 2: screenDocs, 3: screenProject, 4: screenAnalysis, 5: screenReport };
  const logged = state.loggedIn;
  document.body.classList.toggle("logged-out", !logged);
  const screenFn = screens[logged ? state.screen : 1] || screenLogin;
  const tools = logged
    ? `<div class="case-tools no-print"><button class="btn btn-ghost" type="button" data-action="reset">Reiniciar caso demo</button><p class="hint">El avance del caso se guarda en este navegador.</p></div>`
    : "";
  workspace.innerHTML = `${screenFn()}${tools}`;
  steps.innerHTML = STEPS.map((step) => {
    const current = logged && step.id === state.screen;
    return `<button type="button" data-action="goto" data-screen="${step.id}" ${current ? 'aria-current="step"' : ""}>${step.name}</button>`;
  }).join("");
  crumb.textContent = logged ? (state.projectName || "Proyecto sin nombre") : "Concepción";
  nextButton.hidden = !logged;
  logoutButton.hidden = !logged;
  const atEnd = logged && state.screen >= 5;
  nextButton.disabled = atEnd;
  if (atEnd) {
    nextButton.innerHTML = 'Siguiente<span class="next-sub">Último paso</span>';
    nextButton.setAttribute("aria-label", "Siguiente, deshabilitado. Este es el último paso del recorrido.");
    nextButton.title = "Deshabilitado: este es el último paso del recorrido.";
  } else {
    nextButton.textContent = "Siguiente";
    nextButton.setAttribute("aria-label", "Siguiente");
    nextButton.removeAttribute("title");
  }
  renderPrint();
  persist();
}

function invalidate() {
  state.analyzed = false;
  state.analyzing = false;
  state.analyzedAt = null;
}

function announce(message) {
  toast.textContent = message;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.textContent = "";
  }, 2600);
}

function fallbackCopy(text) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.top = "0";
  area.style.left = "0";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.focus();
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch (error) {
    ok = false;
  }
  area.remove();
  return ok;
}

async function copyText(text) {
  let ok = false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      ok = true;
    }
  } catch (error) {
    ok = false;
  }
  if (!ok) ok = fallbackCopy(text);
  announce(ok ? "Mensaje copiado" : "No se pudo copiar. Selecciona el mensaje y cópialo manualmente.");
}

function pendingMessages() {
  return counts(findings()).pending.map((item) => familyText(item)).join("\n\n");
}

function applyDemoCase() {
  const fresh = createInitialState();
  state.loggedIn = true;
  state.screen = 2;
  state.analyzing = false;
  state.analyzed = false;
  state.analyzedAt = null;
  state.projectName = fresh.projectName;
  state.comuna = fresh.comuna;
  state.tramite = fresh.tramite;
  state.motivo = fresh.motivo;
  state.condominio = fresh.condominio;
  state.adosamiento = fresh.adosamiento;
  state.certificado = fresh.certificado;
  state.files = fresh.files;
  state.familyEdits = {};
}

document.body.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  if (action === "goto") state.screen = Number(target.dataset.screen);
  if (action === "next" && state.screen < 5 && !nextButton.disabled) state.screen += 1;
  if (action === "login") {
    state.loggedIn = true;
    state.screen = 2;
  }
  if (action === "logout") {
    sessionToken += 1;
    state.loggedIn = false;
    state.screen = 1;
    state.analyzing = false;
  }
  if (action === "reset") {
    const ok = window.confirm("¿Reiniciar el caso demo? Se borrará el avance guardado en este navegador y volverán la ficha y los documentos de ejemplo.");
    if (!ok) return;
    sessionToken += 1;
    applyDemoCase();
    render();
    announce("Caso demo reiniciado");
    return;
  }
  if (action === "attach") {
    const slot = state.files[target.dataset.id];
    slot.uploaded = true;
    slot.file = slot.example;
    slot.size = null;
    if (target.dataset.id === "plano") slot.formatOk = false;
    invalidate();
  }
  if (action === "detach") {
    const slot = state.files[target.dataset.id];
    slot.uploaded = false;
    slot.file = slot.example;
    slot.size = null;
    if (target.dataset.id === "plano") slot.formatOk = false;
    invalidate();
  }
  if (action === "fix-format") {
    state.files.plano.formatOk = true;
    invalidate();
  }
  if (action === "cert") {
    state.certificado = target.dataset.value === "seim" ? "seim" : "ine";
    invalidate();
  }
  if (action === "motivo") {
    state.motivo = target.dataset.value === "Otro" ? "Otro" : MOTIVOS[0];
    invalidate();
  }
  if (action === "analyze") {
    const token = sessionToken;
    state.analyzing = true;
    render();
    window.setTimeout(() => {
      if (token !== sessionToken) return;
      state.analyzing = false;
      state.analyzed = true;
      state.analyzedAt = new Date().toISOString();
      render();
    }, 800);
    return;
  }
  if (action === "export") {
    if (!state.analyzed) return;
    renderPrint();
    document.body.classList.add("printing-report");
    const done = () => {
      document.body.classList.remove("printing-report");
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    window.print();
    return;
  }
  if (action === "copy-all") {
    const text = pendingMessages();
    if (!text) {
      announce("No hay mensajes pendientes para copiar.");
      return;
    }
    copyText(text);
    return;
  }
  if (action === "copy-one") {
    const item = findings().find((entry) => entry.id === target.dataset.id);
    if (!item) return;
    copyText(familyText(item));
    return;
  }
  render();
});

document.body.addEventListener("submit", (event) => {
  if (!(event.target instanceof HTMLFormElement)) return;
  event.preventDefault();
  if (event.target.id !== "login-form") return;
  state.loggedIn = true;
  state.screen = 2;
  render();
});

document.body.addEventListener("input", (event) => {
  const family = event.target.closest("[data-family]");
  if (family) {
    state.familyEdits[family.dataset.family] = family.value;
    persist();
    renderPrint();
    return;
  }
  const field = event.target.closest("[data-field]");
  if (!field || field.type === "checkbox") return;
  state[field.dataset.field] = field.value;
  if (field.dataset.field === "projectName") crumb.textContent = state.projectName || "Proyecto sin nombre";
  persist();
});

document.body.addEventListener("change", (event) => {
  const input = event.target;
  if (input.matches("input[type='file'][data-file]")) {
    const picked = input.files && input.files[0];
    if (!picked) return;
    const slot = state.files[input.dataset.file];
    if (!slot) return;
    slot.uploaded = true;
    slot.file = picked.name;
    slot.size = picked.size;
    if (input.dataset.file === "plano") slot.formatOk = false;
    input.value = "";
    invalidate();
    render();
    return;
  }
  const field = event.target.closest("[data-field]");
  if (!field) return;
  state[field.dataset.field] = field.type === "checkbox" ? field.checked : field.value;
  invalidate();
  render();
});

restore();
render();
