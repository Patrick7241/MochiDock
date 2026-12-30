# MochiDock

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja-JP.md) · [한국어](README.ko-KR.md) · [Français](README.fr-FR.md) · [Deutsch](README.de-DE.md) · **Español** · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru-RU.md)

<img align="right" src="docs/assets/star/draw.png" alt="Patrick Star pintando un dibujo" width="150">

Un pequeño compañero que vive en la esquina de tu Mac. Lee, dibuja y se queda soñando despierto sin moverse de su sitio, y de vez en cuando suelta algo que te hace parar un momento. Cuando te apetezca charlar, haz doble clic sobre él.

Lleva dos personajes integrados: **Patrick Star (派大星)** y **Malt (麦芽)**, un gato atigrado naranja. Patrick es con quien te cruzas en el primer arranque. Cada uno guarda sus propios recuerdos, su diario y sus cuadros, y no comparten nada entre ellos. También puedes traer un personaje tuyo.

**macOS 14+ · Funciona sin ninguna red · Todo se queda en tu Mac**

*La interfaz de la propia aplicación está disponible en los 10 idiomas de esta documentación, sigue el idioma de tu Mac y se puede cambiar en los ajustes.*

## Deja que tu agente lo instale

Envía este skill a tu agente de código, o pídele que lea [skills/mochidock-agent-setup/SKILL.md](skills/mochidock-agent-setup/SKILL.md) en el repositorio, y encárgale la instalación de MochiDock. El agente te pregunta primero qué agentes quieres conectar, y luego descarga, compila y abre la aplicación, configura solo los agentes que elijas y comprueba que todo funcione.

## Todo lo que aparece en el escritorio

Después de lanzarla hay exactamente dos cosas en pantalla: el personaje en la esquina y una pequeña huella de patita en la barra de menús. Sin ventanas fijas, sin cuadro de chat, sin nada encima de tu espacio de trabajo. Los paneles aparecen cuando los pides y desaparecen cuando haces clic fuera o pulsas Esc.

| Menú de interacción | Cómo se siente el personaje | Juegos |
| :---: | :---: | :---: |
| <img src="docs/screenshots/es-ES/menu.png" alt="Menú de interacción: chat, meriendas, juegos, tareas de agentes, estado, recuerdos, diario, cambiar de personaje, ajustes" width="310"> | <img src="docs/screenshots/es-ES/status.png" alt="Ánimo, energía, saciedad, curiosidad, cercanía y aburrimiento, más dormir, bailar, leer y dibujar" width="310"> | <img src="docs/screenshots/es-ES/games.png" alt="Piedra papel o tijera, pesca en la bahía, gomoku, atrapar monedas, obstáculos de escritorio, escondite, persecución del ratón, tienda de meriendas" width="310"> |

Estas capturas vienen de una compilación de pruebas aislada. En un escritorio normal solo ves al personaje.

## Cómo hablar con él

| Lo que quieres hacer | Cómo |
| --- | --- |
| Saludarle, despertarle o encontrarle en el escondite | Un clic |
| Intercambiar unas palabras | Doble clic, escribe y pulsa Enter. Shift + Enter añade un salto de línea, las respuestas largas hacen scroll |
| Moverle a otro sitio | Arrástrale y suéltalo: cae con un pequeño rebote y luego mira hacia el centro de la pantalla |
| Abrir el menú | Clic derecho, o mantén Control y haz clic. La fila de abajo lo oculta o lo cierra |
| Recuperarle después de ocultarle | La huella de patita de la barra de menús |

Las respuestas aparecen sobre su cabeza. Mientras habla no mueve la boca; solo cambian la pose y la expresión.

## Encuentra qué hacer por su cuenta

Nunca corretea por tu escritorio mientras trabajas. Solo se mueve o se esconde cuando empiezas tú un juego como la persecución del ratón o el escondite.

| Modo | Actividades en reposo | Hablar por su cuenta |
| --- | --- | --- |
| Silencioso (por defecto) | Empieza unos 1–2 minutos después de que dejes el Mac inactivo por primera vez, y luego más o menos cada 6–12 minutos | Con al menos 30 minutos de separación |
| Compañía | Más o menos cada 3–7 minutos | Con al menos 15 minutos de separación |
| Trabajo | Pausa la actividad autónoma | Solo te recuerda que descanses |

