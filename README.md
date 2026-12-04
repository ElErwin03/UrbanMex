# Supervivencia Urbana — Metro CDMX (GDevelop)

Juego 2D pixel-art para **PC con Windows** (exportable desde GDevelop): llega de tu casa a tu destino por el Metro de la CDMX
antes de que anochezca, usando el celular (noticias) como única guía. Basado en el *Lienzo del Modelo de Juego*.

## Derechos de autor
© 2026 Fabian Enrique Real Ramirez, Edwin Alberto Barrera Franco y Oscar René Domínguez. **Todos los derechos reservados.**
Se autoriza a la **Unidad Académica de Economía de la Universidad Autónoma de Nayarit** a descargar, instalar y probar el videojuego
para uso no remunerado. Las condiciones completas y las licencias de terceros (fuente Press Start 2P, motor GDevelop) están en [`LICENSE`](LICENSE).

## Cómo abrirlo
1. Abre **GDevelop 5.6+** → *Abrir proyecto* → `My project/UrbanMex.json`.
2. Escena inicial: `Menu`. Pulsa *Vista previa*. Exporta desde *Archivo → Exportar*.

## Estructura
```
My project/
  UrbanMex.json        proyecto de GDevelop (GENERADO, ver abajo)
  assets/img/          pixel art (generado con tools/make_art.py)
  assets/fonts/        Press Start 2P (licencia OFL incluida)
  assets/audio/        música, tren y efectos .ogg (generado con tools/make_audio.py)
  data/*.json          estaciones, conexiones, niveles, noticias y economía  ← aquí se edita el juego
src/                   módulos JavaScript (fuente de verdad del código)
tools/                 generadores, solucionador de balance y vista previa sin GDevelop
tests/                 pruebas (lógica + proyecto completo sobre un motor simulado)
```

## Modularidad
| Módulo (`src/`) | Qué hace | Depende del motor |
|---|---|---|
| `core` | espacio de nombres `gdjs.UrbanMex`, sesión, utilidades | no |
| `data` | carga/valida los JSON (recursos del proyecto) | mínimo |
| `graph` | red del Metro, rutas, alcanzabilidad | no |
| `events` | eventos del día: lluvia, hora pico y huelga (ver *Eventos del día*) | no |
| `rules` | economía, viaje, asaltos, Monster, fin de partida | no |
| `infinite` | modo infinito: rondas con ruta al azar, siempre ganables (ver *Modo infinito*) | no |
| `daily` | reto diario: una ruta por día, igual para todos y sin internet (ver *Reto diario*) | no |
| `achievements` | logros: catálogo de datos, estadísticas de toda la vida y desbloqueo (ver *Logros*) | no |
| `i18n`, `lang-en*` | idiomas: traducción español → inglés al dibujar el texto (ver *Idiomas*) | no |
| `mobile` | modo celular: interfaz grande según el tamaño de la pantalla (ver *Celular: interfaz grande*) | mínimo |
| `news` | noticias del celular (nunca dejan la meta inalcanzable) | no |
| `ui` | interfaz “modo inmediato” sobre objetos Texto/Icono/Painter | sí |
| `map` | mapa isométrico 2.5D (ciudad en relieve), cámara que encuadra toda la red, estaciones, jugador | sí |
| `phone` | celular: Noticias, Ruta, Saldo, Ajustes | sí |
| `fx` | efectos visuales: iluminación dinámica, partículas, bruma, viñeta (ver *Efectos visuales*) | sí |
| `a11y` | ajustes de accesibilidad: calidad de efectos y reducir movimiento (ver *Accesibilidad*) | sí |
| `perf` | vigila los FPS y baja los efectos solos si el juego se arrastra; contador con F3 (ver *Rendimiento*) | sí |
| `audio` | música de fondo, tren lejano cada 60 s y efectos de interfaz (ver *Música y sonido*) | sí |
| `scene-*` | controlador de cada escena (Menu, Tutorial, Nivel, Resultado) | sí |

En GDevelop cada módulo es una hoja de **eventos externos** `Mod_<nombre>` y cada escena los enlaza.

> **Flujo de trabajo:** el código vive en `src/`. Tras editarlo ejecuta `python3 tools/build_project.py` para regenerar
> `UrbanMex.json`. Si prefieres editar dentro de GDevelop, hazlo en las hojas `Mod_*` y copia el cambio de vuelta a `src/`
> antes de volver a generar (el generador sobrescribe las escenas y los eventos externos).
> Para cambiar **datos o balance** no hace falta tocar código: edita `My project/data/*.json`.

## Pruebas y balance
```
npm test            # pruebas de reglas + prueba de humo (un bot juega los 10 días con clics sobre el proyecto generado)
npm run balance     # ¿todos los niveles son ganables? (tools/solver.py)
```

## Progreso y selector de niveles

- **Guardado:** al ganar un nivel se guarda el progreso (niveles completados, y los ajustes: doble clic y tutorial visto) en `localStorage` con la clave `UrbanMex_save_v1` (`U.Save` en `src/core.js`). Es el mismo almacenamiento que usan las acciones de *Almacenamiento* de GDevelop: persiste entre partidas en el navegador y en las exportaciones de escritorio/móvil. Sin almacenamiento disponible el progreso solo dura la sesión.
- **JUGAR:** siempre te lleva al primer nivel que aún no has completado (si perdiste un nivel, vuelves a él; si ya completaste todos, al último) y el botón dice a cuál entras: `JUGAR / NIVEL 3 - MIÉRCOLES / Cuatro Caminos > Tasqueña`, con un cuadrito por nivel (verde = completado) y el contador de niveles completados.
- **SELECCIONAR NIVEL:** muestra los 10 niveles en dos filas (`SEMANA 1` y `SEMANA 2`); solo los completados tienen botón `REJUGAR`. El siguiente aparece como `SIGUIENTE` (se entra con JUGAR) y los demás como `BLOQUEADO`. `BORRAR PROGRESO` (pide un segundo toque para confirmar) reinicia el guardado.
- Todo el juego usa ahora la palabra **NIVEL** (antes DÍA) en el menú, el HUD, el aviso de inicio y el resultado.

## Combis y doble clic

- **Rutas de combi:** 9 conexiones extra (4.º valor `"combi"` en `conexiones.json`) unen estaciones algo separadas que el Metro no conecta directo: Colegio Militar–Guerrero, Balderas–Zócalo, Deportivo 18 de Marzo–Eduardo Molina, Buenavista–San Cosme, Isabel la Católica–Lagunilla, Merced–Moctezuma, San Lázaro LB–Terminal Aérea, Morelos–San Antonio Abad y **Coyoacán (L3)–Pantitlán (L1)**. En el mapa son líneas **naranjas punteadas** con un microbús; en el panel de viaje aparecen como `COMBI`.
- **Reglas:** cada tramo cuesta `config.combi` (hoy $10 y 5 de stamina, el Metro cuesta $5 y 5 por estación) y el tiempo indicado en la conexión. No les afectan las fallas de las líneas del Metro (sí los bloqueos de sus estaciones) y nunca cuentan como transbordo.
- **Combi larga con tarifa propia:** Coyoacán–Pantitlán (≈12 casillas) cuesta 35 min, $40 y 55 de stamina (`[a, b, tiempo, "combi", dinero, stamina]` en `conexiones.json`); con la tarifa normal rompía el balance de los niveles 2 a 5.
- **Balance:** se eligieron con un solucionador para que ningún día se vuelva trivial: los días 2 a 5 siguen exigiendo comprar Monster (`npm run balance`).
- **Doble clic = viajar sin confirmar:** doble clic en una estación **vecina** (conectada a la que ocupa el jugador, por Metro, transbordo o combi) viaja ahí de inmediato, sin abrir el panel de confirmación. Con cualquier otra estación funciona como un clic normal (no viaja). Se activa y desactiva en **celular > AJUSTES > DOBLE CLIC VIAJAR** (por defecto, activado).

