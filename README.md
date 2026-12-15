# README — Plataforma de Gestión de Solicitudes Académicas (Evaluación Integral)

> **Curso:** PROGRAMACION WEB - II  
> **Código:** 30690  
> **Evaluación:** EI — Evaluación Integral  
> **Periodo / corte:** 202620 · Sesión 16  
> **Equipo:** Grupo 7  


## 1. Integrantes

| Integrante | Rol | Participación |
|---|---|---|
| Leonardo Alonso Guillén Zúñiga | Backend, base de datos y Render | Migración del backend a MongoDB Atlas con Mongoose, datos de prueba y despliegue de la API en Render con sus variables de entorno. |
| Mariano Guerrero Barrueto | Repositorio, README e integración del frontend | Estructura del repositorio, README y documentación, diagrama de arquitectura, adaptación del cliente React a variables de entorno y coordinación del video. |
| Santiago Javier Prado Carrasco | Seguridad | Helmet.js, CORS, protección contra XSS y CSRF, validación de entradas y verificación de HTTPS. |
| Mariano Ramón Valderrama Shuña | Frontend en Vercel e integración end-to-end | Despliegue del frontend en Vercel, configuración de `VITE_API_URL` y pruebas del flujo login → lista → detalle en producción. |
| Flavio César García Flores | Auditoría y pruebas | Auditoría con Lighthouse, pruebas de casos de error, plan de mejora, conclusiones y edición del video. |

### Reparto de actividades

| # | Actividad | Responsable |
|---|---|---|
| 1 | Despliegue full-stack en la nube (Vercel + Render + MongoDB Atlas) | Leonardo Alonso Guillén Zúñiga (Atlas y Render) y Mariano Ramón Valderrama Shuña (Vercel) |
| 2 | Integración funcional y configuración remota | Mariano Ramón Valderrama Shuña |
| 3 | Seguridad de la aplicación desplegada (HTTPS/SSL, XSS, CSRF, Helmet.js) | Santiago Javier Prado Carrasco |
| 4 | Auditoría con Lighthouse, evidencias y mejora | Flavio César García Flores |
| 5 | Repositorio, README y video de exposición | Mariano Guerrero Barrueto (con Flavio César García Flores en la edición del video) |


## 2. Descripción y objetivo

**Descripción:**  
Plataforma web para gestionar solicitudes académicas. El usuario inicia sesión, ve la lista de solicitudes, busca por texto y abre el detalle de cada una. El cliente es una aplicación React (Vite) que consume una API REST en Node.js + Express protegida con JWT. Los datos viven en MongoDB Atlas. Esta evaluación toma la aplicación construida en los procesos de aprendizaje anteriores y la lleva a producción en la nube, con seguridad básica y una auditoría de calidad.

**Objetivo:**  
Desplegar la aplicación full-stack en la nube (frontend en Vercel, backend en Render y base de datos en MongoDB Atlas), comprobar que el flujo funciona de punta a punta en producción, aplicar controles de seguridad (HTTPS, Helmet.js, protección frente a XSS y CSRF) y medir la calidad con Lighthouse, con un plan de mejora.

**Alcance:**  
- Incluye: login con JWT, listado, búsqueda y detalle de solicitudes, despliegue en tres servicios, configuración remota por variables de entorno, controles de seguridad, auditoría Lighthouse con plan de mejora y pruebas del flujo.
- No incluye: registro de usuarios, creación o edición de solicitudes, ni roles distintos al usuario autenticado.


## 3. Desarrollo

### Actividad 1: Despliegue full-stack en la nube
- **MongoDB Atlas:** clúster M0 con la base `solicitudes_db` y dos colecciones: `solicitudes` (datos de prueba) y `usuarios`. El acceso se configura con la cadena de conexión `MONGO_URI`, que no se guarda en el repositorio.
- **Backend en Render:** servicio web con Node.js + Express que se conecta a Atlas con Mongoose. Las variables de entorno se definen en el panel *Environment* de Render. El endpoint `/health` informa el estado de la API y de la base de datos.
- **Frontend en Vercel:** el cliente React se publica en Vercel y apunta a la API de Render mediante `VITE_API_URL`.
- Detalle en [`docs/despliegue.md`](docs/despliegue.md).

### Actividad 2: Integración funcional y configuración remota
- **Conexión entre servicios:** el frontend en Vercel llama a la API en Render con la URL definida en `VITE_API_URL`. La API solo acepta desde el navegador el origen definido en `CORS_ORIGIN`, que es el dominio de Vercel.
- **Flujo comprobado en producción:** login con JWT, lista de solicitudes y detalle de una solicitud, con datos leídos desde MongoDB Atlas.
- **Casos de error comprobados:** clave incorrecta (401) y solicitud inexistente (404).
- Detalle y casos de prueba en [`docs/integracion-e2e.md`](docs/integracion-e2e.md).

