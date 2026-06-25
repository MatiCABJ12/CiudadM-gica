import pg from "pg";
import { resetearBDD } from "./resetearBDD.js";
const { Client } = pg;

const client = new Client({
  host: "ep-wild-tooth-apzn845y-pooler.c-7.us-east-1.aws.neon.tech",
  port: 5432,
  database: "MagicaCiudadDeBsAs",
  user: "neondb_owner",
  password: "npg_8QcUqJTul1Hy",
  ssl: { rejectUnauthorized: false },
  channelBinding: "require",
});

async function getEventosDelDia(fecha) {
  const result = await client.query(
    "SELECT evento FROM eventos_masivos WHERE fecha = $1", [fecha]
  );

  console.log(result);
}

async function borrarEventosPorLugar(lugar) {
  const result = await client.query(
    "DELETE FROM eventos_masivos WHERE lugar = $1", [lugar]);

    console.log(result);
}

async function modificarAforo(evento, nuevoAforo) {
  const result = await client.query(
    "UPDATE eventos_masivos SET aforo = $1 WHERE evento = $2", [nuevoAforo, evento]
  );

  console.log(result);
}

async function duplicarEventoMasAforo() {
    const masAforo = await client.query(
      "SELECT * FROM eventos_masivos ORDER BY aforo DESC LIMIT 1"
    );
    const evento = masAforo.rows[0];
    const result = await client.query(
      `INSERT INTO eventos_masivos (fecha, evento, lugar, modalidad_id, apertura, cierre, aforo, barrio_id)
       VALUES (CURRENT_DATE, $1, $2, $3, $4, $5, $6, $7)`,
      [evento.evento, evento.lugar, evento.modalidad_id, evento.apertura, evento.cierre, evento.aforo, evento.barrio_id]
    );
  
    console.log(result);
  }


async function getBarriosMasEventos() {
  const result = await client.query(
    `SELECT b.nombre, COUNT(e.id) AS cantidad_eventos
     FROM barrios b
     JOIN eventos_masivos e ON b.id = e.barrio_id
     GROUP BY b.nombre
     ORDER BY cantidad_eventos DESC
     LIMIT 5`
  );
  
  console.log(result);
}

// Abro conexion a BD
await client.connect();

// Resetar/Cargar la BDD
await resetearBDD(client);

// 1. Listado de eventos del dia 2024-01-06
const eventos = await getEventosDelDia("2024-01-06");

// 2. Borrar todos los eventos de Parque de la Ciudad
const result = await borrarEventosPorLugar("Parque de la Ciudad");

// 3. Modificar el aforo del Burger Fest a 4000
const result2 = await modificarAforo("Burger Fest", 4000);

// 4a. Obtener el evento con mas aforo
// 4b. Insertar ese evento con fecha de hoy
const result3 = await duplicarEventoMasAforo();

// 5. Los 5 barrios con mas eventos
const barrios = await getBarriosMasEventos();

// Cierro conexion a BD
await client.end();