## Mapa isométrico

- La cuadrícula lógica (`x`, `y` en `estaciones.json`) no cambió; `src/map.js` solo la proyecta: `pantalla.x = OX + (x - y) * 24`, `pantalla.y = OY + (x + y) * 12` (casilla de 48x24 px, estilo Age of Empires / Clash of Clans).
- Bajo las líneas hay una isla de ciudad con edificios en relieve (`EdificioIso`, sprites `iso_edificio_*.png` y `iso_parque.png`), avenidas y andenes de colores. El suelo se dibuja una sola vez; cada fotograma solo se redibujan las vías.
- Al abrir un día la cámara **encuadra toda la red** (sin mover ni acercar). Controles arriba a la izquierda: `-` / `+` (zoom), `TODO` (volver al encuadre), `YO` (seguir al jugador con zoom) y `ABC` (mostrar todos los nombres; por defecto solo se ven los de la estación actual, la meta, el inicio, las vecinas y la que señalas).

## Celular, líneas y tiendas

- **Celular ocultable:** el botón `X` de su esquina lo oculta (el mapa se centra en todo el ancho) y el icono de la esquina superior derecha lo vuelve a mostrar. Si llegan noticias con el celular oculto, el icono parpadea con el número de noticias sin leer; al abrirlo va directo a Noticias.
- **Avisos dentro del celular:** una noticia nueva aparece como notificación en la parte alta de la pantalla del propio celular (tocarla abre Noticias). Ya no hay ventanas flotantes fuera del celular.
- **App LINEAS:** muestra el color de cada línea (1 rosa, 2 azul, 3 verde, 5 amarilla, B gris), cuántas estaciones tiene y, al tocarla, la resalta en el mapa. Al final de la lista hay una fila apagada, `LÍNEA 12 · DORADA · NO INCLUIDA`: el juego solo modela esas cinco líneas (más las rutas de combi) y varios jugadores de la presentación en itch.io la echaron de menos, así que se dice dentro del juego en vez de dejar la duda. No se puede tocar, y desaparece sola si algún día `lines` en los datos (`tools/make_data.py`) incluye la `12`. No explica el motivo porque el juego no lo dice. También explica qué es un bloqueo (se cierra *solo esa estación*, no toda la línea), un peligro y un retraso. Las tarjetas de noticias llevan cuadritos con el color de las líneas que tocan y los textos dicen el color ("LÍNEA 3 (VERDE)").
- **Tiendas:** además de las 7 originales hay 3 nuevas (`Balderas`, `San Antonio Abad`, `Guerrero`), elegidas por estar en nodos centrales a mitad de camino de varias jornadas y lejos de otra tienda; así cada jornada tiene al menos 3 tiendas junto a su ruta más corta. Se definen en `tools/make_data.py` (`EXTRA_SHOPS`) y en `estaciones.json` (`"shop": true`).
- Noticias, avisos y ventanas de inicio de día usan letra de 12 px (antes 8 px).
- Probar sin GDevelop: `npm test` (incluye comprobar que ninguna estación queda fuera de pantalla ni bajo la interfaz).

## Noticias y bloqueos

- **Las noticias solo ocurren cuando el jugador se mueve:** nunca llegan con el reloj o mientras piensas. La primera (siempre de seguridad) llega tras el primer movimiento y después una cada 2 o 3 movimientos con 75 % de probabilidad (`config.news`: `firstAfterMoves`, `everyMoves`, `chance`; `News.onMove` en `src/news.js`). Una noticia nunca repite un bloqueo que ya existe en el nivel.
- **Bloqueos al empezar cada nivel:** N2 **Juárez** y **Zócalo** · N3 **Allende** · N4 **Tlatelolco** y **Pantitlán** (línea 1) · N5 Isabel la Católica, Pino Suárez, Candelaria y **Coyoacán** (definidos en `LV` de `tools/make_data.py`).
- **Estaciones eliminadas del juego:** Niños Héroes y Potrero (línea 3), Popotla y Xola (línea 2). La línea sigue pasando: sus vecinas quedan conectadas directo (un tramo normal de 5 min). Son 79 estaciones y 85 tramos de Metro.
- **Balance:** al acortarse las rutas se bajó la stamina máxima de N2 (100), N3 (90) y N4 (105) para que los niveles 2 a 5 sigan exigiendo comprar Monster (`npm run balance`).

## Efectos visuales

Capa de acabado "alta fidelidad" sobre el dibujo original: **no cambia ningún personaje, objeto ni composición**, solo luz, material y atmósfera.

- **Arte (`tools/make_art.py`)**: los sprites conservan siluetas, tamaños y ventanas encendidas, pero ahora tienen material (degradado con oclusión ambiental junto al suelo, juntas de piso, grano sutil), luz cálida desde la izquierda y ambiente frío en sombra, ventanas con brillo y aristas suavizadas en lugar de líneas negras. Los 10 sprites `fx_*.png` (luz, mota, niebla, viñeta, destello, sombra, haz, bruma) son suaves y se marcan con suavizado en el proyecto; el pixel art sigue en `nearest`.
- **Suelo y vías (`src/map.js`)**: asfalto con degradado y grano, bordillos, manzanas con relieve, **sombras suaves** de cada edificio (según su altura, hacia la derecha y abajo), charcos de luz bajo cada estación, vías con halo y reflejo.
- **Iluminación dinámica (`src/fx.js`, capa `FX` entre el mapa y la interfaz)**: luz bajo cada estación (más fuerte en la actual, la meta, el inicio, las vecinas y las que señalas), luz cálida y sombra de contacto que siguen al jugador, haz de luz en la meta y **gradación según la hora del nivel** (mañana cálida → mediodía → hora dorada → anochecer violeta).
- **Partículas sutiles**: polvo y bokeh con **paralaje** al mover la cámara, bancos de niebla a la deriva y destellos en la meta, el inicio y las tiendas. Sus posiciones son una función pura del tiempo (reproducibles).
- **Profundidad de campo ligera**: bruma arriba (lo lejano), oscurecimiento abajo y viñeta; el menú suma resplandor de ciudad, luz del tren y estrellas que centellean; Tutorial y Resultado llevan viñeta, bruma y polvo (resplandor verde o rojo según ganes o pierdas).
- **Calidad**: `U.session.fxQuality = 'high'` (por defecto) | `'low'` (menos partículas y luces) | `'off'` (sin efectos; vuelve la sombra original del jugador). Se cambia desde el juego en *Accesibilidad* y se guarda.
- **Vista previa sin GDevelop**: `node tools/dump_scene.js . Nivel salida.json --level 1 --minute 1150` y `python3 tools/render_preview.py salida.json . salida.png` generan un PNG aproximado (soporta mezcla aditiva y multiplicar). No es el render real de la GPU ni reproduce efectos de capa de GDevelop.

