# NO MIRES ATRÁS

**Juego de terror psicológico 3D en primera persona**, hecho con HTML5, JavaScript y three.js, jugable directamente en el navegador (Chrome, Edge o Firefox) sin instalación y sin servidor: es un sitio estático listo para GitHub Pages.

> Residencia Vallehondo, 12 de marzo de 1989. Despiertas en un pasillo que no recuerdas. Huele a lejía y a algo quemado. Solo una orden que no sabes de quién es: **no mires atrás**.

**Jugar:** https://jesusmartinezjimenez232-dotcom.github.io/no-mires-atras/

---

## Cómo se juega

| Acción | Teclas |
| --- | --- |
| Moverse | `W` `A` `S` `D` o flechas |
| Mirar | Ratón (captura de puntero; haz clic en la vista para capturarlo) |
| Correr | `Shift` (hacia delante) |
| Linterna | `F` |
| Cambiar pilas | `R` |
| Interactuar / leer / abrir puertas | `E` o clic izquierdo |
| Inventario | `I` (o `Tab`) |
| Pausa | `Esc` |
| Cerrar documento | `E` o `Esc` |

Cuando miras algo con lo que se pueda interactuar aparece un aviso discreto: **[E] Abrir puerta**, **[E] Leer «…»**, **[E] Coger «…»**…

El **ratón** solo mueve la cámara cuando el puntero está capturado. Si el navegador no permite la captura (algún navegador muy restrictivo o un iframe incrustado), se muestra «Haz clic para continuar» y el teclado sigue funcionando igualmente.

---

## Sistemas del juego

- **Exploración en 3D real (three.js 0.160.0)** — seis zonas construidas a partir de rejillas de celdas de 2 m: pasillos estrechos, habitaciones abandonadas, sótano, ala prohibida, sala de espejos y patio. Texturas **procedurales** (Canvas 2D): yeso manchado, azulejo clínico, damero sucio, madera vieja, óxido, tela, espejo, amanecer… Paleta fría gris‑azulada/verde oscuro con luces cálidas, niebla exponencial, linterna `SpotLight` con sombras, luces que parpadean y postprocesado sutil propio (viñeta, grano de película, aberración cromática leve, pulso rojo con el miedo).
- **Seis zonas con objetivo y motivo narrativo**:
  1. **Pasillo principal** — despertar, tutorial, primeros documentos y la llave del ala este (habitación 3) con la que se abren el almacén y la puerta del ala este.
  2. **Ala de habitaciones** — notas, pistas y la farmacia con **teclado de código** (0312: mes 03, día 12); dentro, la llave del sótano. Susto de la habitación 43 y primera aparición.
  3. **Sótano** — oscuridad, **tres fusibles** repartidos y caja de fusibles en la sala de calderas; al restaurar la corriente se abre el Archivo y empieza la persecución.
  4. **Ala prohibida** — aula, enfermería y despacho **que cambian cuando dejas de mirarlos** (al salir y volver), tres documentos nuevos con las cifras del **candado de ruedas** (471) y persecución final hasta la Sala de espejos. Aquí aparece el **osito de Iván** (final alternativo).
  5. **La verdad** — secuencia guiada en la sala de espejos: puerta que se cierra sola, aparición, susurro, silencio absoluto y la revelación; elección final.
  6. **Desenlace** — cinemática en el patio al amanecer con **dos finales** («Mirar atrás» y «El osito»).
