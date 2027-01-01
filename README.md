# Hito

Los objetivos del año, hito a hito. Cada objetivo tiene una cifra (clientes, seguidores, % de un fondo…) o
una lista de tareas, un plan con hitos por trimestre y los apuntes que vas haciendo. Hito te dice si vas
por delante, en camino o por detrás del plan, a dónde llegas si sigues a este ritmo, y al cerrar cada
trimestre compara lo que pedía el plan con lo que hubo de verdad.

Es una app personal: cada instalación tiene **una sola cuenta**, la de quien la monta. No hay registro.
Si quieres la tuya, clona el repo y despliégala con tu usuario (abajo se explica cómo).

## Qué hace

- **El año de un vistazo**: cuánto del año ha pasado, los objetivos agrupados por área y, en cada uno, una
  regla con lo hecho en tinta y una marca roja donde deberías ir hoy.
- **Objetivos con cifra**, que suben (clientes) o bajan (una deuda), con hitos en fechas concretas. El botón
  «Uno por trimestre» reparte el recorrido al cierre de cada trimestre.
- **Objetivos con tareas**, para lo que no se mide con un número. Si las tareas tienen fecha, también dice si
  vas con retraso.
- **Apuntes**: la cifra de un día con una nota. La gráfica pone el plan y lo apuntado uno encima del otro.
- **Revisión por trimestres**: plan y realidad de cada objetivo al 31 de marzo, 30 de junio, 30 de septiembre
  y 31 de diciembre.

## Cómo está hecho

Frontend en React 19 + TypeScript + Vite + Tailwind 4, API en Node + Fastify 5 y Postgres, con arquitectura
hexagonal: las reglas (qué es un objetivo válido, cómo se calcula el plan y el estado) no dependen ni de
React ni de la base de datos y se prueban solas. Detalle y decisiones en [ARCHITECTURE.md](ARCHITECTURE.md).

## Ponerlo en marcha en local

Hace falta Node 24 y Docker.

```bash
docker compose up -d                 # Postgres en el puerto 5442, con la base de test ya creada
npm install && (cd backend && npm install)
cp backend/.env.example backend/.env
cd backend
npm run hash-password                # te pide la contraseña y devuelve el hash para LOGIN_PASSWORD_HASH
openssl rand -hex 32                 # para SESSION_SECRET
# rellena LOGIN_USERNAME, LOGIN_PASSWORD_HASH y SESSION_SECRET en backend/.env
npm run migrate:up
npm run dev                          # API en http://localhost:3014
cd .. && npm run dev                 # app en http://localhost:5190
```

## Tests

```bash
npm run lint && npm test && npm run build          # frontend
(cd backend && npm run test:migrate && npm test)   # backend, contra la base de test
set -a; . backend/.env; set +a; npm run test:e2e   # Playwright, de extremo a extremo
```

Los tests del backend y los E2E usan `TEST_DATABASE_URL` y la vacían en cada prueba; se niegan a arrancar
si apunta a la misma base que `DATABASE_URL`.

## Desplegarlo en tu servidor

1. Postgres con una base y un usuario para Hito. Pon su URL en `DATABASE_URL` y rellena el resto de
   `backend/.env` como en local, con tu usuario y tu contraseña.
2. `cd backend && npm ci && npm run build && npm run migrate:up`, y arranca `node dist/index.js` con un
   servicio (systemd, pm2…). Escucha solo en `127.0.0.1:3014`.
3. Build de la app con `VITE_API_URL=https://tu-dominio/api npm run build` y sirve `dist/` con nginx.
4. En nginx, `location /api/ { proxy_pass http://127.0.0.1:3014/; }` y HTTPS (certbot).

Si publicas tu instalación en otro dominio, cambia `PRODUCTION_ORIGIN` en
`backend/src/infrastructure/http/corsOrigin.ts`.

## Licencia

MIT.
