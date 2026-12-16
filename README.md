# Rosca Virtual

Comparte la tradición de la Rosca de Reyes con tu familia y amigos sin salir de casa:
el anfitrión arma la rosca, comparte su pantalla por videollamada y cada invitado
elige qué pieza partir. Vive en [roscavirtual.com](https://roscavirtual.com/).

Es un sitio 100 % estático: Vue 3 + Vite + Tailwind 4, sin backend. Todo el estado
del juego se guarda en `localStorage`, así que recargar la página no pierde la partida.

## Desarrollo

Requiere Node 22 o superior (ver `.node-version`).

```bash
npm install
npm run dev        # http://localhost:5180
npm run build      # genera dist/
npm run preview    # build + sirve dist/ con wrangler, como en producción
```

## Estructura

```
index.html                 Entrada de Vite (meta tags, GA)
public/assets/img/         Arte de las roscas, bebés y créditos (se sirve tal cual)
wrangler.jsonc             Config de Cloudflare: sirve dist/ con fallback de SPA
public/_headers            Cache y headers de seguridad
src/
  router.js                Rutas: / (instrucciones), /settings, /rosca
  stores/game.js           Estado del juego (Pinia, persistido en localStorage)
  data/sizes.js            Tamaños de rosca: grilla, arte de cada pieza
  data/credits.js          Créditos y redes sociales
  views/                   Pantallas: Instructions, Settings, Rosca
  components/RoscaBoard.vue  Tablero (un solo componente para los 4 tamaños)
  styles/app.css           Tailwind + estilos del tablero
```

Para agregar un tamaño de rosca basta con añadir una entrada en `src/data/sizes.js`,
su arte en `public/assets/img/<carpeta>/` y un bloque `.rosca-mesa.<key>` en
`src/styles/app.css` con las medidas de la mesa.

## Deploy en Cloudflare (Workers con assets estáticos)

`wrangler.jsonc` define el proyecto: no hay Worker script, solo los archivos de
`dist/` servidos como assets, con fallback de SPA para `/settings` y `/rosca`.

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

## Créditos

Diseño: [@Alejandrama_](https://x.com/Alejandrama_), [@bazh_](https://x.com/bazh_),
[@nailarogu](https://x.com/nailarogu). Redes: [@RegresoSrBazan](https://x.com/RegresoSrBazan).
Desarrollo: [@juancr_](https://x.com/juancr_), [@rogeliobazh](https://x.com/rogeliobazh).