## Música y sonido

Todo el audio se **sintetiza** con `python3 tools/make_audio.py` (numpy + scipy + ffmpeg con libvorbis): no hay muestras ni descargas, así que no hay derechos de terceros. Los volúmenes (0 a 100) están en `src/audio.js` y son bajos a propósito.

| Archivo | Qué es | Volumen en el juego |
|---|---|---|
| `musica_menu.ogg` (64 s) | pad cálido y arpegios suaves de piano eléctrico (Am9 · Fmaj9 · Cmaj9 · G6). Menú, Tutorial y Resultado | 40 |
| `musica_nivel.ogg` (58 s) | más luminosa, lenta y espaciada (Dmaj9 · Bm9 · Gmaj9 · A6/9). Durante el nivel | 40 |
| `tren_a.ogg` / `tren_b.ogg` (16 s) | tren lejano: retumbo, zumbido con efecto Doppler, soplo de aire y golpeteo entre vagones; pasa de izquierda a derecha y al revés | 28 |
| `sfx_*.ogg` | clic, selección, viaje, noticia, moneda, tienda, suerte, error, ganar y perder | 34 a 48 |
| `peligro_loop.ogg` (5 s) | **apuro**: latido a 96 lpm (con armónicos medios para que se oiga en bocinas chicas) + tic-tac + pitido tenso (segunda menor) + zumbido grave, bucle sin costura | 46 |
| `sfx_alerta.ogg` (0.6 s) | aviso de dos pitidos agudos y un golpe grave, una sola vez al **entrar** en apuro | 46 |
| `sfx_asalto.ogg` (~1.3 s) | **asalto**: golpe seco de ataque brusco (ráfaga de ruido, golpe grave y racimo disonante); reemplaza al antiguo `sfx_robo` | 46 |

- **Tren de fondo:** suena **cada 60 s** (el primero a los 20 s), alternando el lado por el que pasa, unos 8 dB por debajo de la música para que apenas se note (`TRAIN_EVERY`, `TRAIN_FIRST` y `TRAIN_VOL` en `src/audio.js`).
- **Música:** las dos pistas son bucles sin costura (la cola de la reverb da la vuelta). Al pasar de una a otra, la anterior baja con un fundido de 1.8 s; entre Menú, Tutorial y Resultado la música no se reinicia (por eso las escenas tienen `stopSoundsOnStartup` en falso).
- **Tres módulos de volumen** (Menú → `AJUSTES` → `SONIDO`, y en el celular la app `SONIDO`, también desde AJUSTES): cada uno con sus botones `-` / `+`, una barra de 10 pasos (se toca el paso que quieras) y `MUDO` / `ACTIVAR`:
  - **MUSICA GENERAL:** la música de fondo. Se oye el cambio en vivo y sin saltos.
  - **SONIDOS GENERALES:** clics, selección, viaje, noticias, moneda, tienda, suerte, error, ganar / perder y el tren lejano.
  - **PELIGRO Y APURO:** el latido de apuro y el golpe de asalto.
  El nivel va de 0 a 10; el 7 (de fábrica) deja los volúmenes base de la tabla, y el 10 los sube ×1.43. Los tres se guardan con el progreso (`vol` en `UrbanMex_save_v1`); un guardado anterior con el interruptor único `audio: false` se entiende como los tres en silencio. Al cambiar un nivel suena una muestra (la del asalto no se repite en menos de 0.7 s).
- **Apuro:** mientras queda **menos del 15 % del tiempo del día, del dinero** con el que empezó el nivel **o de la energía** (stamina) máxima (y la partida sigue; con 0 de dinero o de energía la partida termina), entra con un fundido de 1.6 s el latido (canal de música 2) y la música baja a 60 % para que se note; al dejar de haber apuro, o al terminar la partida, sale con un fundido de 1.2 s. Con el módulo en MUDO no suena ni baja la música. El umbral y los volúmenes están en `ALERT` de `src/audio.js`.
- **Segundo plano (`AL SALIR DE LA VENTANA`):** cuando la ventana pierde el foco (cambiar de ventana o de pestaña, minimizar) **todo el audio se pausa** (`pauseAllActiveSounds`) y se reanuda al volver (`resumeAllActiveSounds`). Mientras tanto no empieza ningún sonido y el tren de 60 s espera, así que nada suena de golpe al regresar. Se escucha `blur` / `focus` de la ventana y `visibilitychange` del documento (una sola vez). Si el aviso llega antes de que el audio haya empezado, la música arranca al volver. El ajuste `PAUSAR` / `SEGUIR` está en el menú `SONIDO`, en la pausa y en la app `SONIDO` del celular, y se guarda (`bg` en `UrbanMex_save_v1`; por defecto pausa, un valor dañado se ignora). Si el motor no pudiera pausar, no se rompe nada.
- **Asalto:** al ser asaltado suena `sfx_asalto` con el volumen de PELIGRO Y APURO (silenciar los sonidos generales no lo silencia).
- **Para cambiar la música:** edita los acordes en `compose(...)` de `tools/make_audio.py` y vuelve a ejecutarlo; luego `python3 tools/build_project.py`.
- Los navegadores no dejan reproducir audio hasta el primer clic de la persona; GDevelop/Howler lo reintenta solo en cuanto hay interacción.

## Responsivo (cualquier ventana)
La interfaz y el mundo están dibujados en coordenadas fijas de 1280x720, así que el juego mantiene esa resolución lógica
(`adaptGameResolutionAtRuntime: false`, `sizeOnStartupMode: ""`). GDevelop escala el lienzo para que quepa entero en la ventana,
conservando la proporción 16:9 y centrándolo: en ventanas verticales o muy anchas aparecen franjas oscuras arriba/abajo o a los lados,
pero nada se recorta y los clics siguen cayendo en el botón correcto. Antes la resolución se adaptaba al ancho de la ventana y, en
ventanas estrechas, el menú y el mapa quedaban cortados. En móvil se juega en horizontal (`orientation: landscape`) con la interfaz grande (ver *Celular: interfaz grande*).

## Mapa menos saturado (estaciones y rutas secundarias)
La cuadrícula lógica de `estaciones.json` no cambia; `src/layout.js` (funciones puras) decide cómo se acomoda en pantalla:
- **Estaciones más separadas:** el mapa multiplica las coordenadas por `K = 1.3` (antes las líneas 2 y 3 tenían las estaciones a una sola casilla y se tocaban). La cámara encuadra la red completa, por eso el zoom inicial baja de ~97% a ~76%.
- **Plaza despejada:** alrededor de cada estación (1.9 casillas) no hay edificios ni parques, y en 3.2 casillas solo edificios bajos. La ciudad tiene menos densidad (40% edificios, 10% parques, antes 52% y 8%) y las calles de todas las rutas quedan libres. Los edificios siempre se dibujan por debajo de las vías.
- **Combis y transbordos por las calles:** ya no son diagonales rectas que cruzan todo el mapa. Siguen la cuadrícula (tramos en los ejes, máximo 2 codos); para cada ruta se elige, entre unos 40 trazados candidatos, el que menos se encima con el Metro, menos lo cruza, menos pasa pegado a estaciones ajenas y menos se mezcla con otras rutas secundarias. Es determinista. Las líneas del Metro siguen rectas. Se dibujan como calle angosta con codos redondeados, el jugador las recorre siguiendo los codos y el microbús va a la mitad del recorrido.
- Los nombres de estación crecen hasta 35% cuando el zoom baja de 100%, para seguir legibles.
Los ajustes (`K`, `PLAZA`, `CALM`, `BUILD_P`, pesos del puntaje) están al inicio de `src/layout.js` y `src/map.js`.

