import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { crearEjemplo, estadoInicial, fichaVacia } from "./demo.js";
import { revisarDocumento } from "./revision.js";
import { requisitosDe } from "./rules/requisitos.js";
import { cargarEstado, guardarEstado } from "./storage.js";

const ExpeditaContext = createContext(null);

function nuevoId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return `exp-${Date.now()}`;
}

export function ExpeditaProvider({ children }) {
  const [estado, setEstado] = useState(cargarEstado);

  useEffect(() => {
    guardarEstado(estado);
  }, [estado]);

  const api = useMemo(() => {
    const proyectoActivo = () => estado.proyectos.find((item) => item.id === estado.activeId) || null;

    function entrar(session) {
      setEstado((prev) => ({
        ...prev,
        session,
        screen: session.rol === "propietario" ? "propietario" : "proyectos",
      }));
    }

    function salir() {
      setEstado((prev) => ({ ...prev, session: null }));
    }

    function ir(screen) {
      setEstado((prev) => ({ ...prev, screen }));
    }

    function abrir(id) {
      setEstado((prev) => ({ ...prev, activeId: id, screen: "ficha" }));
    }

    function verDetalle(id) {
      setEstado((prev) => ({ ...prev, detalleId: id, screen: "detalle" }));
    }

    function crear({ nombre, tipo, subtipo }) {
      const id = nuevoId();
      const proyecto = {
        id,
        esEjemplo: false,
        nombre: nombre.trim(),
        tipo,
        subtipo: tipo === "regularizacion" ? subtipo : null,
        analizadoEn: null,
        ficha: { ...fichaVacia(), propietario: "" },
        adjuntos: {},
        mensajes: {},
      };
      setEstado((prev) => ({
        ...prev,
        proyectos: [proyecto, ...prev.proyectos],
        activeId: id,
        screen: "ficha",
      }));
    }

    function guardarFicha(ficha) {
      setEstado((prev) => ({
        ...prev,
        screen: "requisitos",
        proyectos: prev.proyectos.map((item) => (item.id === prev.activeId ? { ...item, ficha } : item)),
      }));
    }

    function actualizarFicha(ficha) {
      setEstado((prev) => ({
        ...prev,
        proyectos: prev.proyectos.map((item) => (item.id === prev.activeId ? { ...item, ficha } : item)),
      }));
    }

    function adjuntar(requisitoId, archivo) {
      setEstado((prev) => ({
        ...prev,
        proyectos: prev.proyectos.map((item) => {
          if (item.id !== prev.activeId) return item;
          return {
            ...item,
            adjuntos: {
              ...item.adjuntos,
              [requisitoId]: { nombre: archivo.nombre, tamano: archivo.tamano, revision: null },
            },
          };
        }),
      }));
    }

    function quitar(requisitoId) {
      setEstado((prev) => ({
        ...prev,
        proyectos: prev.proyectos.map((item) => {
          if (item.id !== prev.activeId) return item;
          const adjuntos = { ...item.adjuntos };
          delete adjuntos[requisitoId];
          return { ...item, adjuntos };
        }),
      }));
    }

    function analizarTodos() {
      setEstado((prev) => ({
        ...prev,
        proyectos: prev.proyectos.map((item) => {
          if (item.id !== prev.activeId) return item;
          const adjuntos = { ...item.adjuntos };
          requisitosDe(item).forEach((requisito) => {
            if (!adjuntos[requisito.id]) return;
            adjuntos[requisito.id] = { ...adjuntos[requisito.id], revision: revisarDocumento(requisito) };
          });
          return { ...item, adjuntos, analizadoEn: new Date().toISOString() };
        }),
      }));
    }

    function analizarUno(requisitoId) {
      setEstado((prev) => ({
        ...prev,
        proyectos: prev.proyectos.map((item) => {
          if (item.id !== prev.activeId || !item.adjuntos[requisitoId]) return item;
          const requisito = requisitosDe(item).find((entry) => entry.id === requisitoId);
          if (!requisito) return item;
          return {
            ...item,
            analizadoEn: item.analizadoEn || new Date().toISOString(),
            adjuntos: {
              ...item.adjuntos,
              [requisitoId]: { ...item.adjuntos[requisitoId], revision: revisarDocumento(requisito) },
            },
          };
        }),
      }));
    }

    function editarMensaje(requisitoId, texto) {
      setEstado((prev) => ({
        ...prev,
        proyectos: prev.proyectos.map((item) => {
          if (item.id !== prev.activeId) return item;
          return { ...item, mensajes: { ...item.mensajes, [requisitoId]: texto } };
        }),
      }));
    }

    function eliminar(id) {
      setEstado((prev) => {
        const proyectos = prev.proyectos.filter((item) => item.id !== id || item.esEjemplo);
        return {
          ...prev,
          proyectos,
          activeId: proyectos.some((item) => item.id === prev.activeId) ? prev.activeId : proyectos[0]?.id,
          screen: prev.screen === "ficha" && prev.activeId === id ? "proyectos" : prev.screen,
        };
      });
    }

    function reiniciar() {
      const fresco = estadoInicial();
      setEstado((prev) => ({
        ...fresco,
        session: prev.session,
        screen: prev.session?.rol === "propietario" ? "propietario" : "proyectos",
      }));
    }

    return {
      estado,
      proyectoActivo,
      entrar,
      salir,
      ir,
      abrir,
      verDetalle,
      crear,
      guardarFicha,
      actualizarFicha,
      adjuntar,
      quitar,
      analizarTodos,
      analizarUno,
      editarMensaje,
      eliminar,
      reiniciar,
    };
  }, [estado]);

  return <ExpeditaContext.Provider value={api}>{children}</ExpeditaContext.Provider>;
}

export function useExpedita() {
  const value = useContext(ExpeditaContext);
  if (!value) throw new Error("useExpedita fuera del proveedor");
  return value;
}

export function useProyecto() {
  const { estado } = useExpedita();
  return estado.proyectos.find((item) => item.id === estado.activeId) || null;
}
