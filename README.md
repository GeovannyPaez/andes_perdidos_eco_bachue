# Andes Perdidos: el Eco de Bachué

Aventura de exploración y acertijos en 3D para navegador. Aruna encuentra el cuaderno de su abuela en un campamento del páramo. Algunas líneas del mapa terminan a media página. Para reconstruirlas tiene que recorrer el terreno, aprender a leer los reflejos del agua y escuchar las voces que guarda la montaña.

## Jugar sin conexión

1. Si recibiste un archivo comprimido, extrae la carpeta entera. Conserva juntos `index.html`, `src` y `vendor`.
2. Abre **index.html** con un navegador moderno que admita WebGL. Basta hacer doble clic. El primer gesto en la portada habilita el sonido cuando el navegador lo permite.
3. Inicia una **Nueva partida** para visitar el campamento. Elige **Continuar** para retomar un recorrido guardado en ese navegador y en esa ubicación.

Camina con **WASD** o las **flechas**, corre con **Mayús** e interactúa con **E**. La **F** enciende la linterna, **Espacio** permite esquivar y **J** abre el diario.

## La expedición

| Lugar | Qué descubrirás |
| --- | --- |
| Campamento de Itzel | Un cuaderno, una criatura inofensiva y una primera pregunta grabada en piedra. |
| El páramo | Observatorios entre frailejones. La Madremonte se acerca cuando Aruna le da la espalda. |
| La laguna sagrada | Compuertas que cambian los reflejos y una melodía de campanas. Los remolinos interrumpen el paso. |
| La cueva del Guardián | Bloques, placas y un coloso que pone a prueba lo aprendido en el camino. |

Aruna conserva los acertijos resueltos y los recuerdos hallados cuando vuelve a una fogata. Hay tres desenlaces, seis fragmentos de memoria y pistas graduadas para volver a encontrar el rumbo. Ante una ofrenda puedes dibujarla donde está o llevártela. La decisión cambia lo que Aruna escribe en el diario. Allí también puedes releer sus cuatro encuentros con Bachué a medida que los descubres.

Cada región tiene una investigación opcional. En el páramo puedes reconstruir el sendero de las tejedoras. En la laguna, seguir un cauce desviado. En la cueva, rastrear la firma de Itzel en tres calcos. Estimamos **8–12 minutos por región** para un primer recorrido que incluya su llave, la investigación y la lectura de los indicios. Si ya conoces las respuestas puedes avanzar más deprisa.

## Capturas del juego

**La portada.** Bajo la luna, Aruna observa un portal dorado entre montañas. Las flechas de la esquina inferior derecha muestran las ilustraciones de la laguna y la cueva.

![Portada de Andes Perdidos con el páramo al atardecer y las opciones para iniciar o continuar](docs/capturas/portada.png)

**El campamento.** La cámara sigue a Aruna por el sendero que separa la tienda de una estela. Aquí aparece la primera indicación para leer con E el diario de Itzel.

![Aruna junto a la fogata, con los cinco corazones, la brújula y el objetivo de leer el diario](docs/capturas/campamento.png)

**El diario.** Después de abrir la primera nota, el mapa ya señala la fogata y la posición de Aruna. La página contigua indica distancia y rumbo hasta la piedra de la polilla.

![Mapa del diario de Itzel con los primeros hitos y las pestañas Pistas, Bestiario y Memorias](docs/capturas/diario.png)

[Portada en formato vertical](docs/capturas/portada-movil.png) · [Entrada a la cueva del Guardián](docs/capturas/cueva.png)

## Guías

- [Manual de usuario y controles](docs/MANUAL_USUARIO.md)
- [Los primeros cinco minutos](docs/TUTORIAL.md)
- [Historia completa y fuentes culturales, con desenlaces](docs/LORE.md)
- [Desarrollo, contribuciones y pruebas](docs/MANUAL_DESARROLLO.md)

## Tecnología y licencias

Three.js r160 se distribuye dentro de la carpeta del juego. El programa construye los modelos y los paisajes con código y genera el sonido con Web Audio. Los enlaces del manual sirven para ampliar la lectura cuando hay conexión.

El código y la documentación originales se ofrecen bajo MIT. El arte y el audio originales generados por el juego se dedican al dominio público mediante CC0 1.0. Three.js conserva el aviso MIT de sus autores. [Licencias del proyecto](LICENSE).