Esas frases espontáneas se generan en local, sin pedir nada a ningún modelo, y nunca se convierten en una conversación larga. Si se pone charlatán, desactiva «Decir algo de vez en cuando (偶尔主动说一句)» en los ajustes.

## De verdad recuerda lo que le dices

Di «Recuerda: me gustan los lattes» en el chat y escribirá esa frase en su memoria. Lo que dibuja y dice después se moldea con esas notas. También puedes añadir o borrar las tuyas en la página Recuerdos.

## Pinta cuadros que son de verdad suyos

Di «Recuerda: me gustan los jardines», luego clic derecho → «Estado (状态)» → «Dibujar (画画)», y abre la «Carpeta de vida (生活文件夹)»: el cuadro recién hecho está en `Artwork`. El primer cuadro del día también te deja una carta en `Gifts`.

| Recuerda «jardines, hamburguesas», de muy buen humor | Recuerda «lluvia, ensoñación», decaído |
| :---: | :---: |
| <img src="docs/artwork/es-ES/garden.png" alt="Cuadro de Patrick «Jardín que baila»: colinas cálidas con flores y una hamburguesa" width="360"> | <img src="docs/artwork/es-ES/rainy.png" alt="Cuadro de Patrick «La lluvia extraña los sueños»: nubes de lluvia azul oscuro y líneas en espiral" width="360"> |

El mismo recuerdo con un humor distinto da otro tema, otra paleta y otro trazo: el ánimo pone los colores cálidos o fríos, la energía cambia lo tembloroso del trazo y lo cargado del dibujo, y un recuerdo que no sabe ubicar se le convierte en espirales abstractas. Su diario anota el título, cómo lo hizo y cómo se sentía en ese momento.

Por defecto todo se pinta en tu máquina: no hay red y no es un modelo de texto a imagen. Si prefieres que tu modelo de chat diseñe los trazos, activa «Deja que el modelo de chat dibuje» para el personaje actual en Ajustes. Entonces envía solo la ficha del personaje, su estado, los tres recuerdos explícitos más recientes y los temas de actividad de los últimos tiempos —nunca conversaciones, capturas de pantalla ni texto del diario—. El modelo devuelve un título y trazos geométricos, que se validan en local y se rasterizan a un PNG. Si el modelo no está disponible o responde con un formato inválido, vuelve a pintar por su cuenta. Esto puede costarte dinero, así que actívalo a conciencia.

## Trabaja con tus agentes de código (opcional)

MochiDock te avisa cuando Claude Code, Codex, Qoder o Hermes termina una tarea o espera tu confirmación, y puedes responderle desde el personaje. Abre el menú → Ajustes → Notificaciones de agentes y pulsa Conectar, o ejecuta `mochi-notify setup` desde `bin/`. El agente conserva su propia ventana e interfaz.

| Agente | Lo que avisa el personaje | Responder desde el personaje |
| --- | --- | --- |
| Claude Code | Turnos terminados y peticiones de permiso | Sí — continúa la misma sesión |
| Codex | Turnos terminados mediante `notify` | No — sigue en la terminal |
| Qoder | Turnos terminados y peticiones de permiso mediante hooks de escritorio | No — sigue en Qoder |
| Hermes | Cada turno completado mediante un hook del plugin | Sí — continúa esa sesión |

Si varios agentes terminan a la vez, las noticias se agrupan, se dicen una tras otra con calma y se cuentan en la huella de la barra de menús hasta que las leas en Tareas de agentes. Las respuestas usan la CLI de cada agente sin abrir su interfaz; las tareas que piden permisos interactivos se terminan mejor en la terminal.

