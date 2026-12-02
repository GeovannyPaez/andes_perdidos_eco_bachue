# Manual de desarrollo

## Ejecutar el proyecto

Para jugar, abre `index.html` directamente. El HTML carga scripts clásicos locales en orden. Three.js r160 expone `THREE` en el navegador. Este formato permite abrir el juego mediante `file://` y distribuirlo junto con sus dependencias.

Para trabajar con las herramientas de desarrollo de un navegador también puedes servir la carpeta mediante un servidor estático de tu elección. El guardado pertenece al origen del navegador, así que una partida en el servidor puede ser distinta de la que abriste con doble clic.

## Cómo encajan las piezas

| Archivo o carpeta | Responsabilidad |
| --- | --- |
| `index.html` | Entrada del navegador, portada, controles, ventanas y carga de los scripts. |
| `vendor/` | Distribución local de Three.js y licencia de sus autores. |
| `src/game.js` | Datos de las cuatro etapas, simulación, proximidad, progresión, daño, decisiones, diario y guardado. |
| `src/main.js` y `src/style.css` | Ciclo de actualización, entrada de teclado y táctil, menús, controles, diario y presentación de las decisiones. |
| `src/world.js` | Construcción del terreno y las figuras con Three.js, cámara, luz y animación de la expedición. |
| `src/panorama.js` | Ilustración procedural de la portada. Montañas, plantas y construcciones se dibujan por capas con Canvas 2D. |
| `src/region-art.js` | Láminas del selector de regiones. `drawRegionArt(ctx, 1)` pinta la laguna con reflejos, cascadas y balsa. El índice 2 pinta la bóveda de cristal, las ruinas y el Guardián. |
| `src/audio.js` | Partitura por regiones, osciladores, ambiente, efectos y mezcla en Web Audio. |
| `tests/game.test.cjs` | Ejercicios de progresión reproducibles con Node.js. |
| `tests/browser.cjs` | Prueba de integración con un navegador en modo sin ventana y capturas opcionales. |
| `docs/` | Historia, fuentes, guía de uso, tutorial y este manual. Las capturas reales están en `docs/capturas/`. |

La simulación es independiente de la vista. `AndesGame` recibe una función `onEvent` y, si se necesita, un almacén de prueba con `getItem` y `setItem`. La interfaz entrega el tiempo transcurrido y un vector de movimiento a `update(dt, input)`. Las acciones puntuales entran por `act()` y cada respuesta de diálogo por `choose(index)`. El mundo lee la posición, el ángulo, la etapa, las entidades y los enemigos de `state`. El eje X crece hacia el este y Z disminuye al avanzar hacia el norte.

Las acciones emiten eventos. Una nota produce `dialog` con título, texto y respuestas. Un hallazgo puede emitir `sound` y `toast`. Una escena con Bachué registra la visión, emite `vision` y presenta la decisión o recompensa mediante un diálogo. La interfaz puede así usar botones de teclado y táctiles para la misma acción.

La partida serializa los campos declarados en `fresh()` bajo la clave `andes-perdidos.expedicion.v1`. Las posiciones de bloques, respuestas, llaves y memorias se conservan. `visions` recoge los encuentros ya vistos y `offeringChoices` conserva si Aruna dibujó o recogió cada figura. `journal()` construye los apuntes y el estilo de letra a partir de esas elecciones. Al reanudar, `_mount()` reconstruye las entidades. `replayTutorial()` permite practicar con un estado temporal y recuperar la expedición al salir. Si se amplía el formato, inicializa los campos nuevos también para partidas anteriores y prueba una reanudación en mitad de cada acertijo.

## Modelado y sonido

Las mallas del terreno y la vegetación se forman a partir de vértices y geometrías básicas. Las variaciones de silueta y color proceden de generadores con semilla. Esto permite que un hito permanezca reconocible al regresar. Para añadir un obstáculo sólido, implementa también su restricción en la simulación. Colocar una malla por sí solo cambia únicamente el dibujo.

`AndesAudio` crea el contexto de audio al recibir `unlock()` desde un gesto. `update(level, tension, dt)` selecciona la partitura y programa cada pulso con el reloj de audio. El viento usa una muestra de ruido sintetizada en memoria y un filtro cuya frecuencia cambia lentamente. La laguna añade gotas agudas y en la cueva reaparecen ecos más graves. `configure({music, effects, muted})` regula volúmenes independientes, con valores entre 0 y 1. `play('tone0')`, `play('tone1')` y `play('tone2')` eligen las tres alturas de las campanas.

