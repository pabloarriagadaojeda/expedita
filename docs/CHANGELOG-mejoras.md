# Changelog de mejoras — Expedita

## Ajustes tras prueba con usuarios (P1–P5)

- **P4.** En Entrar, el perfil elegido se ve con fondo verde, un visto y la palabra «Seleccionado». El otro queda solo con borde. Los botones siguen en `aria-pressed` y miden al menos 44 px.
- **P5.** «No apto» pasa a «No apto para ingresar a la DOM» en el análisis, el reporte de estado y la vista del propietario. Debajo: «Faltan documentos o hay documentos observados. Corrígelos y vuelve a analizar.»
- **P2.** Si se marca vivienda social, el destino queda solo en vivienda y se explica en la ficha. Si el destino no es vivienda, la casilla se desactiva. La etiqueta es «Es vivienda social (aplica al permiso de ampliación de vivienda social)».
- **P3.** El resultado del certificado SEIM es una lista: «Aún no lo tengo», «No exige IMIV» y «Exige IMIV», con el texto «El SEIM indica si el proyecto debe presentar un IMIV. Si dice que lo exige, se agrega a los requisitos.»

## Aplicación React (diciembre 2026)

El prototipo estático pasó a una SPA con Vite y React. No hay backend.

- **Pantallas** en `src/screens/`: ingreso con perfiles Arquitecto y Propietario, expedientes, nuevo expediente, ficha, requisitos, análisis, reporte y vista del propietario.
- **Estado** en `src/state.jsx`, persistido en `localStorage` (`src/storage.js`). La navegación es por estado, no por el enrutador del navegador.
- **Reglas** en `src/rules/requisitos.js`. A partir del tipo de proyecto y de la ficha arman la lista de documentos, cada uno con una razón. El cálculo estructural sigue el espíritu de la OGUC art. 5.1.7 (no se pide en obra menor; bajo 100 m² se exime, salvo 2 o más pisos u hormigón, acero o mixta: eso último está marcado como simplificado). El certificado de la Encuesta de Edificación INE y el certificado SEIM son documentos ordinarios. El IMIV aparece solo si el resultado del SEIM se marca como «Exige IMIV».
- **Revisión simulada** en `src/revision.js`: cerca de 80 % aprobado. No lee el archivo.
- **Publicación**: `.github/workflows/pages.yml` compila y despliega `dist` en GitHub Pages con base `/expedita/`. El origen de Pages es GitHub Actions.

El detalle de las mejoras M-01 a M-13 del prototipo estático queda abajo como antecedente. Esa interfaz ya no es la que se ejecuta.

---

## Prototipo estático (antecedente)

Mejoras del prototipo estático (`index.html`, `app.js`, `styles.css`) respecto de la versión «Antes» en `master`. Cada ítem se puede mapear a una observación O-xx del documento base o, cuando no hay observación equivalente, a la historia de usuario que atiende.

La lógica de estado de `findings()` no cambió: RN-01 (adosamiento), RN-02 (condominio), RN-03 (INE o SEIM, sin reemplazo) y RC-01 (formato y EETT) siguen decidiendo *Listo*, *Pendiente* o *No aplica* con las mismas condiciones. Siguen vigentes la invalidación reactiva, el escape de HTML, los descargos de alcance y el caso demo (3 pendientes, 1 listo, 1 que no aplica, recomendación «No ingresar todavía»).

Verificación automática con Chromium headless, el 14 de diciembre de 2026: 1440×900 y 390×844, caso demo. En 390 px el ancho del documento coincide con el de la ventana en las cinco pantallas; la barra mide 110 px (111 px en el reporte); el paso «Reporte» queda completo; no hay `<select>`; los botones, casillas e inputs visibles miden al menos 44 px.

Capturas «Después», mismo encuadre que las «Antes»: `docs/capturas-despues/`.

---

## M-01. Sin desborde horizontal en móvil

- **Problema.** A 390 px la página medía 397 px y aparecía una barra horizontal (O-01).
- **Cambio.** Los hijos flex de la barra pueden encogerse (`min-width: 0`), el nombre del proyecto en la miga se corta con puntos suspensivos en una sola línea, los nombres de archivo pueden partirse y las grillas usan `minmax(0, 1fr)`. El ancho medido quedó en 390 px en las cinco pantallas.
- **Archivos.** `styles.css`
- **Atiende.** O-01. También CA-10.1 (HU-10).

## M-02. El paso «Reporte» se ve completo en móvil

- **Problema.** Los cuatro pasos medían unos 369 px dentro de 334 px útiles y «Reporte» quedaba cortado (O-02).
- **Cambio.** En viewports de hasta 860 px los pasos pasan a una grilla de cuatro columnas iguales, con el texto completo y altura mínima de 44 px. En 390 px, «Reporte» termina en el borde interior de la ventana (de 291 a 380 px).
- **Archivos.** `styles.css`
- **Atiende.** O-02. También CA-10.1 (HU-10).

## M-03. Barra superior más baja

