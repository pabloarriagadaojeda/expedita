import Barra from "./components/Barra.jsx";
import { useExpedita } from "./state.jsx";
import Analisis from "./screens/Analisis.jsx";
import Expedientes from "./screens/Expedientes.jsx";
import Ficha from "./screens/Ficha.jsx";
import Ingreso from "./screens/Ingreso.jsx";
import NuevoExpediente from "./screens/NuevoExpediente.jsx";
import Reporte from "./screens/Reporte.jsx";
import Requisitos from "./screens/Requisitos.jsx";
import VistaPropietario from "./screens/VistaPropietario.jsx";

const PANTALLAS = {
  proyectos: Expedientes,
  nuevo: NuevoExpediente,
  ficha: Ficha,
  requisitos: Requisitos,
  analisis: Analisis,
  reporte: Reporte,
};

export default function App() {
  const { estado } = useExpedita();
  if (!estado.session) {
    return (
      <main className="lienzo" aria-live="polite">
        <Ingreso />
      </main>
    );
  }
  const arquitecto = estado.session.rol === "arquitecto";
  const Pantalla = arquitecto ? PANTALLAS[estado.screen] || Expedientes : VistaPropietario;
  return (
    <>
      <Barra />
      <main className="lienzo" aria-live="polite">
        <Pantalla />
      </main>
    </>
  );
}
