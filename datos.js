// DATOS DEL EQUIPO: este es el único archivo que hay que tocar para actualizar la web.
// Los totales (goles, partidos, balance, récords) se calculan solos a partir de aquí.
//
// TORNEOS    De más antiguo a más nuevo. fecha: "año-mes-día". En una liga, usa además temporada: "26/27" y en fecha pon solo el año de inicio.
//            ronda: "Fase de grupos", "Cuartos", "Semifinal", "Final" (subcampeones) o "Campeones". null = se está jugando.
//            Opcional, partidos: [{fase: "Grupos", rival: "Nombre", gf: 2, gc: 1}]  (penaltis: [4, 3] si hubo tanda)
//            jugadores: lista de ids de quienes estuvieron: ["asad", "adam"]
//            o, con estadísticas, {asad: [partidos jugados, goles, asistencias]}
// JUGADORES  {id: "asad", nombre: "Asad"}. Opcional: dorsal: 56, posicion: "Portero", cargo: "Presidente".
const DATOS = {
  ejemplo: false, // true muestra un aviso de que los datos no son reales
  equipo: { nombre: "SATALANA" },
  torneos: [
    {nombre: "Torrija League - Polvorón Cup", fecha: "2023-12-23", ronda: "Cuartos",
      jugadores: ["izan", "asad", "nassim", "rubio", "chicho", "bili", "cham", "primo-cham", "susu", "matesanz", "alex-saiz", "sohaib", "ayoub-m", "mohitas"]},
    {nombre: "Torneo de la Sierra", fecha: "2024-12-07", ronda: "Final",
      jugadores: ["adam", "asad", "ayoub-m", "genderson", "nassim", "sohaib", "adam-mt", "ibra", "hamit"]},
    {nombre: "Maratón de fútbol sala", fecha: "2025-07-04", ronda: "Fase de grupos",
      jugadores: ["adam", "asad", "munim", "omar", "hamit", "anas", "edy", "ibra"]},
    {nombre: "Torrija League - Polvorón Cup", fecha: "2025-12-26", ronda: "Cuartos",
      jugadores: ["adam", "asad", "anas", "mohitas", "iker", "ibra", "nassim", "ayoub-m", "munim", "yago", "ayoub-c"]},
    {nombre: "Torrija League", fecha: "2026-07-21", ronda: "Semifinal",
      jugadores: ["adam", "asad", "anas", "ibra", "reda", "munim", "hamit", "saife", "mohitas", "junior", "luchi"]},
    {nombre: "Torrija League - Polvorón Cup", fecha: "2026-12-26", ronda: "Fase de grupos",
      jugadores: ["adam", "asad", "anas", "munim", "ibra", "isma", "nassim", "saife", "risco", "junior", "sohaib"]},
    {nombre: "Liga social", fecha: "2026", temporada: "26/27", ronda: null,
      jugadores: ["adam", "asad", "nassim", "munim", "ibra", "anas", "reda", "isma", "saife", "hamit", "mimet", "sohaib"]}
  ],
  // Plantilla actual: ids de los que siguen. El resto sale como antiguo jugador.
  actuales: ["adam", "asad", "nassim", "munim", "ibra", "anas", "reda", "isma", "saife", "hamit", "mimet", "sohaib"],
  jugadores: [
    {id: "izan", nombre: "Izan", posicion: "Portero"},
    {id: "asad", nombre: "Asad", dorsal: 56, posicion: "Central", cargo: "Presidente"},
    {id: "nassim", nombre: "Nassim", dorsal: 10, posicion: "Mediocentro"},
    {id: "rubio", nombre: "Rubio"},
    {id: "chicho", nombre: "Chicho"},
    {id: "bili", nombre: "Bili"},
    {id: "cham", nombre: "Cham"},
    {id: "primo-cham", nombre: "Primo Cham"},
    {id: "susu", nombre: "Susu"},
    {id: "matesanz", nombre: "Matesanz"},
    {id: "alex-saiz", nombre: "Álex Saiz"},
    {id: "sohaib", nombre: "Sohaib", dorsal: 7, posicion: "Defensa"},
    {id: "ayoub-m", nombre: "Ayoub M"},
    {id: "mohitas", nombre: "Mohitas"},
    {id: "adam", nombre: "Adam", dorsal: 99, posicion: "Portero"},
    {id: "genderson", nombre: "Genderson"},
    {id: "adam-mt", nombre: "Adam MT"},
    {id: "ibra", nombre: "Ibra", dorsal: 45, posicion: "Extremo"},
    {id: "hamit", nombre: "Hamit", dorsal: 11, posicion: "Extremo"},
    {id: "munim", nombre: "Munim", dorsal: 12, posicion: "Lateral"},
    {id: "omar", nombre: "Omar"},
    {id: "anas", nombre: "Anas", dorsal: 9, posicion: "Delantero"},
    {id: "edy", nombre: "Edy"},
    {id: "iker", nombre: "Iker"},
    {id: "yago", nombre: "Yago"},
    {id: "ayoub-c", nombre: "Ayoub C"},
    {id: "reda", nombre: "Reda", dorsal: 42, posicion: "Extremo"},
    {id: "saife", nombre: "Saife", dorsal: 6, posicion: "Mediocentro"},
    {id: "junior", nombre: "Junior"},
    {id: "luchi", nombre: "Luchi"},
    {id: "isma", nombre: "Isma", dorsal: 30, posicion: "Delantero"},
    {id: "risco", nombre: "Risco"},
    {id: "mimet", nombre: "Mimet", dorsal: 19, posicion: "Delantero"}
  ]
};