- **Problema.** La barra fija medía unos 197 px en móvil, cerca del 23 % de una pantalla de 844 px, y «Cerrar sesión» quedaba antes que los pasos (O-03).
- **Cambio.** La barra queda en dos franjas: marca y acciones en la primera, pasos en la segunda, con menos relleno. La miga ya no salta de línea. Altura medida: 110 px en documentos, proyecto y análisis, y 111 px en el reporte (ahí «Siguiente» muestra además «Último paso»).
- **Archivos.** `index.html`, `styles.css`
- **Atiende.** O-03. También HU-10.

## M-04. Objetivos táctiles de al menos 44 px

- **Problema.** Varios controles medían 34–37 px y las casillas de condominio y adosamiento, 16–18 px (O-04).
- **Cambio.** Botones, pasos, campos de texto, áreas de mensaje y el input de archivo tienen al menos 44 px de alto. Las casillas se dibujan a 44×44 px, con estado marcado visible, y siguen siendo `input type="checkbox"` dentro de su etiqueta.
- **Archivos.** `styles.css`, `app.js`
- **Atiende.** O-04. También CA-10.2 (HU-10).

## M-05. El tipo de ingreso ya no se trunca

- **Problema.** En móvil el `<select>` mostraba «Regularización de ampliación de vivie…» (O-05).
- **Cambio.** Comuna y tipo de ingreso —un solo valor en esta versión— se leen como texto que puede partirse en líneas. Motivo y certificado que corresponde son botones con el texto completo, no listas desplegables. No queda ningún `<select>` en la interfaz.
- **Archivos.** `app.js`, `styles.css`
- **Atiende.** O-05.

## M-06. Un solo término por concepto

- **Problema.** La interfaz mezclaba «trámite», «ingreso», «encargo», «configuración», «ficha», «resumen» y «reporte» (O-06 y §2.3 del documento base).
- **Cambio.** Se usa el glosario oficial en títulos, botones, estados y textos de detalle: expediente, ficha del proyecto, tipo de ingreso, motivo, documento, adjuntar, quitar documento, requisito, análisis, hallazgo, estados *Listo* / *Pendiente* / *No aplica*, reporte de estado, recomendación, acción, mensaje para la familia y DOM. «Adjuntado» reemplaza a «Cargado» y «Sin documento» reemplaza a «Vacío». Se evitó repetir «trámite»: el campo se llama «Tipo de ingreso» y el valor sigue siendo «Regularización de ampliación de vivienda». La clave interna `state.tramite` se mantiene, como en el modelo de dominio.
- **Archivos.** `index.html`, `app.js`
- **Atiende.** O-06. También CA-12.2 en lo que cabe a las cinco pantallas (HU-12, parcial: ver diferencias).

## M-07. Errata «Autorevisión»

- **Problema.** El inicio de sesión decía «Autorevisión». Con el prefijo *auto-*, la *r* de *revisión* se duplica.
- **Cambio.** El texto visible y la meta descripción dicen «Autorrevisión».
- **Archivos.** `index.html`, `app.js`
- **Atiende.** La fila de ortografía del §2.3. No tiene un O-xx propio; apoya la consistencia de O-06.

## M-08. «Siguiente» deshabilitado, con contraste y motivo

- **Problema.** En el reporte, «Siguiente» quedaba deshabilitado con opacidad 0,4 y sin explicar que el recorrido había terminado (O-07).
- **Cambio.** En el último paso el botón sigue deshabilitado, con texto azul marino `#10283d` sobre fondo `#d6e2ea` (contraste medido 11,4:1, sin bajar la opacidad). Muestra «Último paso», el nombre accesible explica que el recorrido termina ahí, y el reporte repite la frase «Último paso del recorrido: Siguiente está deshabilitado porque el reporte cierra el caso.»
- **Archivos.** `app.js`, `styles.css`
- **Atiende.** O-07.

## M-09. El avance del caso queda en el navegador

- **Problema.** Al recargar se perdía la ficha y los documentos (limitación del §1.5; HU-08; hipótesis H-05). No es una observación O-01..O-08.
- **Cambio.** El avance se guarda en `localStorage` (`expedita-caso-demo-v1`): sesión, pantalla, ficha, documentos (nombre, tamaño, adjunto y formato del plano), vigencia del análisis, fecha y mensajes editados. No se guarda la contraseña ni el contenido del archivo. «Reiniciar caso demo» pide confirmación y devuelve la ficha y los documentos del caso demo. Si el almacenamiento falla o está corrupto, el prototipo abre el caso demo inicial.
- **Archivos.** `app.js`
- **Atiende.** No corresponde a O-01..O-08. Atiende HU-08 (CA-08.1 y CA-08.2) y H-05.

## M-10. Exportar el reporte abre la impresión