## Salir del juego
El menú principal tiene un botón **SALIR** hasta abajo. Abre la ventana «SALIR DEL JUEGO» (CANCELAR / SI, SALIR); con SI se guarda el progreso y se pide cerrar el juego (`STOP_GAME`, que cierra la ventana de GDevelop o la app de escritorio / móvil). Un navegador no deja que un juego cierre su propia pestaña, así que ahí se muestra «GRACIAS POR JUGAR! Ya puedes cerrar esta ventana.» con un botón para volver al menú. Mientras la ventana está abierta, nada de lo de abajo responde al ratón.

## Por qué no puedes viajar
Cuando un viaje no se puede hacer, el panel de la estación ya no se queda mudo: el botón sigue siendo tocable (suena el efecto de error) y el panel muestra, en rojo, **qué falta con los números reales** y qué hacer. Lo calcula `Rules.explain(run, destino)`, que usa el mismo `canTravel` que el viaje (así el texto nunca contradice a la regla):

| Motivo | Qué dice |
|---|---|
| Stamina | «Te faltan 25 de stamina.» + «La combi gasta 55 de stamina y tienes 30. Mejor el Metro.» (si ni para el Metro alcanza, no lo sugiere; en el Metro sugiere un Monster en una tienda) |
| Dinero | «Te faltan 20 peje-coins.» + «La combi cuesta 40 y tienes 20. El Metro cuesta 5.» |
| Anochece | «Ya no llegas a tiempo.» + cuánto dura el viaje y cuántos minutos quedan |
| Bloqueada / sin ruta | «Estacion bloqueada» / «Sin ruta directa» (también al tocar esas estaciones en el mapa) |

El costo que falta se pinta en rojo en la fila de costos. El doble clic en una vecina que no puedes pagar tampoco viaja: abre el panel con el motivo. Para verlo sin jugar: `node tools/dump_scene.js . Nivel out.json --at Coyoacán --select Pantitlán --stamina 30` y luego `render_preview.py`.

### Qué estaciones puedes alcanzar (marcadas en el mapa)
Antes las vecinas solo latían en blanco y no se sabía a cuáles podías ir. Ahora cada vecina de tu estación se marca **sobre la estación, no sobre las líneas** (`MapView.reachable`, que usa el mismo `canTravel` que el viaje):

| Marca | Significa |
|---|---|
| Aro **verde** latiendo + insignia ✓ verde | Puedes ir ya |
| Aro **rojo** fijo + insignia ✕ roja | Está conectada, pero hoy no te alcanza el dinero, la stamina o la hora (tócala y el panel dice qué falta) |
| Aro **morado**, sin insignia | Bloqueada (noticias o huelga) |

Los aros llevan borde blanco para que se vean aunque la línea sea verde; la insignia va al costado de la estación y encima de estaciones y nombres (las líneas verticales van muy juntas y una flecha arriba quedaba tapada) y **se distingue por la forma** (✓ / ✕), no solo por el color. La insignia vive en su propio Shape Painter (`marks`) que solo se redibuja cuando cambia el estado de las vecinas, no en cada fotograma. La `LEYENDA` del nivel incluye ✓ `Puedes` y ✕ `Falta` (en modo celular, 3 columnas y sin `Tu`, para que quepan con letras de 12 px), y el tutorial (`ELIGE UNA VECINA`) lo explica.

### Asaltos: zonas reportadas y por qué te asaltaron
Una noticia de asaltos marca estaciones como **zona reportada** (`run.danger`). Antes el mapa no las mostraba y el mensaje del asalto solo decía "Debiste leer las noticias…", así que los robos parecían caprichosos. Ahora:

- **Mapa:** cada estación reportada lleva un triángulo amarillo con "!" arriba a la izquierda (se dibuja en el Shape Painter `marks`, que solo se redibuja cuando cambian las vecinas o las zonas reportadas). La `LEYENDA` lo incluye como `Riesgo`.
- **Panel de la estación:** al elegir una estación reportada dice `ZONA REPORTADA: 40 % DE ASALTO` (en celular, `REPORTADA: 40 % ASALTO`). El número sube con la **hora pico** (+15 %) porque es exactamente el que se aplicará al salir: `Rules.robberyRisk` y `Rules.travel` comparten la misma cuenta (`base − suerte + extra de hora pico`, tope 95 %), así que lo que se ve nunca contradice lo que pasa.
- **Mensaje del asalto:** cita la noticia que reportó la estación y a qué hora (`run.dangerInfo`, se guarda la primera), el riesgo que tenías y, si hubo, el extra de la hora pico; también queda en el celular. Pasar de suerte dice el riesgo que corriste.
- **No cambia el balance:** probabilidades, pérdidas y noticias son las mismas; solo se muestran.

## Créditos
Botón **CREDITOS** dentro de `AJUSTES` (menú principal). Muestra:

- **Realizado en:** Universidad Autónoma de Nayarit y Unidad Académica de Economía (las entidades donde y por las que se realizó el proyecto).
- **Equipo:** Fabian Enrique Real Ramirez (desarrollo del juego), Edwin Alberto Barrera Franco (diseñador) y Oscar René Domínguez (colaborador). Cada nombre va en dos líneas (nombres / apellidos) para que quepa en su tarjeta.
- **Hecho con:** GDevelop 5, con el arte y el audio generados por código (`tools/`), y la aclaración de que es un proyecto escolar sin fines de lucro y no afiliado al Metro de la CDMX.

Todo el texto vive en un solo lugar, `U.CREDITS` (`src/scene-menu.js`): para cambiar un nombre o un rol basta editarlo ahí. Las instituciones van en formato título (con acentos) porque la fuente pixel del juego dibuja mal los acentos en mayúsculas. Vista previa: `node tools/dump_scene.js . Menu out.json --view credits`.

## Pausa dentro del nivel
Se pausa con **Esc**, con **P** o con el botón **PAUSA** de la barra de arriba (junto al celular). No hay pausa cuando el día ya terminó.

