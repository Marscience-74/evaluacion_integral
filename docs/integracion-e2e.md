# Integración funcional y configuración remota

**Responsable:** Mariano Ramón Valderrama Shuña  
**Actividad:** 2. Integración funcional y configuración remota

## 1. Objetivo

Comprobar que el frontend (Vercel), la API (Render) y la base de datos (MongoDB Atlas) funcionan juntos en producción, siguiendo el flujo login → lista → detalle.

## 2. Cómo se conectan los servicios

1. El navegador carga el frontend desde `https://evaluacion-integral.vercel.app`.
2. El usuario inicia sesión y el frontend envía `POST /login` a `https://evaluacion-integral.onrender.com`.
3. La API verifica la clave contra MongoDB Atlas y devuelve un token JWT.
4. El frontend guarda el token en `sessionStorage` y lo envía en el encabezado `Authorization: Bearer <token>` al pedir la lista y el detalle.
5. Si la API responde 401 a una de esas peticiones, el frontend cierra la sesión y vuelve al login.

## 3. Configuración remota

| Variable | Dónde se define | Para qué sirve |
|---|---|---|
| `VITE_API_URL` | Vercel | Indica al frontend la URL de la API: `https://evaluacion-integral.onrender.com`. |
| `CORS_ORIGIN` | Render | Indica a la API qué origen puede llamarla desde el navegador: `https://evaluacion-integral.vercel.app`. |

- Vite incorpora `VITE_API_URL` al compilar. Si se cambia en Vercel, hay que volver a desplegar el frontend para que tenga efecto.
- `VITE_API_URL` es visible en el navegador, por lo que solo contiene una URL pública y ningún secreto.
- Si `CORS_ORIGIN` no coincide con el dominio de Vercel, el navegador bloquea las respuestas de la API.

## 4. Casos de prueba en producción

Pruebas realizadas en el navegador sobre `https://evaluacion-integral.vercel.app`.

| # | Caso | Resultado esperado | Ronda 1 (14/12/2026) | Ronda 2 (14/12/2026) | Captura |
|---|---|---|---|---|---|
| 1 | Login con credenciales válidas | Ingresa a la aplicación | Correcto | Correcto | [login-ok](evidencias/mariano-valderrama/login-ok.png) |
| 2 | Lista de solicitudes | Muestra las 4 solicitudes | Correcto | Correcto | [lista](evidencias/mariano-valderrama/lista.png) |
| 3 | Detalle de la solicitud 101 | Muestra número, título y estado | Correcto | Correcto | [detalle-101](evidencias/mariano-valderrama/detalle-101.png) |
| 4 | Login con clave incorrecta | "Usuario o clave incorrectos" (401) | Correcto | Correcto | [login-error](evidencias/mariano-valderrama/login-error.png) |
| 5 | Búsqueda de la solicitud 999 | "Solicitud no encontrada" (404) | Correcto | Correcto | [busqueda-999](evidencias/mariano-valderrama/busqueda-999.png) |

## 5. Revisión de la consola

Tras el login correcto, la consola no mostró errores. En los casos 4 y 5 aparecen un 401 y un 404, que son esperados porque la prueba provoca esos errores.

## 6. Consideración sobre Render

Cuando el servicio lleva un tiempo inactivo, la primera respuesta puede tardar casi un minuto. Conviene abrir `/health` antes de una demostración.

## 7. Conclusión

Las pruebas en el navegador dieron los resultados esperados, tanto en el flujo login → lista → detalle como en los casos de error. La integración depende de dos variables que deben coincidir con las URLs reales: `VITE_API_URL` en Vercel y `CORS_ORIGIN` en Render.