- **Problema.** «Exportar resumen» solo mostraba una vista previa y avisaba que no generaba un archivo (O-08, en la parte de exportación; HU-09).
- **Cambio.** El botón se llama «Exportar reporte» y llama a `window.print()`. Con `@media print` y la clase `printing-report` se imprime una versión del reporte de estado: recomendación, fecha del análisis, estado de los cinco requisitos, mensajes para la familia y el descargo de que Expedita no asegura la aprobación. No se imprimen la barra, los pasos ni los botones. Desde el diálogo del navegador se puede imprimir o guardar como PDF. No se envía el expediente a ningún servidor.
- **Archivos.** `index.html`, `app.js`, `styles.css`
- **Atiende.** O-08 (exportación). También HU-09 (CA-09.1 y CA-09.2) y HU-11.

## M-11. Archivo real, solo nombre y tamaño

- **Problema.** «Adjuntar ejemplo» no leía un archivo del equipo (limitación del §1.5; HU-04). No es una observación O-01..O-08.
- **Cambio.** Cada documento sin adjuntar tiene un input de archivo etiquetado «Adjuntar documento». Al elegirlo solo se guardan el nombre y el tamaño; no se lee el PDF ni se sube nada. El plano sigue marcado con formato incorrecto hasta «Corregir formato», porque el prototipo no interpreta el archivo. El botón «Adjuntar ejemplo» se conserva y sigue incorporando el documento de demostración. Quitar el documento invalida el análisis, igual que antes.
- **Archivos.** `app.js`, `styles.css`
- **Atiende.** No corresponde a O-01..O-08. Atiende HU-04, conservando el caso demo.

## M-12. Mensaje para la familia editable y con copia

- **Problema.** El mensaje no se podía editar ni copiar (O-08; HU-06, estado parcial).
- **Cambio.** Cada requisito pendiente tiene un área «Mensaje para la familia» con el texto del caso demo, editable. «Copiar» copia ese mensaje. «Copiar mensaje» copia los mensajes de todos los pendientes, ya editados, en el orden del reporte, separados por una línea en blanco. El aviso «Mensaje copiado» permanece 2,6 segundos en una región `aria-live="polite"`. Editar el mensaje no invalida el análisis: no cambia documentos ni ficha.
- **Archivos.** `app.js`, `styles.css`, `index.html`
- **Atiende.** O-08 (mensaje para la familia). También HU-06 (CA-06.1 y CA-06.2) y H-03.

## M-13. Foco visible y nombres accesibles

- **Problema.** El foco por teclado no se distinguía con claridad y varios controles repetidos («Adjuntar ejemplo», «Quitar documento», «Copiar») no decían a qué documento o mensaje pertenecían. `main` ya anunciaba los cambios con `aria-live="polite"`.
- **Cambio.** `:focus-visible` usa un contorno de 3 px y un halo amarillo, también sobre la barra oscura. El input de archivo muestra el mismo foco en su botón. Los controles repetidos llevan nombre accesible con el documento o el requisito. Motivo y certificado están en grupos con etiqueta. Se mantuvo `aria-live="polite"` en `main`. El aviso de copia usa otra región con el mismo modo, para no volver a leer toda la pantalla.
- **Archivos.** `index.html`, `app.js`, `styles.css`
- **Atiende.** No tiene un O-xx propio. Refuerza O-04 (controles usables) y O-07 (el botón deshabilitado se puede nombrar).

---

## Diferencias respecto del documento base

1. **GitHub Pages no publica desde `docs/`.** El sitio en `master` se publica desde la raíz de la rama (`path: "/"`). Por eso el prototipo mejorado sigue en `index.html`, `app.js` y `styles.css`. Este archivo y las capturas «Después» sí están en `docs/`. Mover el sitio a `docs/` rompería la versión publicada al integrar el cambio.
2. **HU-12 quedó parcial.** Las cinco pantallas usan un solo término por concepto (CA-12.2). No se agregó el ícono de ayuda con la definición de hasta 30 palabras (CA-12.1): no formaba parte de este encargo.
3. **«Adjuntar ejemplo» se conservó** junto con «Adjuntar documento». El glosario nombra solo el segundo; el encargo pidió mantener el botón de ejemplo.
4. **La exportación es el diálogo de impresión del navegador**, no un PDF armado dentro de la página. Así se cumple HU-09 sin dependencias ni build. La vista previa simulada (`#export-dialog`, «Resumen pre-ingreso») se reemplazó por esa impresión.
5. **`state.tramite` sigue siendo la clave interna** del tipo de ingreso, como en el §5.1. Lo que cambió es la etiqueta visible.
6. **Los textos de detalle de `findings()`** pasaron de «configuración» y «archivo cargado» a «ficha del proyecto» y «documento adjuntado». Las condiciones de estado no se modificaron. Acciones y mensajes por defecto del caso demo se mantienen; los mensajes se pueden editar encima de ese texto.
7. **Comuna y tipo de ingreso ya no son `<select>`** de una sola opción. Siguen mostrando los mismos valores del caso demo.
8. **Cerrar sesión o reiniciar el caso** cancela un análisis que todavía esté en la espera de 800 ms, para que esa espera no vuelva a marcar el expediente como analizado. Si la ficha cambia durante esa espera, el análisis en curso sigue terminando con los datos nuevos, igual que en la versión «Antes».