## Ampliar la expedición

### Un punto de interés

Añade una fila a la etapa de `raw` en `game.js`. Cada fila consta de un identificador estable, tipo, rótulo, X y Z. Usa un identificador único en todas las etapas porque los indicadores de completado comparten el mismo guardado. Para una página, enlaza el identificador con su texto y su interacción. Comprueba en el juego que Aruna puede pararse a distancia de lectura y que el diario conserva el hallazgo tras recargar.

### Un acertijo

1. Define los objetos físicos y las pistas escritas. Decide qué parte del acertijo debe conservarse después de un descanso.
2. Añade el estado inicial en `fresh()` y el comportamiento en el manejador `_interact()`. Cada respuesta se evalúa en la simulación. Marca la recompensa con un indicador persistente para evitar duplicados al repetir la interacción.
3. Ajusta `_objective()` para que el siguiente paso tenga un texto y una entidad destino. Completa las tres pistas del diario. Si el desafío usa sonido, ofrece también una representación escrita del patrón.
4. Representa la apertura o la transformación en `world.js` y en el mapa. Verifica el orden correcto, un intento fallido, la reanudación a mitad de la secuencia y la posibilidad de salir de la zona.

Las investigaciones opcionales están definidas en `SURVEYS`. Cada entrada identifica una mesa de partida, tres estaciones con sus preguntas y apuntes, una deducción de conjunto y dos posibles recompensas. Los datos se incorporan a `raw` y el progreso de cada expediente queda en `state.surveys`. Para ampliar una investigación, comprueba que las dos recompensas funcionan y que queda accesible después de conseguir la llave regional.

### Una criatura

Añade su ficha a `CREATURES`, asígnale una posición en `_mount()` y define su comportamiento en `_creatures(dt)`. Pon el daño en `hit()` para respetar dificultades, esquivas e invulnerabilidad. Implementa una señal anticipada visible además del sonido. Añade la figura y sus animaciones al mundo, después comprueba que la cámara deja verla a tiempo para responder.

### Una región completa

Crea la etapa en `raw`, añade su nombre en `TITLES`, una entrada histórica en `LORE` y los puntos de entrada, descanso y salida. Amplía los límites del terreno, los nombres de sectores, la asignación de criaturas y la transición entre niveles. Agrega el ambiente y los modelos en `world.js` y una partitura en `SCORES` de `audio.js`. Para añadir una lámina al selector de portada, define su composición en `region-art.js` y registra su índice en `panorama.js` y en la interfaz. Comprueba las lecturas del diario, el guardado y las teclas de salto de nivel para la nueva etapa.

## Probar el juego

### Simulación y finales

Con Node.js 22, ejecuta el ensayo de progresión desde la raíz. El ensayo utiliza los métodos de movimiento, interacción y diálogo de la simulación. Recorre el tutorial, las tres regiones y los tres desenlaces. También prueba el regreso por memorias, los descansos, las opciones de dificultad y la conservación del guardado al volver a practicar.

```sh
node --test tests/game.test.cjs
```

### Integración desde un archivo local

Con Node.js 22 y Chrome, Chromium o Edge instalados, ejecuta la prueba del navegador desde la raíz. Usa un perfil temporal y abre el propio `index.html` mediante `file://`.

```sh
node tests/browser.cjs
```

La prueba busca el ejecutable en varias ubicaciones habituales. Si tu instalación se encuentra en otra carpeta, define la variable opcional `CHROME_PATH` con la ruta completa al ejecutable. En PowerShell puedes asignarla en la sesión antes de ejecutar la prueba.

```powershell
$env:CHROME_PATH = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
node tests/browser.cjs
```

La verificación recorre la portada en resoluciones de escritorio y de móvil, el selector de regiones, los menús y las preferencias. Abre el mundo WebGL, interactúa con el campamento usando el teclado, prueba las páginas del diario y visita las cuatro etapas mediante depuración. Después recarga el archivo y reanuda la partida. El ensayo falla si la página lanza una excepción o solicita recursos por HTTP o HTTPS. La ejecución mediante `file://` comprobó estas rutas sin peticiones web.

Para actualizar las imágenes de la documentación, añade `--capturas`. La prueba escribe los PNG en `docs/capturas/`, incluidos la portada, el campamento, el mapa, la cueva y la vista estrecha. Revisa las capturas a su tamaño real después de un cambio visual.

