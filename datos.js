// DATOS DEL EQUIPO: este es el único archivo que hay que tocar para actualizar la web.
// Los totales (goles, partidos, balance, récords) se calculan solos a partir de aquí.
//
// TORNEOS    De más antiguo a más nuevo. fecha: "año-mes-día". En una liga, usa además temporada: "26/27".
//            ronda: "Fase de grupos", "Cuartos", "Semifinal", "Final" (subcampeones) o "Campeones". null = se está jugando.
//            Opcional, partidos: [{fase: "Grupos", rival: "Nombre", gf: 2, gc: 1}]  (penaltis: [4, 3] si hubo tanda)
//            Opcional, jugadores: {id: [partidos jugados, goles, asistencias]}
// JUGADORES  {id: "ana", nombre: "Ana", dorsal: 10, posicion: "Delantero", desde: 2023, hasta: null}
//            hasta: null = sigue en el equipo. Si se fue, pon el año. desde: null si no se sabe.
const DATOS = {
  ejemplo: false, // true muestra un aviso de que los datos no son reales
  equipo: { nombre: "SATALANA" },
  torneos: [
    {nombre: "Torrija League - Polvorón Cup", fecha: "2023-12-23", ronda: "Cuartos"},
    {nombre: "Torneo de la Sierra", fecha: "2024-12-07", ronda: "Final"},
    {nombre: "Maratón de fútbol sala", fecha: "2025-07-04", ronda: "Fase de grupos"},
    {nombre: "Torrija League - Polvorón Cup", fecha: "2025-12-26", ronda: "Cuartos"},
    {nombre: "Torrija League", fecha: "2026-07-21", ronda: "Semifinal"},
    {nombre: "Torrija League - Polvorón Cup", fecha: "2026-12-26", ronda: "Fase de grupos"},
    {nombre: "Liga social", temporada: "26/27", ronda: null}
  ],
  jugadores: []
};