- Todo queda en local: los avisos llegan a `~/Library/Application Support/MochiDock/Inbox/` (0700), se leen una vez y se borran, y nunca salen de tu Mac.
- Conectar añade el hook de MochiDock a la configuración del agente (`~/.claude/settings.json`, `~/.codex/config.toml`, `~/.qoder/settings.json`, `~/.hermes/plugins`). Los archivos de Claude Code, Codex y Qoder se respaldan una vez como `*.bak-mochidock`; Desconectar solo quita las entradas de MochiDock.
- Codex necesita una versión que lea `notify`; solo avisa de turnos terminados y aún no acepta respuestas desde el personaje.
- Qoder usa los hooks de Qoder Desktop y solo avisa; aún no acepta respuestas desde el personaje.

## Dónde vive

Cada personaje tiene su propia carpeta dentro de `~/MochiDock/`, con el nombre en inglés. «Carpeta de vida» en el menú abre directamente la del personaje actual.

| Carpeta | Qué hay dentro |
| --- | --- |
| `Profile` | Ficha del personaje, estado, coleccionables, registro de retratos y resultados de juegos |
| `Memories` | Las cosas que le pediste explícitamente que recordara |
| `Diary` | Su día, en orden de tiempo |
| `Chats` | El texto de las conversaciones recientes |
| `Artwork` | Cuadros, automáticos o cuando se los pides |
| `Gifts` | La carta de bienvenida, más una carta con el primer cuadro de cada día |

Estos archivos son sus notas para ti: léelos, cópialos, guárdalos. Vaciar los datos de un personaje borra también esos registros, pero los cuadros y los regalos se quedan. Quitar un personaje importado nunca elimina su carpeta de vida.

## Dale más cosas que decir (opcional)

Sin ningún modelo configurado, las respuestas locales, las meriendas, los juegos y los dibujos siguen funcionando igual. Para conectar un modelo tuyo: clic derecho → Ajustes → «Configurar modelo (配置模型)», elige un protocolo, rellena la URL base y el nombre del modelo, guarda y usa «Probar conexión (测试连接)»: envía exactamente un mensaje de prueba.

Admite OpenAI Chat Completions y servicios compatibles, OpenAI Responses, Anthropic Messages, Google Gemini y Ollama. Solo escribes la URL base; la ruta de la petición se añade sola, así que `https://api.openai.com/v1` pasa a `/chat/completions`. Los servicios remotos exigen HTTPS; `localhost` y `127.0.0.1` pueden usar HTTP sin clave.

Las claves se quedan en este Mac, guardadas por separado según protocolo y host. Dejar el campo vacío reutiliza la clave de la misma conexión. **La aplicación nunca lee ni escribe el llavero de macOS, así que no hay peticiones de autorización.** Si vienes de una versión anterior, escribe tu clave una vez en Ajustes → «Configurar modelo»; las entradas antiguas del llavero no se leen, no se migran ni se borran: quítalas tú mismo en Keychain Access si quieres.

## Privacidad

- **Los registros se quedan en local.** Las conversaciones, los recuerdos y el estado viven solo en tu Mac. No se sube, no se rastrea ni se sincroniza nada.
- **No espía tu pantalla.** La herramienta de capturas del sistema se ejecuta solo cuando eliges «Captura (选区)» en el cuadro de texto; ves una vista previa de la imagen antes de que se envíe, y cerrar el cuadro de texto la descarta. Las imágenes nunca se escriben en el historial del chat. «Retrato (留影)» solo anota la pose del personaje y la hora: no captura tu escritorio.
- **Qué va al modelo.** La ficha y el estado del personaje, la hora, hasta los últimos 5 turnos de conversación, 12 recuerdos explícitos y cualquier imagen que adjuntes tú. El modelo no puede ejecutar nada en tu máquina. Puedes vaciar la conversación y borrar los recuerdos por separado antes de cambiar de proveedor.
- **Apagado por defecto.** Detectar la aplicación en primer plano, la batería y el tiempo están apagados salvo que tú los actives. Con el tiempo activado, la latitud y la longitud que escribiste se envían a Open-Meteo una vez cada hora. El dictado usa el reconocedor del sistema para el idioma actual de la interfaz y necesita tu permiso.

## Cambia de personaje, o trae el tuyo

