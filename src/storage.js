import { estadoInicial } from "./demo.js";

export const STORAGE_KEY = "expedita-react-v1";

export function cargarEstado() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return estadoInicial();
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.proyectos) || data.proyectos.length === 0) return estadoInicial();
    return {
      version: 1,
      session: data.session && data.session.rol ? data.session : null,
      screen: typeof data.screen === "string" ? data.screen : "proyectos",
      activeId: data.activeId || data.proyectos[0].id,
      detalleId: data.detalleId || data.proyectos[0].id,
      proyectos: data.proyectos,
    };
  } catch {
    return estadoInicial();
  }
}

export function guardarEstado(estado) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
  } catch {
    /* Si el navegador bloquea el almacenamiento, el expediente sigue en memoria. */
  }
}
