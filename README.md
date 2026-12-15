# Expedita

Expedita ayuda a preparar un expediente antes de ingresarlo a la Dirección de Obras Municipales. El arquitecto arma la ficha y los documentos. El propietario consulta el estado, sin modificar nada.

Es una aplicación de una sola página (React y Vite). No hay servidor: el avance queda en `localStorage` del navegador. La interfaz está en español de Chile.

## Arquitectura

```mermaid
flowchart LR
  pantallas[Pantallas React]
  estado[Contexto de estado]
  storage[localStorage]
  reglas[src/rules/requisitos.js]
  revision[src/revision.js]
  pantallas --> estado
  estado --> storage
  pantallas --> reglas
  pantallas --> revision
  reglas --> lista[Lista de requisitos]
  revision --> resultado[Aprobado u observado]
```

- **Pantallas** (`src/screens/`): ingreso, lista de expedientes, nuevo expediente, ficha, requisitos, análisis, reporte y vista del propietario.
- **Estado** (`src/state.jsx`): un contexto de React. La sesión, la pantalla y los expedientes viven ahí. Cada cambio se escribe en `localStorage` (`expedita-react-v1`).
- **Reglas** (`src/rules/requisitos.js`): función pura. Con el tipo de proyecto y la ficha devuelve los documentos, la razón de cada uno y si el expediente está apto. No dibuja interfaz.
- **Revisión** (`src/revision.js`): sortea el resultado de cada documento adjuntado (cerca de 80 % aprobado). No abre el archivo.
- **Navegación**: por estado, no por rutas del navegador, para que GitHub Pages no necesite un servidor que reescriba las direcciones.
- **Estilos** (`src/styles.css`): una sola hoja, con foco visible, objetivos de al menos 44 px y una versión de impresión.

El primer ingreso crea el **Proyecto de ejemplo** (regularización Ley 20.898 en calle de ejemplo 120). El perfil Propietario lo ve si entra como «Familia Ejemplo».

## Desarrollo

```bash
npm install
npm run dev
```

La base es `/expedita/`, igual que en GitHub Pages. En local se abre en `http://127.0.0.1:5173/expedita/`.

```bash
npm run build
npm run preview
```

## Publicar en GitHub Pages

El sitio público es `https://pabloarriagadaojeda.github.io/expedita/`.

El flujo `.github/workflows/pages.yml` compila en cada push a `master` y publica la carpeta `dist` con GitHub Actions. Hoy Pages está configurado como «Deploy from a branch» sobre la raíz de `master`. Para que el flujo publique hay que cambiar, una sola vez, el origen a **GitHub Actions** (Settings → Pages → Build and deployment → Source).

Integrar el pull request **no alcanza** mientras el origen siga siendo la rama. Si se cambia el origen a GitHub Actions antes de integrar, el sitio actual deja de servirse hasta que el flujo corra en `master`. Conviene hacer el cambio y la integración juntos, y revisar el resultado del flujo.