### Actividad 3: Seguridad de la aplicación desplegada
Controles ya implementados en el código del backend:
- **Helmet.js** para cabeceras HTTP seguras.
- **CORS restringido** a los orígenes definidos en `CORS_ORIGIN`. Si la variable falta, solo se permite `http://localhost:5173`; no hay comodín.
- **Contraseñas con hash (bcrypt)**: la clave nunca se guarda ni se compara en texto plano.
- **Validación de tipos en el login** y `sanitizeFilter` de Mongoose, que impiden la inyección de operadores NoSQL (por ejemplo `{"$ne": null}`).
- **JWT en el encabezado `Authorization`** (no en cookie): el navegador no lo envía solo, lo que reduce el riesgo de CSRF.
- **HTTPS/SSL** provisto por Render y Vercel.
- **Secretos fuera del repositorio**: `.env` está en `.gitignore` y solo se publica `.env.example` sin valores.

_[Pendiente — Santiago Javier Prado Carrasco: pruebas de XSS, explicación de CSRF, revisión de cabeceras con `curl -I` y capturas de HTTPS, en `docs/seguridad.md`]_

### Actividad 4: Auditoría con Lighthouse, evidencias y mejora
_[Pendiente — Flavio César García Flores: resultados de Lighthouse antes y después, pruebas de casos de error y plan de mejora en `docs/plan-mejora.md`]_

### Decisiones técnicas
- **Repositorio único (monorepo):** `backend/`, `frontend/` y `docs/` en el mismo repositorio para que los cinco integrantes trabajen sobre una sola base y se revise todo con pull requests.
- **MongoDB Atlas con Mongoose** en lugar de datos en memoria, para que la información persista y sea la misma en producción.
- **Configuración por variables de entorno** (`MONGO_URI`, `JWT_SECRET`, `CORS_ORIGIN`, `VITE_API_URL`, etc.), de modo que ningún secreto queda en el código. Las variables `VITE_*` se incorporan al compilar el frontend y son públicas, por eso allí solo va la URL de la API.
- **Token JWT en el encabezado `Authorization`** y no en una cookie, para reducir la exposición a CSRF entre dominios distintos (Vercel y Render).
- **Hash con bcrypt y validación de entradas** en el login, tras detectar que el filtro original aceptaba objetos y que las claves estaban en texto plano.


## 4. Solución propuesta

El navegador carga el frontend desde Vercel. El frontend llama por HTTPS a la API en Render, que valida el JWT y consulta MongoDB Atlas.

```mermaid
flowchart LR
    U[Usuario<br/>navegador] -->|HTTPS| V[Frontend React + Vite<br/>Vercel]
    V -->|HTTPS + JWT<br/>VITE_API_URL| R[API Node.js + Express<br/>Render]
    R -->|Mongoose<br/>MONGO_URI| M[(MongoDB Atlas<br/>solicitudes_db)]
```

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/login` | Público | Valida usuario y clave y devuelve un token JWT. |
| GET | `/solicitudes` | Con token | Lista las solicitudes. |
| GET | `/solicitudes/:id` | Con token | Detalle de una solicitud (404 si no existe). |
| GET | `/health` | Público | Estado de la API y de la conexión a la base de datos. |

**URLs desplegadas:**
* **URL Pública del Backend (Render):** `https://evaluacion-integral.onrender.com`
* **Endpoint de Monitoreo (`/health`):** `https://evaluacion-integral.onrender.com/health`
* **Endpoint de Autenticación (`/login`):** `https://evaluacion-integral.onrender.com/login`
* **URL Pública del Frontend (Vercel):** `https://evaluacion-integral.vercel.app`

**Variables de entorno del backend (solo nombres, sin valores):**
* `PORT` — Puerto HTTP asignado dinámicamente por Render.
* `MONGO_URI` — Cadena de conexión SRV hacia el clúster remoto en MongoDB Atlas.
* `JWT_SECRET` — Clave secreta utilizada para firmar y validar tokens JWT.
* `JWT_EXPIRES_IN` — Tiempo de expiración de los tokens de sesión.
* `CORS_ORIGIN` — Origen permitido (`https://evaluacion-integral.vercel.app`) para peticiones cross-origin.
* `LOG_LEVEL` — Nivel de registro de eventos del servidor.

**Variable del frontend:**
* `VITE_API_URL` — URL pública de la API (Render). En local es `http://localhost:4000`.

**Herramientas:** Node.js, Express 5, Mongoose, JSON Web Token, bcryptjs, Helmet, CORS, React 19, Vite, Vitest, MongoDB Atlas, Render, Vercel, Lighthouse, Git y GitHub.


## 5. Cómo ejecutar o revisar

**Requisitos:** Node.js 20.19 o superior, npm, Git y una cadena de conexión de MongoDB Atlas (o un MongoDB propio) para el backend.

**Ejecución local:**
1. Clonar el repositorio y entrar a la carpeta del proyecto.
2. Backend: copiar `.env.example` a `.env` en la raíz y completar `MONGO_URI` y `JWT_SECRET`.
3. En `backend/` ejecutar `npm install`, luego `node seed.js` (crea las colecciones de prueba, con las claves guardadas con hash) y `npm run dev`. La API queda en `http://localhost:4000`.
4. Frontend: en `frontend/` copiar `.env.example` a `.env`, ejecutar `npm install` y `npm run dev`. La app queda en `http://localhost:5173`.
5. Pruebas del frontend: en `frontend/` ejecutar `npm test`.