- **Puertas animadas con colisión**: normales, con llave (ala este, almacén, sótano, ala prohibida), con código de 4 cifras (farmacia), candado de ruedas (sala de espejos) y eléctrica (Archivo).
- **Documentos legibles**: 18 textos originales en español (expedientes, cartas, diario, cuaderno del vigilante, informe de incendio, confesión…). Se guardan en el inventario y se pueden releer.
- **Objetos e inventario**: pilas, fusibles, tres llaves y el osito; objetos con contador, descripción y acción «Usar» para las pilas.
- **Linterna con batería agotable**: se gasta lentamente, parpadea con poca carga, se apaga al llegar a 0, se recarga con pilas (`R` o botón «Usar») y se cambia sola si llevas pilas y está casi vacía.
- **Enemigo «El de Detrás»** — humanoide alto (≈2,6 m) y oscuro con **IA de cinco estados**: `OCULTO`, `OBSERVANDO` (aparición a distancia que se desvanece al acercarse o al mirarla fijamente), `ACECHANDO`, `PERSIGUIENDO` (BFS sobre la rejilla, abre puertas al pasar, pasos audibles) y `DESAPARECIENDO`. **Se queda quieto mientras lo miras de frente**: si dejas de mirarlo, avanza; si te alcanza (menos de 1 m), game over con reintento desde el punto de control. Comportamiento por zona: aparición en la zona 2, acecho/persecución en 3 y 4, aparición en 5, figura inmóvil en el desenlace.
- **Terror psicológico**: susurros, pasos detrás de ti, tres golpes, puertas que se cierran solas, luces que parpadean o se apagan, apariciones breves, habitaciones que cambian, silencio absoluto… Eventos pseudoaleatorios **controlados** (probabilidad baja, tiempo mínimo entre ellos y nunca durante una persecución).
- **Audio 100 % Web Audio API**: capas continuas por zona (drone, viento, siseo, acorde de tensión, pad) y unos 30 efectos sintetizados (pasos, puertas, golpes, susurros, campana, cristal, «sting»…). Se inicia con la primera interacción. Volúmenes de música y efectos en Opciones.
- **Menú principal** con «NO MIRES ATRÁS», fondo 3D animado en el pasillo, NUEVA PARTIDA, CONTINUAR, OPCIONES, CRÉDITOS y contador de finales. **Opciones**: volumen general, música, efectos, sensibilidad, calidad gráfica (baja/media/alta), pantalla completa y dificultad (fácil/normal/difícil).
- **HUD discreto**: objetivo, batería, aviso de interacción, subtítulos, avisos y título de zona.
- **Guardado en `localStorage`** (progreso, zona, punto de control, objetos, documentos, opciones y finales). CONTINUAR retoma la última zona. Sin cuentas ni servidor.
- **Optimización**: muros con `InstancedMesh`, texturas de 256 px, una sola luz con sombras (la linterna), pocas luces puntuales sin sombra, geometría muy ligera (cajas, cilindros, esferas), postprocesado en un solo pase y calidad gráfica ajustable. Diseño responsive.

---

## Estructura del repositorio

```
index.html              Página única (importmap de three.js desde jsDelivr, HUD y overlays)
css/style.css           Estilos (paleta fría, paneles, lector de documentos, HUD, responsive)
js/main.js              Arranque, máquina de estados, entrada, guardado, cambio de zona, finales
js/engine.js            Renderizador, escena, cámara, niebla, calidad gráfica
js/postfx.js            Postprocesado propio (viñeta, grano, aberración, miedo)
js/player.js            Primera persona, colisión, balanceo, linterna y batería
js/interactions.js      Detección de interactivos (cono + distancia + línea de visión)
js/inventory.js         Inventario de objetos y documentos
js/world.js             Construcción de zonas: muros instanciados, puertas, luces, muebles
js/maps.js              Datos de las 6 zonas (rejillas, puertas, luces, muebles, notas, objetos…)
js/props.js             Muebles procedurales y colisionadores
js/textures.js          Texturas procedurales en Canvas 2D
js/enemy.js             «El de Detrás»: modelo, IA de estados, BFS, visión
js/puzzles.js           Teclado de código y candado de ruedas
js/story.js             Guion, sustos, persecuciones, secuencia final y cinemáticas
js/docs.js              18 documentos (texto original)
js/constants.js         Medidas, objetos, dificultad, calidad, claves de guardado
js/audio.js             Motor de audio 100 % Web Audio
js/save.js              localStorage
js/ui.js                Interfaz DOM completa
.github/workflows/pages.yml   Despliegue automático en GitHub Pages (GitHub Actions)
assets/images/favicon.svg     Icono (espejo con silueta)
assets/models · textures · audio   Carpetas vacías (todo se genera en tiempo de ejecución)
```