- **Qué se congela:** el mapa y el jugador (un viaje a medias espera y termina al continuar), los efectos, los mensajes flotantes y avisos del celular, y el reloj del tren de 60 s. El reloj del juego solo avanza al viajar, así que no corre mientras tanto.
- **Audio en pausa:** la música baja a 35 % (`ALERT.pauseDuck`), el bucle de apuro se apaga con fundido y, al continuar, vuelve **sin repetir** el aviso de entrada.
- **Menú:** CONTINUAR · SONIDO (los tres volúmenes con MUDO, el mismo panel del menú principal) · ACCESIBILIDAD · **REINICIAR NIVEL** · SALIR AL MENU, que pide confirmación (CANCELAR / SI, SALIR). En SONIDO, ACCESIBILIDAD o en cualquier confirmación, Esc regresa un paso.
- **Reinicio rápido:** `REINICIAR NIVEL` pide confirmación (CANCELAR / SI, REINICIAR) y, al aceptar, reemplaza la escena `Nivel` (`um.restartLevel`, igual que SALIR AL MENU usa `um.exitToMenu`): el mismo nivel arranca de cero con su ventana de inicio. Antes solo había REINTENTAR en la pantalla de resultado, es decir, tras perder o ganar. No cuenta como intento del reto diario (los intentos se registran al terminar el día) y **no existe en el modo infinito**, donde una derrota termina la racha y no se puede reintentar la ronda. Las pruebas tocan los botones por su id (`pbtn`), no por coordenadas, porque la altura del menú depende de si hay REINICIAR.
- Lo de abajo se ve atenuado y no responde al ratón; un aviso pendiente (noticia, evento) reaparece al continuar.
- Vista previa: `node tools/dump_scene.js . Nivel out.json --pause main|sound|confirm` y luego `render_preview.py`.

## Accesibilidad

Dos ajustes, que se guardan en el navegador junto con el progreso (`fx` y `calm`; un valor dañado se ignora):

- **Efectos visuales:** `ALTOS` (por defecto), `BAJOS` o `NINGUNO`. Se aplican de inmediato (si el juego se arrastra, `perf.js` también los baja solo; ver *Rendimiento*).
- **Reducir movimiento:** apagado por defecto. Al encenderlo el borde rojo del apuro queda fijo (sin latido), el asalto no destella ni sacude el mapa (el borde y la onda siguen avisando), y los parpadeos y temblores del HUD y del celular se quedan fijos.
- **Aviso que no depende del color:** cuando algo se agota, el HUD muestra además un `!` junto a la barra de energía, el dinero o la hora, con o sin reducir movimiento.
- **Dónde está:** Menú → `AJUSTES` → `ACCESIBILIDAD`; dentro del nivel, en la pausa (`ACCESIBILIDAD`) y en el celular (`AJUSTES` → `ACCESIBILIDAD >`). Esc vuelve al menú de pausa.
- **Corrección incluida:** el botón `<` de las apps del celular intentaba dibujar una app inexistente en el mismo fotograma; ahora vuelve al inicio sin error.

## Resultado motivador

Al terminar la jornada la pantalla Resultado muestra cómo te fue y qué hacer para mejorar:

- **Tres estrellas por nivel** (`Rules.score`): **LLEGAR** (llegaste a la meta), **AHORRAR** (terminaste con al menos el 65 % del dinero que habría dejado la mejor ruta; `Rules.SAVER_KEEP`, alcanza aunque compres un Monster) y **SIN ASALTOS**. Cada estrella dice qué lograste o qué te faltó (por ejemplo "Termina con 56 o más"). Aparecen una por una con un "ding"; con *Reducir movimiento* no rebotan.
- **Consejo para la estrella que falta** y título según el resultado (`PERFECTO!`, `MUY BIEN!`, `LLEGASTE!`).
- **Mejor marca por nivel** (más estrellas; a igual de estrellas, más dinero), guardada con el progreso (`best`; los valores dañados se ignoran uno por uno). Avisa `NUEVO RECORD!` con la marca anterior. En el menú, cada nivel completado muestra sus estrellas y la pantalla principal el total (`4/15 estrellas`). `BORRAR PROGRESO` también borra las marcas.
- **Botón `MEJORAR ESTRELLAS`** para repetir el nivel si no conseguiste las tres.
- **Al perder:** `CASI!` si te faltaron 3 estaciones o menos, barra de avance (estaciones recorridas del camino más corto) y un consejo según la causa (stamina, dinero, noche o rutas bloqueadas; `endCause` en la partida).
- Al ganar el último nivel de una semana (5.º y 10.º): `COMPLETASTE LA SEMANA 1!` con las estrellas de esa semana; al ganar el 10.º: `COMPLETASTE TODOS LOS NIVELES!` con las estrellas de los 10.
- Vista previa: `node tools/dump_scene.js . Resultado r.json --result win --stars 2 --record old --frames 40` (o `--result lose --left 2 --cause money`).

## Tutorial

`COMO JUGAR` (y la primera vez que pulsas `JUGAR`) abre un tutorial de **6 páginas**, cada una con una demo animada a la derecha:

1. **El objetivo:** sales a las 7:00 AM y llegas antes del límite (barra de tiempo).
2. **Cómo moverte:** las estaciones vecinas se iluminan, `VIAJAR`, doble clic, combis y transbordos.
3. **Tus recursos:** tiempo, stamina y dinero se gastan al viajar; con menos del 15 % se ponen rojos con `!`, igual que en el HUD.
4. **El celular:** las seis apps, resaltadas una a una, y que las noticias son la guía.
5. **Peligro y apuro:** noticia de robo, atajo peligroso frente a rodeo seguro, bloqueos y señales de apuro.
6. **Estrellas y controles:** las tres estrellas, `Esc`/`P` para pausar y doble clic.

- **Navegación:** `SIGUIENTE >` / `< ANTERIOR`, los puntos de abajo (saltan a una página), `SALTAR` (o `Esc`) para salir y las teclas `←` `→` y `Enter`. Solo la última página lleva a jugar (`A JUGAR!`, o `ENTENDIDO!` si vienes del menú). Al terminar o saltar se marca el tutorial como visto (`seenTutorial`).
- **Los números no están escritos a mano:** tiempos, costos, Monster, combi, pérdida por robo y umbral de apuro salen de `config.json` y de `Rules.URGENT_BELOW` (`U.TutorialPages(config)`); si cambias el balance, el tutorial se actualiza solo. Una prueba comprueba que cada texto cabe en su tarjeta.
- **Accesibilidad:** con *Reducir movimiento* las demos quedan fijas.
- **Vista previa:** `node tools/dump_scene.js . Tutorial t.json --page 2 --frames 30` (páginas 0 a 5).

## Eventos del día
Cada día puede traer condiciones que cambian las reglas mientras dura su ventana de tiempo. El reloj solo avanza al viajar, así que la ventana se mira **a la hora en que sales**.

| Evento | Qué cambia | Dónde sale |
|---|---|---|
| **Lluvia** | Metro `+2 min` y `+1` de stamina por tramo; la **combi** se atasca (`+10 min`). | Martes 8:00–11:00, jueves 8:00–10:00, viernes 9:00–12:00 |
| **Hora pico** | Metro `+4 min` por tramo y `+15 %` de probabilidad de asalto en zonas reportadas (la combi no se afecta). | Lunes 7:00–9:30, viernes 7:00–9:30 |
| **Huelga** | Una línea completa queda **cerrada** (como un bloqueo) hasta la hora indicada, y luego reabre sola. | Miércoles: línea 3 hasta 10:30; jueves: línea 1 hasta 9:30; viernes: línea 3 hasta 10:00 |