Los usuarios de prueba (`admin` y `estudiante`) se crean con `backend/seed.js`.

**Pasos de revisión (producción):**
1. Abrir `https://evaluacion-integral.onrender.com/health` y comprobar que muestra `"database": "connected"`. Si el servicio estaba inactivo, la primera respuesta puede tardar casi un minuto.
2. Abrir `https://evaluacion-integral.vercel.app` e iniciar sesión con un usuario de prueba.
3. Revisar la lista de solicitudes, usar la búsqueda y abrir el detalle de una.
4. Probar una clave incorrecta y un ID inexistente para ver los mensajes de error.

> No se publican contraseñas, credenciales, tokens ni accesos de producción.


## 6. Evidencias

| Actividad | Evidencia |
|---|---|
| 1. Despliegue Vercel + Render + MongoDB Atlas | Conexión a Atlas: [captura 1](docs/evidencias/leonardo-guillen/atlasconnect.png) · [captura 2](docs/evidencias/leonardo-guillen/atlasconnect2.png). API en Render: [render](docs/evidencias/leonardo-guillen/render.png) · [token JWT](docs/evidencias/leonardo-guillen/tokenjwt.png). Frontend en Vercel: [vercel](docs/evidencias/leonardo-guillen/vercel.png). Documento: [`docs/despliegue.md`](docs/despliegue.md). |
| 2. Integración end-to-end y configuración remota | Verificación local del cliente (Mariano Guerrero): [pruebas](docs/evidencias/mariano-guerrero/npm-test.png) · [login](docs/evidencias/mariano-guerrero/react-login.png) · [login con error](docs/evidencias/mariano-guerrero/react-login-error.png) · [lista](docs/evidencias/mariano-guerrero/react-lista.png) · [búsqueda](docs/evidencias/mariano-guerrero/react-busqueda.png) · [detalle](docs/evidencias/mariano-guerrero/react-detalle.png) · [detalle no encontrado](docs/evidencias/mariano-guerrero/react-detalle-404.png). Pruebas en producción (Mariano Valderrama): [login](docs/evidencias/mariano-valderrama/login-ok.png) · [lista](docs/evidencias/mariano-valderrama/lista.png) · [detalle](docs/evidencias/mariano-valderrama/detalle-101.png) · [login con error](docs/evidencias/mariano-valderrama/login-error.png) · [búsqueda inexistente](docs/evidencias/mariano-valderrama/busqueda-999.png). Documento: [`docs/integracion-e2e.md`](docs/integracion-e2e.md). |
| 3. HTTPS/SSL, XSS, CSRF y Helmet.js | _[Pendiente — Santiago]_ |
| 4. Lighthouse, pruebas y conclusiones | _[Pendiente — Flavio]_ |


## 7. Conclusiones

_[Por completar al cerrar las actividades: resultados de producción, puntajes de Lighthouse antes y después, y controles de seguridad verificados]_


## 8. Video de exposición

**Video público de YouTube:** [PEGAR AQUÍ EL ENLACE]

Todos los integrantes participan con la cámara prendida y explican el problema, el procedimiento, la solución, las decisiones tomadas y su justificación.


## 9. Matriz de participación

| Integrante | Desarrollo | Pruebas | Documentación | Exposición | Evidencia de participación |
|---|---|---|---|---|---|
| Leonardo Alonso Guillén Zúñiga | Modelos Mongoose, datos de prueba y API conectada a Atlas | Verificación de `/health` y login en Render | `docs/despliegue.md` | _[Por completar]_ | [`docs/evidencias/leonardo-guillen/`](docs/evidencias/leonardo-guillen/) |
| Mariano Guerrero Barrueto | Cliente React con `VITE_API_URL`; login con bcrypt, validación de tipos y CORS sin comodín | 9 pruebas con Vitest y revisión del flujo local | README y estructura del repositorio | _[Por completar]_ | [`docs/evidencias/mariano-guerrero/`](docs/evidencias/mariano-guerrero/) |
| Santiago Javier Prado Carrasco | _[Por completar]_ | _[Por completar]_ | _[Por completar]_ | _[Por completar]_ | _[Por completar]_ |
| Mariano Ramón Valderrama Shuña | Verificación de la integración entre Vercel y Render (`VITE_API_URL` y CORS) | Flujo login → lista → detalle y casos de error en producción | `docs/integracion-e2e.md` y Actividad 2 del README | _[Por completar]_ | [`docs/evidencias/mariano-valderrama/`](docs/evidencias/mariano-valderrama/) |
| Flavio César García Flores | _[Por completar]_ | _[Por completar]_ | _[Por completar]_ | _[Por completar]_ | _[Por completar]_ |

---

**Última actualización:** 14 de diciembre de 2026