Todo el juego usa **rutas relativas** (`js/…`, `css/…`, `assets/…`), por lo que funciona igual en la raíz de un dominio, en `usuario.github.io/no-mires-atras/` o en cualquier subcarpeta.

---

## Publicación (GitHub Pages)

- Repositorio público `no-mires-atras`, rama `main`.
- Pages se publica con **GitHub Actions** (`.github/workflows/pages.yml`): en cada push a `main` se empaqueta la raíz del repositorio y se despliega con `actions/deploy-pages`.
- No hay paso de compilación: no hace falta Node, npm ni Jekyll.
- URL pública: https://jesusmartinezjimenez232-dotcom.github.io/no-mires-atras/

---

## Consejos para sobrevivir

- La linterna **no lo detiene**, pero su luz te deja ver el suelo. No la malgastes: la batería no es infinita y hay pilas escondidas en casi todas las habitaciones.
- Cuando lo veas **quieto y mirándote**, no apartes la vista hasta que se haya ido… o hasta que hayas llegado a donde querías.
- En el **ala prohibida**, si una habitación te parece distinta al volver, no es un fallo: es el juego. Sal, vuelve a entrar y lee lo que aparezca. Ahí están las cifras del candado y el osito.
- El **osito** abre el final alternativo. Si no lo coges, solo podrás llegar al final principal. Tras un final, CONTINUAR te deja frente al espejo para probar la otra elección (si llevas el osito).
- Puedes **releer** todos los documentos desde el inventario (`I`). Las pistas de los códigos están en ellos.

---

## Créditos y licencias

- Diseño, guion, programación, texturas, música y sonido: originales y procedurales, incluidos en este repositorio.
- Motor: [three.js](https://threejs.org) 0.160.0 (MIT), cargado desde jsDelivr (`cdn.jsdelivr.net`).
- Tipografías: Cormorant Garamond y Special Elite (Google Fonts, SIL Open Font License).
- No se usa ninguna imagen, sonido, modelo 3D ni fuente privada. El juego funciona sin conexión salvo por three.js y las fuentes, que se piden a CDN públicos.

Contiene oscuridad, destellos y temas sensibles (duelo, culpa y un incendio). Tómatelo con calma.

---

## Estado y transparencia

- **Qué está comprobado:** el repositorio contiene todos los módulos; la URL pública responde sirviendo `index.html`, `css/style.css` y `js/main.js` (despliegue de GitHub Pages en estado *built*).
- **Qué no pudo comprobarse en esta entrega:** la **prueba automatizada en navegador headless (Playwright) sobre esta versión del código**. El entorno de ejecución donde se estaba preparando (Node + Playwright + Chromium) dejó de estar disponible a mitad de la sesión y no pudo recuperarse; el juego se terminó de escribir y publicar directamente desde ese punto. Por tanto, el arranque en un navegador real, el recorrido completo de las seis zonas, las persecuciones, los dos finales y el rendimiento a 60 fps **no han podido ejecutarse ni medirse aquí**: son el primer punto a revisar al abrir el juego.
- **Cómo ayudar a diagnosticarlo:** abre la consola del navegador (F12). Si algo falla al arrancar, la pantalla de carga muestra el mensaje de error; durante el juego, los fallos del bucle se registran como `tick …` con `console.error`, y `window.__game` expone el estado interno (zona, modo, banderas, jugador, entidad) para inspeccionarlo.
- Los documentos y pistas se revisaron a mano para que los códigos (0312 y 471) y el final alternativo (osito) sean alcanzables dentro de cada zona.

---

*Hecho para GitHub Pages. Sin instalación, sin cuentas, sin servidor.*
