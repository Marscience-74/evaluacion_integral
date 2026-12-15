# Plan de Mejora, Auditoría Lighthouse y Validación en Producción

**Responsable:** Flavio García  
**Entorno Auditado (Frontend):** `https://evaluacion-integral.vercel.app`  
**Entorno API (Backend):** `https://evaluacion-integral.onrender.com`

---

## 1. Auditoría Inicial con Google Lighthouse ("Antes")

Se ejecutaron **3 corridas consecutivas** en Google Chrome (modo incógnito, dispositivo de escritorio) sobre la URL de producción en Vercel antes de aplicar mejoras en el código fuente:

| Corrida | Performance | Accessibility | Best Practices | SEO | Evidencia |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Corrida 1** | 99 | 87 | 100 | 100 | `docs/evidencias/flavio-garcia/lighthouse-antes-1.jpg` |
| **Corrida 2** | 96 | 87 | 100 | 100 | `docs/evidencias/flavio-garcia/lighthouse-antes-2.jpg` |
| **Corrida 3** | 99 | 87 | 100 | 100 | `docs/evidencias/flavio-garcia/lighthouse-antes-3.jpg` |
| **Promedio Inicial** | **98.0** | **87.0** | **100** | **100** | — |

### Diagnóstico de Hallazgos Detectados
1. **Contraste insuficiente en textos secundarios (`Accessibility` — 87 pts):** Las clases `.ayuda` y `dt` utilizaban colores grises claros sobre fondo blanco que no alcanzaban el ratio mínimo de contraste WCAG AA (4.5:1).
2. **Accesibilidad semántica y navegación por teclado (`Accessibility` — 87 pts):** Los campos de entrada y botones del formulario de inicio de sesión (`LoginForm.jsx`) carecían de indicadores de foco visibles (`:focus-visible`), atributos `autoComplete` y regiones dinámicas `role="alert"` / `aria-live` para lectores de pantalla.
3. **Metadatos descriptivos para indexación (`SEO`):** El documento base `frontend/index.html` no incluía etiqueta `<meta name="description">` ni un `<title>` descriptivo para motores de búsqueda.

---

## 2. Mejoras Implementadas en el Código Fuente

Para resolver los hallazgos detectados, se aplicaron las siguientes modificaciones en el frontend (`PR #2` fusionado en `main`):

1. **`frontend/src/styles.css` (Contraste y Foco de Teclado):**
   - Se actualizó el color de texto en `.ayuda` y `dt` a `#4b5563` para garantizar un contraste superior al estándar WCAG AA.
   - Se agregaron reglas `input:focus-visible` y `button:focus-visible` con contorno de alto contraste (`3px solid #1d4ed8`) para mejorar la accesibilidad mediante teclado.
2. **`frontend/src/components/LoginForm.jsx` (Semántica y Mensajes Accesibles):**
   - Se añadieron atributos `autoComplete="username"` y `autoComplete="current-password"` en los inputs de autenticación.
   - Se incorporó `role="alert"` y `aria-live="polite"` en los mensajes de error y validación para anunciar fallos automáticamente a tecnologías de asistencia.
3. **`frontend/index.html` (Metadatos SEO y Semántica):**
   - Se incorporó `<meta name="description" content="Plataforma web de gestión y seguimiento de solicitudes académicas para estudiantes y administradores." />`.
   - Se actualizó el título del documento a `Solicitudes académicas | Gestión en línea`.

---

## 3. Auditoría Final con Google Lighthouse ("Después")

Tras desplegar los cambios en Vercel, se ejecutó una nueva auditoría en modo incógnito verificando el impacto de las mejoras:

| Métrica | Promedio Antes | Resultado Después | Variación | Evidencia |
| :--- | :---: | :---: | :---: | :--- |
| **Performance** | 98.0 | **100** | +2.0 pts | `docs/evidencias/flavio-garcia/lighthouse-despues-1.jpg` |
| **Accessibility** | 87.0 | **100** | **+13.0 pts** | `docs/evidencias/flavio-garcia/lighthouse-despues-1.jpg` |
| **Best Practices** | 100 | **100** | 0 pts | `docs/evidencias/flavio-garcia/lighthouse-despues-1.jpg` |
| **SEO** | 100 | **100** | 0 pts | `docs/evidencias/flavio-garcia/lighthouse-despues-1.jpg` |

---

## 4. Validación de Manejo de Errores en Producción

Se comprobaron los 3 escenarios críticos de fallo directamente sobre el entorno desplegado (`https://evaluacion-integral.vercel.app`) inspeccionando las respuestas HTTP en Chrome DevTools:

| Escenario de Prueba | Acción Realizada | Respuesta Esperada y Observada | Evidencia |
| :--- | :--- | :--- | :--- |
| **1. Credenciales inválidas** | Intento de inicio de sesión con usuario `admin` y clave incorrecta (`999999`). | El backend responde con estado HTTP `401 Unauthorized` y la interfaz muestra una alerta clara al usuario sin romper la sesión. | `docs/evidencias/flavio-garcia/error-clave.jpg` |
| **2. Consulta de ID inexistente** | Búsqueda de solicitud con identificador no registrado (`999`) tras autenticarse. | El endpoint retorna `404 Not Found` y el frontend renderiza un aviso controlado indicando que la solicitud no existe. | `docs/evidencias/flavio-garcia/error-id.jpg` |
| **3. API / Backend no disponible** | Petición de inicio de sesión con el servicio backend inaccesible o sin conexión. | La aplicación captura la excepción de red (`Failed to fetch` / `503`) y muestra un mensaje controlado de error de conexión con el servidor. | `docs/evidencias/flavio-garcia/error-api.jpg` |

---

## 5. Recomendaciones de Continuidad (Próximas Iteraciones)

- **Monitoreo continuo:** Configurar alertas de disponibilidad sobre el endpoint `/health` en Render para reducir el tiempo de arranque en frío (*cold start*) del plan gratuito.
- **Pruebas automatizadas de accesibilidad:** Integrar `axe-core` dentro de la suite de pruebas (`App.test.jsx`) para prevenir regresiones de contraste o semántica en futuros despliegues.