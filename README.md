# Rosca Virtual

Comparte la tradición de la Rosca de Reyes con tu familia y amigos sin salir de casa:
el anfitrión arma la rosca, comparte su pantalla por videollamada y cada invitado
elige qué pieza partir. Vive en [roscavirtual.com](https://roscavirtual.com/).

Dos formas de jugar:

- **Sala con invitados:** el anfitrión crea la rosca y comparte un link o QR
  (`roscavirtual.com/r/ABCD`). Cada invitado entra desde su propio celular o
  computadora y escribe su nombre. En la sala de espera el anfitrión elige el
  orden (o lo revuelve) y arranca; se parte por turnos dando vueltas hasta que
  la rosca se acaba, o todos a la vez si así lo prefiere. El servidor valida
  cada corte, así que nadie puede partir fuera de turno ni ver dónde están los
  bebés. El anfitrión puede saltar un turno o terminar la rosca; al final se
  revelan los bebés que nadie encontró. Se puede crear y jugar desde un
  celular.
- **En tu pantalla:** el anfitrión parte todas las piezas mientras comparte
  pantalla por videollamada. Funciona sin conexión al servidor y necesita una
  computadora.

Frontend: Vue 3 + Vite + Tailwind 4. Backend: un Cloudflare Worker con un
Durable Object por sala (WebSockets), sin base de datos externa. Las salas se
borran solas 24 horas después de crearse. El modo local guarda la partida en
`localStorage`, así que recargar la página no la pierde.

## Desarrollo

Requiere Node 22 o superior (ver `.node-version`).

```bash
npm install
npm run dev:worker # Worker + salas en http://localhost:8790 (terminal 1)
npm run dev        # Vite en http://localhost:5180, con proxy de /api y /ws (terminal 2)
npm run build      # genera dist/
npm run preview    # build + sirve todo con wrangler en :8790, como en producción
```

Para probar el modo con invitados en local abre la sala en dos pestañas; en la
segunda borra `rosca:player` de localStorage para entrar como otra persona.

## Estructura

```
index.html                 Entrada de Vite (meta tags, GA)
public/assets/img/         Arte de las roscas, bebés y créditos (se sirve tal cual)
wrangler.jsonc             Config de Cloudflare: Worker + Durable Object + assets de dist/
worker/index.js            Worker: /api/rooms (crear/consultar), /ws/:code, resto a assets
worker/room.js             Durable Object RoscaRoom: estado secreto de la sala y WebSockets
public/_headers            Cache y headers de seguridad
src/
  router.js                Rutas: / (instrucciones), /settings, /rosca, /r/:code
  api/room.js              Cliente HTTP + WebSocket de las salas (reconexión automática)
  stores/game.js           Estado del modo local (Pinia, persistido en localStorage)
  data/sizes.js            Tamaños de rosca: grilla, arte de cada pieza
  data/credits.js          Créditos y redes sociales
  views/                   Pantallas: Instructions, Settings, Rosca (local), Room (sala)
  components/RoscaBoard.vue  Tablero (un componente para los 4 tamaños; cuadrícula en móvil)
  styles/app.css           Tailwind + estilos del tablero
```

Para agregar un tamaño de rosca basta con añadir una entrada en `src/data/sizes.js`,
su arte en `public/assets/img/<carpeta>/` y un bloque `.rosca-mesa.<key>` en
`src/styles/app.css` con las medidas de la mesa.

## Deploy en Cloudflare (Workers con assets estáticos)

`wrangler.jsonc` define el proyecto: el Worker de `worker/` atiende `/api/*` y
`/ws/*`, y todo lo demás se sirve desde `dist/` con fallback de SPA. El Durable
Object `RoscaRoom` usa almacenamiento SQLite, disponible en el plan Free.

Opción recomendada: conectar el repo de GitHub desde el dashboard de Cloudflare
(Workers & Pages → Create → Import a repository) con esta configuración:

| Campo           | Valor                 |
| --------------- | --------------------- |
| Build command   | `npm run build`       |
| Deploy command  | `npx wrangler deploy` |
| Path            | `/`                   |

No hay campo de "output directory": lo lee de `assets.directory` en
`wrangler.jsonc`. Cada push a `main` publica automáticamente. El `_headers` de
`public/` se copia a `dist/` y Cloudflare lo aplica.

Alternativa manual desde tu máquina (pide login de Cloudflare la primera vez):

```bash
npm run deploy
```

Después, en el proyecto agrega el dominio `roscavirtual.com` en *Settings →
Domains & Routes* y apunta el DNS (en GoDaddy, o migrando los nameservers a
Cloudflare) al destino que Cloudflare indique.

## Panel de uso (`/admin`)

`roscavirtual.com/admin` muestra conteos por día: salas creadas, jugadores,
piezas partidas, roscas terminadas y partidas en modo "mi pantalla". Solo
números; no se guardan nombres, códigos ni IPs.

Se protege con el secreto `ADMIN_TOKEN` del Worker. Para definirlo o
cambiarlo: Cloudflare → Workers & Pages → rosca-virtual → Settings →
Variables and Secrets → Add → tipo *Secret*, nombre `ADMIN_TOKEN`. O desde
la terminal, con `wrangler login` hecho:

```bash
npx wrangler secret put ADMIN_TOKEN
```

En local se lee de `.dev.vars` (ignorado por git), por ejemplo
`ADMIN_TOKEN=prueba-local`. Sin el secreto, `/api/stats` responde 503.

## Créditos

Diseño: [@Alejandrama_](https://x.com/Alejandrama_), [@bazh_](https://x.com/bazh_),
[@nailarogu](https://x.com/nailarogu). Redes: [@RegresoSrBazan](https://x.com/RegresoSrBazan).
Desarrollo: [@juancr_](https://x.com/juancr_), [@rogeliobazh](https://x.com/rogeliobazh).