- **En el juego:** la ventana de inicio dice qué eventos trae el día; debajo de la barra de arriba hay una ficha por evento (en marcha o por venir, con su hora; las terminadas desaparecen). El panel de la estación nombra lo que encarece ese tramo (`LLUVIA +2min +1sta`). Al cruzar la hora de un evento llega una **noticia** al celular, y con la lluvia el mapa se ve más frío y caen gotas (respeta *Efectos visuales* y *Reducir movimiento*).
- **Huelga y esperar:** una estación cerrada por huelga explica el motivo y la hora en que reabre. La ficha de la huelga tiene un botón **ESPERAR** que adelanta el reloj hasta que reabra la línea; y si **solo** te frena la huelga (no te queda ninguna salida), el juego espera por ti en lugar de dar la partida por perdida (si reabre ya de noche, sí termina).
- **Tu estación de salida nunca se cierra** por huelga (aunque su línea sí), para que el día no empiece encerrado.
- **Una noticia manda sobre la huelga:** si una noticia bloquea una estación que ya estaba en huelga, ese bloqueo sigue cuando la línea reabre (`run.striking` guarda solo los cierres por huelga).
- **Datos, no código:** los efectos y la ventana por defecto viven en `config.json → events`; cada nivel declara los suyos en `niveles.json → events` (`{"id":"lluvia","from":480,"to":660}`, `{"id":"huelga","line":"3","until":630}`). `Events.validate` revisa al cargar que el id exista, la línea exista y la ventana quepa en el día. `tools/make_data.py` es la fuente (`EVENTS` por nivel).
- **Reglas:** `Events` (puro) calcula ventanas y extras; `Rules.canTravel/travel` los suman (`cost.event`), `Rules.syncEvents` abre y cierra las líneas en huelga, `Rules.wait` espera y `News.event/drain` los anuncian.
- **Balance:** los niveles con huelga siguen teniendo ruta con la línea cerrada (hay una prueba). `node tools/solve_events.js [nivel]` busca la mejor partida exacta (rutas, Monster y esperas) y dice si la 2.ª estrella sigue siendo posible; por eso el **nivel 5** empieza con `190` de dinero en lugar de `170` (con 170 la estrella de ahorro ya era imposible: obligaba a un Monster y la meta de ahorro quedaba por encima del mejor final).

## Semana 2 (niveles 6 a 10)
Cinco niveles más después de la semana 1; se desbloquean en orden igual que los otros. Rutas nuevas, más largas y con más eventos del día.

| # | Día | Ruta | Eventos | Qué lo hace distinto |
|---|---|---|---|---|
| 6 | Lunes 2 | Hangares → Cuatro Caminos | hora pico, lluvia | Sin Monster; Guerrero bloqueada alarga el camino |
| 7 | Martes 2 | Ermita → Indios Verdes | lluvia, huelga L5 (hasta 9:00) | Stamina máxima 80: hace falta 1 Monster |
| 8 | Miércoles 2 | Buenavista → Universidad | hora pico, lluvia, huelga LB (hasta 9:30) | Juárez bloqueada y la línea de tu salida en huelga: ¿rodeo o esperar? |
| 9 | Jueves 2 | Instituto del Petróleo → Tasqueña | hora pico, huelga LB (hasta 9:30) | Ruta de 20 tramos; La Raza bloqueada |
| 10 | Viernes 2 | Tasqueña → Politécnico | los tres, huelga L1 (hasta 9:00) | El examen final: 21 tramos y los tres eventos |

- Todos son ganables **con sus eventos puestos** y con la estrella de ahorro posible (se comprobó con `node tools/solve_events.js`, que ahora poda por cota de dinero y resuelve los 10 niveles en menos de 30 s). Cada nivel exige como máximo **1 Monster**: con 2 la estrella de ahorro sería imposible (hay una prueba que lo vigila).
- El selector de niveles pasa a **dos filas de 5**, y el resumen de fin de semana sale al ganar el 5.º y el 10.º nivel.
- Los datos viven en `tools/make_data.py` (`WEEK2`, `LV`, `EVENTS`); la estación de salida nunca se cierra por huelga.

## Modo infinito
Se **desbloquea al completar los 10 niveles** (en `MAS MODOS` aparece `INFINITO - BLOQUEADO` hasta entonces). Cada **ronda** es un día nuevo con ruta al azar; si la ganas pasas a la siguiente, y **la racha termina al perder una ronda**.

- **Ruta al azar:** salida y meta salen de cualquier estación (con una distancia que crece con las rondas), más bloqueos y eventos del día al azar. Todo se genera con una **semilla**: la misma semilla y ronda dan siempre el mismo nivel (`Infinite.level(data, semilla, ronda)`), así que se puede reproducir y probar.
- **Dificultad por ronda:** tramos de la ruta más corta de 8-14 en la ronda 1, subiendo hasta 18-34 en la 11 (después se mantiene); 0 bloqueos en las rondas 1-2 y uno más cada 3 rondas (máximo 3); 1 evento al inicio, 2 desde la ronda 4 y los 3 desde la 7.
- **Siempre ganable:** cada ronda se comprueba antes de jugarse con un jugador automático que la termina con las reglas reales (esperando las huelgas y comprando Monster si hace falta); si no la gana, se descarta y se prueba otra (hasta 60 intentos, con un nivel de respaldo hecho a mano por si acaso). Los bloqueos y las huelgas nunca dejan la meta sin ruta, y la huelga nunca cierra la meta.
- **Mismo balance que los niveles:** el dinero y la stamina salen de la ruta: como máximo **1 Monster** obligatorio y la estrella de ahorro siempre cabe. Con `node tools/solve_events.js infinite SEMILLA DESDE HASTA` el buscador exacto confirma las rondas (probado con semillas 42 y 7, rondas 1-14: todas ganables y con la estrella de ahorro posible).
- **En el juego:** el HUD, la ventana de inicio y el celular dicen `RONDA n`; la ventana de inicio muestra la racha (rondas y estrellas). Las rondas **no** cuentan como niveles completados ni tocan las marcas de los niveles.
- **Resultado:** `SIGUIENTE RONDA >` al ganar y `NUEVA RACHA` al perder (semilla nueva, ronda 1); muestra `RACHA: n rondas - m estrellas (mejor: k rondas)` o `NUEVA MEJOR RACHA!`.
- **Mejor racha:** se guarda (`inf` en el guardado: más rondas; a igual de rondas, más estrellas; los valores dañados se ignoran) y se muestra en el menú. `BORRAR PROGRESO` la borra.
- **Archivos:** `src/infinite.js` (generador, jugador automático, racha), `Rules.createRun(data, -1, rnd, nivel)` acepta un nivel ya armado, `Save.recordStreak`.

## Menú más limpio
El menú principal quedó con lo esencial para que no se vea saturado: al centro **`JUGAR`** (al nivel que toca), **`SELECCIONAR NIVEL`**, **`MAS MODOS`**, **`LOGROS n/23`** junto a **`AJUSTES`** y, hasta abajo, **`SALIR`**. Antes eran diez botones y una tarjeta grande de reto diario.

- **`AJUSTES`:** `SONIDO`, `ACCESIBILIDAD`, `ENGLISH` / `ESPANOL`, `COMO JUGAR` y `CREDITOS`. Cada pantalla tiene su `VOLVER`, que regresa a `AJUSTES`.
- **`MAS MODOS`:** el **reto diario** y el **modo infinito**, cada uno en su tarjeta (con sus textos de bloqueo). Si el reto de hoy espera, el botón `MAS MODOS` muestra una marca `!` (sin pulsar con "reducir movimiento").
- **Modo celular:** botones de 44 px o más; `LOGROS` es más ancho que `AJUSTES` para que `ACHIEVEMENTS 0/23` no se encoja en inglés.
- **Vista previa:** `node tools/dump_scene.js . Menu m.json --view settings|modes|levels|ach` (más `--daily ...`); `tools/audit_all.sh` revisa las vistas nuevas en normal, `--mobile` y `--lang en`.