«Cambiar de personaje (换角色)» te deja moverte entre los integrados, exportar un pack de ejemplo o importar uno tuyo. Exporta el ejemplo («Exportar ejemplo (导出示例)») para obtener una carpeta que puedes copiar: con un `idle.png` transparente y un `pet.json` ya tienes bastante para empezar.

```json
{
  "version": 1,
  "name": "麦芽",
  "personality": "系蓝蝴蝶结的橘猫，外冷内热，喜欢晒太阳、读书，善于用一句俏皮话安慰人。",
  "fps": 8
}
```

Sustituye el dibujo y la línea de personalidad, elige «Importar (导入)», previsualiza y confirma. Usa solo arte sobre el que tengas derechos. Patrick Star viene de una serie de animación de terceros; los archivos de este repositorio son solo una demostración, así que pon tu propio personaje antes de publicar o vender.

## Preguntas

**¿Por qué Patrick es el primer personaje?** Es el primero de la lista de integrados. Cuando cambias a Malt, la aplicación recuerda tu elección.

**¿Los dos personajes comparten recuerdos?** No. Cada uno tiene sus recuerdos, su diario, sus cuadros y sus ajustes, incluido si se deja dibujar al modelo.

**¿Pierdo algo al cerrar?** No. Todo se guarda en local. Haz copia de seguridad de `~/Library/Application Support/MochiDock/` y de `~/MochiDock/` antes de reinstalar macOS.

**¿Molesta?** Se queda en la esquina y no se queda con el foco del teclado salvo que abras tú un panel. Sigue el Space actual, y «Ocultar (隐藏)» lo hace desaparecer del todo hasta que hagas clic en la huella de patita.

<details>
<summary>Ejecutarlo en tu Mac</summary>

Instala las herramientas de línea de órdenes de Xcode, Swift 5.9 o más reciente, y desde la raíz del proyecto:

```sh
bash build.sh
open .build/MochiDock.app
```

A partir de entonces basta el segundo comando; cierra la versión en marcha antes de recompilar. El script compila para tu propia arquitectura y firma de forma ad hoc: no hay firma Developer ID ni notarización. Si mueves la aplicación o la vuelves a firmar, es posible que macOS vuelva a pedir autorización para arrancar al iniciar sesión.

</details>

<details>
<summary>Formato y límites de los packs de personaje</summary>

- Nombre de 1–24 caracteres, personalidad de hasta 500 caracteres. `fps` va de 1–20, por defecto 8. El archivo de configuración debe quedarse por debajo de 16 KiB.
- Acciones opcionales: `walk`, `talk`, `sleep`, `eat`, `drag`, `dance`, `read`, `draw`, `play`. Hasta 8 fotogramas de cada, con nombres `walk.png`, `walk-2.png` … `walk-8.png` sin huecos. Las acciones que faltan caen sobre la imagen de reposo; al hablar se usa siempre el primer fotograma de reposo.
- Por defecto el arte mira hacia la derecha. Marca las poses que miran a la izquierda con `"leftFacing": ["idle", "draw"]`.
- PNG estáticos, de 16–1024 px por lado, 2 MiB cada uno, 16 MiB y 20 megapíxeles en total. Mantener un único tamaño de lienzo es lo más cómodo.
- Se rechazan los enlaces simbólicos. Solo se copian los campos de configuración y las imágenes reconocidos, y nunca se ejecutan scripts de un pack. Quitar un personaje mueve la copia importada a la Papelera; tus archivos originales quedan intactos.

</details>

<details>
<summary>Dónde se guardan las claves y los datos</summary>

- Las claves del modelo se cifran con AES-GCM de CryptoKit. El texto cifrado vive en `~/Library/Application Support/MochiDock/ModelKeys/`, y la clave local generada al azar está aparte, en `~/Library/Application Support/MochiDock Keys/`. Los directorios son 0700 y los archivos 0600.
- La base de datos, los ajustes de conexión y los packs de personaje locales están en `~/Library/Application Support/MochiDock/`. La base de datos no lleva cifrado adicional y las carpetas de vida contienen texto plano legible. No compartas estos directorios: un proceso que corra como tu usuario y pueda leer los dos sitios todavía puede descifrar las claves.

</details>
