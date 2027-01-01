# Arquitectura de Hito

## Piezas

```
src/                      Frontend (React + Vite)
  domain/                 Tipos y cálculos puros: plan, estado, ritmo, revisión trimestral, formato
  data/                   Cliente de la API (sesión en localStorage) y hook useGoals
  components/             Piezas de interfaz: botones, campos, modal, regla de avance, estado
  features/               Pantallas: login, año, objetivo (formulario, gráfica, apuntes, tareas)
backend/src/
  domain/                 Tipos, reglas de validación y puerto del repositorio
  application/goals.ts    Casos de uso: validan con el dominio y guardan con el repositorio
  infrastructure/db/      Pool de Postgres, migraciones y repositorio SQL
  infrastructure/http/    Fastify: login, rutas, CORS, errores
e2e/                      Playwright contra API + Postgres de test reales
```

## Decisiones

- **Una sola cuenta por instalación, sin tabla de usuarios.** El usuario y el hash de su contraseña (scrypt)
  van en el `.env`; el login devuelve un token firmado con HMAC, sin estado en el servidor, que caduca a los
  30 días. Es el mismo esquema que usaban PokéVault y Rumbo cuando eran de una persona. Quien quiera su
  Hito se lo instala: así nadie custodia objetivos de otros (hay deudas y dinero por medio).
- **El login no delata el usuario.** Con un usuario que no existe se compara igualmente contra un hash de
  relleno, para que tarde lo mismo y dé el mismo error que una contraseña mal puesta. `/login` tiene su
  propio límite de 10 intentos por minuto.
- **El plan es una línea quebrada.** De la partida a la meta pasando por cada hito, en línea recta entre
  uno y otro. «Por dónde deberías ir hoy» se interpola ahí. El estado compara lo hecho con eso, con un
  margen del 5 % del recorrido para decir «en camino».
- **Sin apuntes no es «por detrás».** Un objetivo con cifra y sin ningún apunte sale como «Sin apuntes»: la
  app no sabe cómo va, y decir que vas mal sería falso.
- **Objetivos sin cifra.** Avanzan con las tareas hechas. Solo se comparan con un plan si alguna tarea
  tiene fecha; si no, se quedan «en camino» hasta terminar.
- **Cifras que se cuentan de una en una.** Si la partida, la meta y los hitos son enteros, lo que pide el
  plan se redondea («989 seguidores», no «988,9»).
- **Fechas como texto `YYYY-MM-DD`** en Postgres y en la API: son días del calendario, sin hora ni zona
  que las mueva. «Hoy» se calcula en la hora de quien mira, no en UTC.
- **La cifra va entera o no va.** En la tabla `goals`, unidad, partida y meta son las tres nulas o las tres
  con valor (restricción `goals_metric_complete`), y la meta no puede ser igual a la partida. Quitar la
  cifra a un objetivo borra sus apuntes; los hitos se sustituyen enteros al editar.
- **Borrar un objetivo borra lo suyo** (`on delete cascade` en hitos, apuntes y tareas).
- **Sin librerías de más.** La gráfica es SVG a mano y las rutas van con el hash (`#/objetivo/<id>`), sin
  router: una sola gráfica y dos pantallas no justifican dependencias. Dependencias fijadas a versión
  exacta; Dependabot solo propone versiones con 14 días publicadas.
- **Aspecto propio, bloques de color**: fondo blanco y cada área del año en una franja de lado a lado
  con su color. Cada área elige el suyo al crear o editar un objetivo (tabla `area_colors`) entre azul
  `#2d3bf0`, lima `#d6ff3f` (el de Hybrid Daily), naranja `#ff5a26`, negro, rojo `#d7263d` (el de Trazo Imperfecto) y verde `#16a34a`; la que no ha
  elegido toma el primero libre (`components/areaLook.ts`). Dentro de la franja, los objetivos van en
  columnas separadas por rayas finas, con la cifra enorme. La etiqueta de estado va rellena si va bien y
  solo con borde si no. Sobre blanco, el naranja de texto es `#b42d08` para llegar a AA. Una sola familia,
  Inter Tight muy gruesa y apretada, servida desde la propia app (Fontsource, versión fijada), sin Google
  Fonts. Se eligió entre cuatro direcciones dibujadas antes de programar. Nada que recuerde a las otras
  apps del portfolio (Rumbo es oscura y con Inter).
- **Recargar desde el móvil**: instalada en la pantalla de inicio no hay recarga del navegador, así que la app
  recarga al tirar hacia abajo desde arriba (`components/PullToRefresh.tsx`) y cada vez que se vuelve a ella
  (`visibilitychange` en `useGoals`).

## API

Todas piden `Authorization: Bearer <token>` salvo `/health` y `/login`.

| Método | Ruta | Qué hace |
|---|---|---|
| POST | `/login` | `{ username, password }` → `{ token }` |
| GET | `/goals` | Objetivos con hitos, apuntes y tareas |
| POST | `/goals` | Crea un objetivo |
| PUT | `/goals/:id` | Lo sustituye entero (hitos incluidos) |
| DELETE | `/goals/:id` | Lo borra con todo lo suyo |
| POST | `/goals/:id/check-ins` | Apunta una cifra `{ date, value, note }` |
| DELETE | `/check-ins/:id` | Borra un apunte |
| POST | `/goals/:id/tasks` | Añade una tarea `{ title, dueDate }` |
| PUT | `/tasks/:id` | Marca o desmarca `{ done }` |
| DELETE | `/tasks/:id` | Borra una tarea |
| GET | `/areas` | Color elegido de cada área `[{ area, color }]` |
| PUT | `/areas/:area` | Elige el color de un área `{ color }` |

Errores: 400 con el motivo si un dato no cumple las reglas, 404 si no existe, 401 sin sesión. Los errores
internos se registran y salen como un mensaje genérico, sin detalles de la base de datos.

## Icono

El icono es el año en curso («27») sobre negro, en PNG dentro de `public/` (favicon, iPhone y manifest).
Hay que rehacerlo cada enero con el año nuevo.

## Despliegue

En el VPS, junto a las demás apps: la API es el servicio de systemd `hito-api` (usuario `app-hito`, Node 24,
`127.0.0.1:3014`) y nginx sirve `dist/` en hito.jadueno.com con `/api/` hacia la API.
`.github/workflows/deploy.yml` despliega solo cuando CI termina en verde en `main`: entra por Tailscale y
llama por SSH a `deploy-hito.sh` con el commit que probó CI. La clave de ese SSH solo puede ejecutar ese
script. El script compila web y API, aplica las migraciones y reinicia el servicio. Copia diaria de la base
a las 4:40, con 14 días de retención.
