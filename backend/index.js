const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });
require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });
const express = require("express");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const Usuario = require("./models/Usuario");
const Solicitud = require("./models/Solicitud");

// Evita inyección NoSQL: descarta operadores ($ne, $gt, ...) enviados dentro de los filtros
mongoose.set("sanitizeFilter", true);

const app = express();
const PORT = process.env.PORT || 4000;
const SECRET_KEY = process.env.JWT_SECRET;
const MONGO_URI = process.env.MONGO_URI;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";
const LOG_LEVEL = process.env.LOG_LEVEL || "info";
// Sin comodín: si falta la variable, solo se permite el frontend local
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:5173";

if (!SECRET_KEY) {
  console.error("Falta la variable JWT_SECRET. Define un valor en .env o en el panel cloud.");
  process.exit(1);
}

if (!MONGO_URI) {
  console.error("Falta la variable MONGO_URI. Define la cadena de conexión de MongoDB Atlas.");
  process.exit(1);
}

// Logs básicos. Niveles: error < warn < info < debug
const NIVELES = { error: 0, warn: 1, info: 2, debug: 3 };
function log(nivel, mensaje, extra) {
  if ((NIVELES[nivel] ?? 2) > (NIVELES[LOG_LEVEL] ?? 2)) return;
  const linea = `[${new Date().toISOString()}] ${nivel.toUpperCase()} ${mensaje}`;
  (nivel === "error" ? console.error : console.log)(
    extra ? `${linea} ${JSON.stringify(extra)}` : linea
  );
}

// Seguridad HTTP y CORS
app.use(helmet());
app.use(
  cors({
    origin: CORS_ORIGIN.split(",").map((o) => o.trim()),
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.use(express.json());

// Registro de cada petición sin exponer claves ni tokens
app.use((req, res, next) => {
  const inicio = Date.now();
  res.on("finish", () => {
    const nivel = res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info";
    log(nivel, `${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - inicio}ms`);
  });
  next();
});

app.post("/login", async (req, res, next) => {
  try {
    const origen = req.get("Origin");
    const permitidos = CORS_ORIGIN.split(",").map((valor) => valor.trim());
    if (!origen || !permitidos.includes(origen)) {
      return res.status(403).json({ mensaje: "Origen no permitido" });
    }

    if (!req.is("application/json")) {
      return res.status(415).json({ mensaje: "Se requiere JSON" });
    }

    const datos = req.body ?? {};
    if (typeof datos.usuario !== "string" || typeof datos.clave !== "string") {
      return res.status(400).json({ mensaje: "Usuario y clave deben ser texto" });
    }

    const usuario = datos.usuario.trim();
    const clave = datos.clave;
    if (!usuario || !clave.trim()) {
      return res.status(400).json({ mensaje: "Formato de acceso inválido" });
    }

    const userFound = await Usuario.findOne({ usuario }).lean();
    const claveValida = userFound ? await bcrypt.compare(clave, userFound.clave) : false;

    if (!claveValida) {
      log("warn", "Login fallido", { usuario });
      return res.status(401).json({ mensaje: "Usuario o clave incorrectos" });
    }

    const token = jwt.sign(
      { id: userFound.id, usuario: userFound.usuario },
      SECRET_KEY,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      mensaje: "Login exitoso",
      token,
      usuario: {
        id: userFound.id,
        usuario: userFound.usuario,
        nombre: userFound.nombre
      }
    });
  } catch (err) {
    next(err);
  }
});

function verificarToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ mensaje: "Acceso denegado: token no proporcionado" });
  }

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(401).json({ mensaje: "Token inválido o expirado" });
    }
    req.usuario = decoded;
    next();
  });
}

app.get("/solicitudes", verificarToken, async (req, res, next) => {
  try {
    const lista = await Solicitud.find({}, { _id: 0 }).sort({ id: 1 }).lean();
    res.json(lista);
  } catch (err) {
    next(err);
  }
});

app.get("/solicitudes/:id", verificarToken, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!/^[1-9]\d*$/.test(req.params.id) || !Number.isSafeInteger(id)) {
      return res.status(400).json({ mensaje: "ID de solicitud inválido" });
    }

    const solicitud = await Solicitud.findOne({ id }, { _id: 0 }).lean();

    if (!solicitud) {
      return res.status(404).json({ mensaje: "Solicitud no encontrada" });
    }

    res.json(solicitud);
  } catch (err) {
    next(err);
  }
});

app.get("/", (req, res) => {
  res.json({ mensaje: "API funcionando correctamente" });
});

// Comprobación de salud para monitoreo (incluye estado de MongoDB Atlas)
app.get("/health", (req, res) => {
  const dbConectada = mongoose.connection.readyState === 1;
  res.status(dbConectada ? 200 : 503).json({
    estado: dbConectada ? "ok" : "degraded",
    database: dbConectada ? "connected" : "disconnected",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// Ruta inexistente
app.use((req, res) => {
  res.status(404).json({ mensaje: "Ruta no encontrada" });
});

// Errores no controlados
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  log(status >= 500 ? "error" : "warn", `Error: ${err.message}`);
  res.status(status).json({
    mensaje: status >= 500 ? "Error interno del servidor" : "Solicitud inválida"
  });
});

// Conectar a MongoDB Atlas y luego levantar el servidor
mongoose
  .connect(MONGO_URI)
  .then(() => {
    log("info", "Conectado exitosamente a MongoDB Atlas");
    app.listen(PORT, () => {
      log("info", `Servidor corriendo en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    log("error", `No se pudo conectar a MongoDB Atlas: ${err.message}`);
    process.exit(1);
  });