# Andes Perdidos: el Eco de Bachué

Aventura de exploración y acertijos en 3D para navegador. Aruna encuentra el cuaderno de su abuela en un campamento del páramo. Algunas líneas del mapa terminan a media página. Para reconstruirlas tiene que recorrer el terreno, aprender a leer los reflejos del agua y escuchar las voces que guarda la montaña.

## Jugar sin conexión

1. Si recibiste un archivo comprimido, extrae la carpeta entera. Conserva juntos `index.html`, `src` y `vendor`.
2. Abre **index.html** con un navegador moderno que admita WebGL. Basta hacer doble clic. El primer gesto en la portada habilita el sonido cuando el navegador lo permite.
3. Inicia una **Nueva partida** para visitar el campamento. Elige **Continuar** para retomar un recorrido guardado en ese navegador y en esa ubicación.

Camina con **WASD** o las **flechas**, alterna la carrera con **R** e interactúa con **E**. **Espacio** salta o esquiva, **F** enciende la linterna y **G** lanza un destello. Arrastra el paisaje para girar la cámara y pulsa **C** para centrarla. En el celular, juega en horizontal con la palanca izquierda y los botones de la derecha.

## La expedición

| Lugar | Qué descubrirás |
| --- | --- |
| Campamento de Itzel | Encuentra el diario y sigue a la polilla entre las carpas para practicar la carrera, el salto y la linterna. |
| El páramo | Une las estrellas de tres observatorios, cruza el barranco y encaja sus piezas en el círculo de piedra. |
| La laguna sagrada | Gira las ruedas, salta sobre las piedras que descubre el agua y cruza en balsa para tocar las campanas. |
| La cueva del Guardián | Empuja bloques y orienta un espejo para recuperar el mural. Esquiva al Guardián y alcanza las tres luces de la arena. |

El minimapa señala a Aruna y su objetivo. Tócalo, o pulsa **J**, para abrir el mapa del diario y viajar a una fogata conocida. El álbum **Objetos** guarda las llaves, las memorias, los dibujos de las figuras y sus premios. Tras un desenlace, **Continuar** te devuelve al Eco para elegir de nuevo.

Cada región tiene una investigación opcional. En el páramo puedes reconstruir el sendero de las tejedoras. En la laguna, seguir un cauce desviado. En la cueva, rastrear la firma de Itzel en tres calcos.

## Capturas del juego

**La portada.** Bajo la luna, Aruna observa un portal dorado entre montañas. Las flechas de la esquina inferior derecha muestran las ilustraciones de la laguna y la cueva.

![Portada de Andes Perdidos con el páramo al atardecer y las opciones para iniciar o continuar](docs/capturas/portada.png)

**El campamento.** La cámara sigue a Aruna por el sendero que separa la tienda de una estela. Aquí aparece la primera indicación para leer con E el diario de Itzel.

![Aruna junto a la fogata, con los cinco corazones, la brújula y el objetivo de leer el diario](docs/capturas/campamento.png)

**El diario.** Después de abrir la primera nota, el mapa ya señala la fogata y la posición de Aruna. La página contigua indica distancia y rumbo hasta la piedra de la polilla.

![Mapa del diario de Itzel con los primeros hitos y las pestañas Pistas, Bestiario y Memorias](docs/capturas/diario.png)

[Portada en formato vertical](docs/capturas/portada-movil.png) · [Cruce de la laguna en el celular](docs/capturas/laguna-movil.png) · [La cámara del Eco](docs/capturas/cueva.png)

## Guías

- [Manual de usuario y controles](docs/MANUAL_USUARIO.md)
- [Los primeros cinco minutos](docs/TUTORIAL.md)
- [Historia completa y fuentes culturales, con desenlaces](docs/LORE.md)
- [Desarrollo, contribuciones y pruebas](docs/MANUAL_DESARROLLO.md)

## Tecnología y licencias

Three.js r160 se distribuye dentro de la carpeta del juego. El programa construye los modelos y los paisajes con código y genera el sonido con Web Audio. Los enlaces del manual sirven para ampliar la lectura cuando hay conexión.

El código y la documentación originales se ofrecen bajo MIT. El arte y el audio originales generados por el juego se dedican al dominio público mediante CC0 1.0. Three.js conserva el aviso MIT de sus autores. [Licencias del proyecto](LICENSE).