## Reto diario
Una ruta nueva **cada día, igual para todos los jugadores**, y **100% sin internet**: no hay servidor, cuenta ni red. Todo sale de la **fecha del dispositivo** (`AAAA-MM-DD`, hora local): la fecha es la semilla (`año*10000 + mes*100 + día`) y con ella se generan la ruta, los bloqueos, los eventos del día y hasta los "dados" de los asaltos y las noticias. Dos personas con la misma fecha juegan exactamente el mismo reto sin hablar con nadie. Se **desbloquea al completar el nivel 1** (el menú muestra `BLOQUEADO` hasta entonces).

- **Tarjeta en `MAS MODOS`** (ya no ocupa el menú principal; el botón `MAS MODOS` lleva una marca `!` mientras el reto de hoy está pendiente): `RETO #n - DÍA`, de qué estación a cuál va, dificultad, los últimos 7 días (verde = ganado, rojo = intentado, dorado = hoy pendiente), estrellas de hoy, `RACHA` de días seguidos (y la mejor) y `NUEVO RETO EN 3h 38m` hasta la medianoche del dispositivo. El botón dice `JUGAR RETO`, `MEJORAR ESTRELLAS` o `REPETIR RETO`; mientras está pendiente el borde pulsa (salvo con "reducir movimiento").
- **Dificultad por día de la semana:** lunes y martes `FACIL`, miércoles y jueves `MEDIO`, viernes y sábado `DIFICIL` y domingo `EXPERTO`. Usa el generador del modo infinito (rondas 2, 3, 4, 5, 6, 7 y 9) y, como en el infinito, **cada reto se comprueba con el jugador automático**: siempre se puede ganar. Las pruebas lo verifican con 122 días de 2026.
- **Racha de días:** sube al ganar el reto de un día después de haber ganado el de ayer; si pasa un día entero sin ganar, vuelve a empezar (la mejor racha se queda). Se puede jugar el reto de hoy aunque todavía no hayas ganado el de ayer: la racha sigue viva hasta que termina hoy.
- **Mejor marca del día:** puedes reintentar las veces que quieras; se guarda el mejor resultado (más estrellas y, a igualdad, más dinero) y la cantidad de intentos. Perder después nunca borra lo ganado. La pantalla de resultado dice `RETO COMPLETADO!  RACHA: n dias`, `MEJOR MARCA DEL DIA!` o `Ya tenias este reto`, y el botón `MEJORAR ESTRELLAS` (o `REINTENTAR` al perder) vuelve a jugar el mismo reto. El reto **no** cuenta como nivel completado ni toca los récords de los niveles.
- **Sin internet significa también:** si cambias la hora del dispositivo, el reto cambia con ella (no se puede impedir sin un servidor). Lo único que se protege es la racha: ganar un día **anterior** al último ganado nunca la sube.
- **Guardado:** `daily` en `UrbanMex_save_v1` (racha, mejor racha, victorias, partidas y los últimos **60 días**; todo se valida al cargar y `BORRAR PROGRESO` lo borra).
- **Archivos:** `src/daily.js` (puro: fecha → reto, racha, marcas), `Rules.createRun(data, -1, rnd, nivel)` con `nivel.daily`, y la tarjeta en `scene-menu.js`. `U.Daily.now` se puede reemplazar en las pruebas para fijar la fecha.
- **Vista previa:** `node tools/dump_scene.js . Menu m.json --daily pending|retry|done|perfect|locked --streak 5`, `... Nivel n.json --dlevel` y `... Resultado r.json --dresult win|lose --stars 2 --first 1 --streak 3`; `tools/audit_all.sh` ya los revisa.

## Rendimiento
**Se arrastra después de unos segundos (PC modesta).** El JS del juego es barato (~3 ms y ~340 llamadas por fotograma con el mapa quieto, memoria estable), así que lo que pesa es dibujar: las luces, la niebla, el polvo y los brillos de `fx.js`. Por eso `src/perf.js` mide el tiempo REAL entre fotogramas (sin el tope de 0.1 s de la lógica) en ventanas de 3 s, ignorando los primeros 2.5 s de cada escena y los saltos de más de 0.5 s (cambio de pestaña); si dos ventanas seguidas quedan por debajo de 40 FPS baja un escalón la calidad de los efectos (alta → baja → apagada) con `U.session.fxCap`. El tope vive solo en la sesión: no se guarda, no cambia lo elegido en ACCESIBILIDAD, y volver a elegir `ALTOS` lo quita. La calidad ahora se aplica en vivo (antes solo al empezar la escena). **F3** muestra un contador (`FPS · PEOR fotograma · JS por fotograma · calidad`): si los FPS son bajos pero `JS` es de pocos ms, el cuello de botella es la tarjeta gráfica y no el código.

Medido con `node --expose-gc tools/perf.js . --frames 300` (motor simulado que cuenta lo que el juego le pide a GDevelop en cada fotograma; con `--marks` comprueba que los objetos se estabilicen y no haya fugas). No mide el costo de dibujo (PIXI/WebGL): eso solo se ve en GDevelop.
- **Vías del mapa**: son cientos de trazos y GDevelop vuelve a triangular el Shape Painter completo cada vez que se borra y se redibuja. Ahora se dibujan una vez y solo se repiten si cambia su firma (estación bloqueada, tramo lento o línea resaltada). Los pulsos, el faro de la meta y la sombra del jugador van en otro Dibujante (`pulse`) con unos 30 trazos.
- **Setters repetidos**: textos, íconos, estaciones, jugador y sprites de efectos solo llaman a `setColor`, `setOpacity`, `setPosition`, `setScale`, `setZOrder`, `setCharacterSize` y `hide` si el valor cambió (`util.diff`, `core.js`). GDevelop vuelve a armar un texto con cada `setColor` aunque no cambie.
- Resultado en el nivel: de ~4400 a ~340 llamadas por fotograma y de ~1000 a ~230 trazos por fotograma. Las pruebas (`rendimiento: …` en `tests/smoke.test.js`) verifican que no se repitan setters, que las vías se redibujen cuando deben y que la caché no deje de seguir ningún cambio.

## Logros
Hay **23 logros** en cuatro grupos (`PROGRESO`, `ESTILO DE JUEGO`, `EVENTOS DEL DIA`, `MODO INFINITO`). El botón `LOGROS n/23` del menú abre una pantalla con todos: los conseguidos llevan una copa dorada; los pendientes, un candado, y los que tienen contador muestran el avance (`2/3`).