```sh
node tests/browser.cjs --capturas
```

### Estimación de duración

Una traza que completa una llave y su investigación recorrió unos 487 m en el páramo, 539 m en la laguna y 656 m en la cueva. Cada ruta presentó alrededor de 790 palabras de diálogo. A paso normal, 3,85 m/s, y con una lectura de 150–180 palabras por minuto, el desplazamiento y la lectura suman aproximadamente 6½–8 minutos por región. Para la primera visita estimamos 8–12 minutos incluyendo orientación, deducciones y búsqueda de memorias. Estas cifras son una estimación de diseño. La prueba automática selecciona respuestas de inmediato y sirve para verificar el avance.

### Recorrido de prueba en el navegador

1. Abre el juego por doble clic con la red desconectada. Recorre el selector de regiones y comienza el tutorial.
2. Comprueba movimiento diagonal, carrera, esquiva, linterna y lectura del diario. Cambia de pestaña y vuelve. La entrada debe seguir respondiendo al cerrar una ventana.
3. Resuelve el páramo, regula el agua, cruza el puente y completa las campanas tanto con sonido como con volumen cero. En la cueva, comprueba ambos bloques, la apertura de la puerta, las tres fases del Guardián y la elección final.
4. En una partida de prueba, guarda con un acertijo a medias, recarga y comprueba los objetos ya recogidos. Recibe daño hasta volver al descanso y verifica la misma continuidad.
5. Comprueba los dos finales ordinarios y el final que requiere las seis memorias. Prueba también la decisión final con cinco memorias.

Durante una partida, **F2** activa la depuración. Con ese modo activo, **0–3** salta al campamento o a una de las tres regiones y **C** alterna la visualización de colisiones. El salto cambia de etapa en la partida actual y puede guardarse. Usa un perfil de navegador de prueba si quieres conservar un recorrido personal.

## Construcción con IA y consignas por fase

El encargo partió del *Prompt Maestro* «Andes Perdidos: el Eco de Bachué». La primera indicación del proyecto pidió hacerlo «en 3d en el navegador, utiliza librerias como para juegos 3d». Esa indicación dio lugar a un mundo tridimensional con cámara en tercera persona. El desarrollo repartió simulación, representación gráfica, interfaz, sonido y documentación entre tareas paralelas.

La tabla recoge extractos de las instrucciones de trabajo y del encargo original. Las comillas identifican el texto de la consigna, no diálogos del juego.

| Fase | Extracto de la consigna usada | Aplicación |
| --- | --- | --- |
| Núcleo | «Implementa el núcleo completo de progresión, datos, movimiento, tutorial, acertijos, enemigos, 3 fases jefe, checkpoints, finales, guardado, debug, mapa/diario» | Se independizó la simulación del navegador mediante estado y eventos. |
| Campamento | «Cada nota enseña una mecánica de forma práctica» | La piedra de la polilla y la estela sitúan las primeras acciones en el terreno. |
| Páramo | «un espíritu que solo se mueve cuando no la miras» | La orientación de Aruna modifica el comportamiento de la Madremonte. |
| Laguna | «manipular el nivel del agua y los reflejos para revelar puentes ocultos» | Dos compuertas y una secuencia de campanas encadenan las dos orillas. |
| Cueva y finales | «Activar mecanismos del entorno para exponerlo» y «solo se desbloquea si se encuentran todos los fragmentos de memoria» | La prueba física precede a la de memoria. La colección habilita otra opción de desenlace. |
| Arte y sonido | «Sin imágenes externas» y «Sonidos ambientales y música artística, transición de nivel, cues de puzzle por tonos» | Se compusieron panoramas, mallas, melodías, ambientes y señales con código. |
| Documentación y pruebas | «Confirma fuentes culturales primarias/institucionales con web y enlaces, distingue ficción y tradiciones» y «verifica que los 3 niveles se pueden completar» | Las guías vinculan la ficción y las fuentes. Las rutas de progresión se ejercitan separadamente del render. |

## Contribuir

Describe la situación inicial y los pasos para reproducir cualquier fallo. Si haces un cambio jugable, añade o ajusta un caso que compruebe el estado resultante y revisa la acción en el navegador. Mantén el arranque local y conserva las entradas de teclado y pantalla táctil al introducir una mecánica. Si incorporas una referencia cultural, indica la fuente y qué parte es interpretación del proyecto. Las condiciones de reutilización se recogen en la [licencia](../LICENSE).