- **Cuándo se otorgan:** al terminar **cada partida** (ganada o perdida, nivel o ronda del modo infinito) se suman las estadísticas de toda la vida (partidas, victorias, tramos, asaltos, Monster, combis, noticias, victorias sin asalto), se revisan todos los logros y los nuevos se guardan. Un logro se concede una sola vez.
- **Aviso:** la pantalla de resultado muestra un cartel arriba a la derecha con `LOGRO DESBLOQUEADO!` (hasta 3 nombres y `+ n mas en LOGROS`). Con `REDUCIR MOVIMIENTO` el cartel no pulsa.
- **Los de progreso** (semanas, estrellas, racha) también se reconocen al abrir el menú, así que quien ya jugaba recibe los que ya cumplía (en silencio).
- **Agregar uno:** es una línea en el catálogo de `src/achievements.js`: `{ id, group, name, desc, check(ctx), progress?(ctx) }` (nombres en mayúsculas sin acentos). La prueba de coherencia revisa ids únicos, textos y que quepan en la tarjeta.
- **Guardado:** `ach` (ids conseguidos) y `stats` en `UrbanMex_save_v1`; al cargar solo se aceptan ids conocidos y números enteros válidos. `BORRAR PROGRESO` los borra.
- **Archivos:** `src/achievements.js`, contadores nuevos en `Rules.summary` (`monsters`, `combis`, `waited`, `stamina`, `events`), pantalla en `src/scene-menu.js`, cartel en `src/scene-resultado.js`, icono `trofeo` (`tools/make_art.py`).

## Celular: interfaz grande
El juego se dibuja en 1280x720; en un celular horizontal el lienzo se ve a ~0.5x, así que el texto de 8 px y los botones de ~36 px quedaban ilegibles y difíciles de tocar. El **modo celular** lo corrige sin cambiar las reglas:

- **Cuándo se activa:** `TAMANO DE LA INTERFAZ` en ACCESIBILIDAD (menú, pausa y celular del juego): `AUTO` (por defecto: se activa si el lienzo se ve a menos de 0.68 de su tamaño, y se desactiva sobre 0.74, medido cada medio segundo), `GRANDE` o `NORMAL`. Se guarda (`ui` en el guardado) y se puede cambiar en pleno juego.
- **Letras:** las de 5, 8 y 12 px pasan a 8, 12 y 16 (las de 16 o más ya se leen); los textos largos se reacomodan por ancho y los rótulos de los botones se reducen solo si no caben.
- **Botones:** mínimo 44 px de alto y ancho y ninguno encima de otro (HUD, zoom, chips de eventos, panel de estación, tienda, celular, pausa, ventanas, resultado, logros, tutorial). El celular del juego es más ancho (420 px) y el mapa se encuadra en lo que queda libre.
- **Táctil:** se leen todos los dedos. **Pellizcar** con dos dedos acerca/aleja el mapa y lo arrastra (el punto entre los dedos se queda ahí) sin seleccionar estaciones. Con el dedo no hay "pasar por encima": el resaltado de botones y estaciones solo cuenta mientras se toca; el área para acertar una estación es más grande y hace falta mover más (12 px) para que cuente como arrastre. El doble toque sigue viajando (si está activado) y el tutorial habla de toques, no de clics ni teclas.
- **Nombres de estación del mapa:** viven dentro del mundo, así que se encogen con el zoom del mapa y con la escala del lienzo (en un celular horizontal quedaban de 4 a 6 px reales). En modo celular `Mobile.mapLabel` los agranda hasta verse de ~10 px reales (13 px las claves: estación actual, meta, inicio y elegida), con tope de 28 y 34 px lógicos. Además `MapView._placeLabels` ya no deja que se encimen: primero se ponen las claves, luego las vecinas y al final el resto, y el que choca con otro ya puesto no se dibuja (se ve al acercar el mapa o al tocar la estación).
- **Celular en vertical:** el lienzo 16:9 se vería a ~0.3x. Con pantalla táctil y ventana en vertical sale **GIRA TU CELULAR** (tapa el juego y es lo único que recibe toques) con **PANTALLA COMPLETA** (si el navegador lo permite) y **JUGAR ASI** para quien tenga bloqueada la rotación; al volver a vertical después de girar, avisa otra vez. `orientation: landscape` del proyecto solo vale en las apps nativas, no en el navegador, por eso se avisa desde el juego. En una PC (sin pantalla táctil) no aparece.
- **Pantalla completa:** botón `PANTALLA COMPLETA` / `VENTANA` arriba a la derecha del menú principal (solo con pantalla táctil o modo celular y si el navegador lo permite; el iPhone no lo permite, ahí solo queda girar el celular). Usa `getRenderer().setFullScreen` de GDevelop, intenta bloquear la horizontal (`screen.orientation.lock`) y se llama justo después de un toque, como exigen los navegadores. En itch.io hay que dejar activado *Fullscreen button* en *Embed options* para que la página lo permita.
- **Herramientas:** `node tools/dump_scene.js . Nivel salida.json --mobile` hace el volcado en modo celular y `node tools/audit_layout.js salida.json` avisa de textos fuera de pantalla o del panel, textos encimados y botones chicos o encimados; `bash tools/audit_all.sh --mobile` revisa todas las pantallas y estados (0 avisos).
- **Archivos:** `src/mobile.js` (detección, vertical, pantalla completa y tamaño de los nombres del mapa), `src/ui.js` (letras, botones, dedos), `src/map.js` (pellizco, área de toque) y los diseños para celular en `scene-*.js`, `phone.js` y `a11y.js`.

## Idiomas (español e inglés)
El juego está en **español** y tiene el **inglés** como segundo idioma. El botón `ENGLISH` / `ESPANOL` de `AJUSTES` cambia al instante y se guarda (`lang` en `UrbanMex_save_v1`; `BORRAR PROGRESO` no lo cambia). Los nombres de estaciones, los créditos y `peje-coins` no se traducen.

- **Cómo funciona:** el texto sigue escrito en español en el código y los datos; la traducción se hace en **un solo punto**, al dibujarlo (`ui.text`, `ui.button`, `ui.lines`) y antes de partir un párrafo en líneas (`util.wrap`), con un diccionario `español → inglés` en `src/lang-en*.js`. Así no hay que tocar cada pantalla ni los datos.
- **Entradas con huecos:** `'NIVEL {0} - {1}': 'LEVEL {0} - {1}'`. Los huecos se traducen solos (`LUNES` → `MONDAY`) y los nombres de estaciones se quedan. Las horas, los números y los símbolos no hacen falta en el diccionario.
- **Lo que falta se nota:** un texto sin traducción se queda en español y se anota en `I18n.misses()`. Las pruebas recorren todas las pantallas (menú, tutorial, los 10 niveles y el modo infinito, celular, pausa, resultados; con ratón, con dedo y en modo celular) y fallan si queda alguno; otra prueba revisa todo lo que fabrican las reglas, las noticias, los eventos y los logros en partidas de bot.
- **Para agregar o corregir un texto:** escribe la entrada en el archivo que corresponda: `lang-en.js` (menús, sonido, accesibilidad, logros, créditos), `lang-en-data.js` (noticias, niveles), `lang-en-play.js` (reglas, eventos, modo infinito), `lang-en-ui.js` (tutorial, resultado, nivel, celular). `node tools/i18n_scan.js` lista los textos en español del código que aún no tienen traducción (incluye pedazos de frases que se arman con números: esos se revisan con las pruebas).
- **Otro idioma:** `U.I18n.add('fr', {...})` con su diccionario y un valor más en `LANGS` (el botón alterna entre los dos primeros; habría que cambiarlo por un selector).
- **Diseño:** el inglés se revisa con `bash tools/audit_all.sh --lang en` (y `--mobile --lang en`): textos encimados o fuera de su panel, y lo que falta traducir en `misses.txt`.
