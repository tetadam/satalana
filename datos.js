// DATOS DEL EQUIPO: este es el único archivo que hay que tocar para actualizar la web.
// Los totales (goles, partidos, balance, récords) se calculan solos a partir de aquí.
//
// TORNEOS    De más antiguo a más nuevo. fecha: "año-mes-día". En una liga, usa además temporada: "26/27" y en fecha pon solo el año de inicio.
//            ronda: "Fase de grupos", "Cuartos", "Semifinal", "Final" (subcampeones) o "Campeones". null = se está jugando.
//            jugadores: lista de ids de quienes estuvieron: ["asad", "adam"]
//            Opcional, aplazadas: "las jornadas 1, 2 y 3" (partidos que aún no se han jugado)
//            Opcional, fotos: [["liga-26/1", 1200, 1600, "Jornada 4"]]: archivo img/fotos/liga-26/1.webp (y 1-m.webp, en pequeño), ancho, alto y texto (el texto se puede omitir)
// PARTIDOS   Dentro de cada torneo: {fase: "Jornada 1", gf: 2, gc: 1}. gf son nuestros goles y gc los del rival.
//            Opcional: rival: "Nombre", escudo: "nombre" (archivo img/rivales/nombre.webp), penaltis: [nuestros, suyos] (o "ganado" / "perdido" si no se sabe la tanda), definitivo: "anas" (quien metió el último penalti; no suma en sus goles),
//            goles: {asad: 2, ibra: 1}, mvp: "asad", porConfirmar: true (marcador provisional)
// JUGADORES  {id: "asad", nombre: "Asad"}. Opcional: dorsal: 56, posicion: "Portero", cargo: "Presidente".
//            Opcional, foto: true: su cromo lleva la foto img/cromos/asad.webp (640 x 896); sin foto, lleva la camiseta.
// PROXIMO    El siguiente partido; sale en la portada con cuenta atrás y desaparece solo dos horas después de empezar.
//            fecha: "año-mes-día", hora: "20:00" (hora de Madrid), torneo: "Liga social". Opcional: rival y escudo. Si no hay partido: null.
const DATOS = {
  ejemplo: false, // true muestra un aviso de que los datos no son reales
  equipo: { nombre: "SATALANA" },
  proximo: {fecha: "2027-01-09", hora: "20:00", torneo: "Liga social", rival: "Shishi FC", escudo: "shishi"},
  torneos: [
    {nombre: "Torrija League - Polvorón Cup", fecha: "2023-12-23", ronda: "Cuartos",
      jugadores: ["izan", "asad", "nassim", "rubio", "chicho", "bili", "cham", "primo-cham", "susu", "matesanz", "alex-saiz", "sohaib", "ayoub-elh", "mohitas"],
      partidos: [
        {fase: "Jornada 1", rival: "Racing de Carriazo", escudo: "racing-carriazo", gf: 1, gc: 1, goles: {susu: 1}},
        {fase: "Jornada 2", rival: "Castizos FC", escudo: "castizos", gf: 3, gc: 4, goles: {"ayoub-elh": 1, asad: 1, mohitas: 1}},
        {fase: "Jornada 3", rival: "Cebrix FC", escudo: "cebrix", gf: 7, gc: 1, goles: {susu: 3, "ayoub-elh": 2, asad: 1, nassim: 1}},
        {fase: "Cuartos", rival: "Equipo Élite", escudo: "equipo-elite", gf: 3, gc: 4}
      ]},
    {nombre: "Torneo de la Sierra", fecha: "2024-12-07", ronda: "Final",
      jugadores: ["adam", "asad", "ayoub-elh", "genderson", "nassim", "sohaib", "adam-mt", "ibra", "hamit"],
      partidos: [
        {fase: "Primer partido", gf: 2, gc: 0},
        {fase: "Semifinal", gf: 2, gc: 2, penaltis: [3, 2]},
        {fase: "Final", gf: 1, gc: 1, penaltis: [2, 3]}
      ]},
    {nombre: "Maratón de fútbol sala", fecha: "2025-07-04", ronda: "Fase de grupos",
      jugadores: ["adam", "asad", "munim", "omar", "hamit", "anas", "edy", "ibra"],
      partidos: [
        {fase: "Primer partido", gf: 1, gc: 2},
        {fase: "Segundo partido", gf: 4, gc: 4},
        {fase: "Tercer partido", gf: 3, gc: 7},
        {fase: "Cuarto partido", gf: 0, gc: 3}
      ]},
    {nombre: "Torrija League - Polvorón Cup", fecha: "2025-12-26", ronda: "Cuartos",
      jugadores: ["adam", "asad", "anas", "mohitas", "iker", "ibra", "nassim", "ayoub-elh", "munim", "yago", "ayoub-mn"],
      partidos: [
        {fase: "Fase de grupos", rival: "UD Domingueros", escudo: "domingueros", gf: 2, gc: 2, penaltis: [1, 3]},
        {fase: "Fase de grupos", rival: "Castizos FC", escudo: "castizos", gf: 3, gc: 3, penaltis: "ganado", definitivo: "anas"},
        {fase: "Fase de grupos", rival: "Chavitos FC", escudo: "chavitos", gf: 5, gc: 1},
        {fase: "Cuartos", rival: "Masacre FC", escudo: "masacre", gf: 1, gc: 4}
      ]},
    {nombre: "Torrija League", fecha: "2026-07-21", ronda: "Semifinal",
      fotos: [
        ["torrija-2026/1", 1600, 1062, "Jornada 1 contra Omerta FC"],
        ["torrija-2026/2", 1600, 1062, "Jornada 1 contra Omerta FC"],
        ["torrija-2026/3", 1600, 1063, "Jornada 2 contra El Pozo VFB"],
        ["torrija-2026/4", 1200, 1600, "Jornada 3 contra Masacre FC"],
        ["torrija-2026/5", 1600, 1063, "Cuartos contra Renegados FC"],
        ["torrija-2026/6", 1600, 1063, "Cuartos contra Renegados FC"],
        ["torrija-2026/7", 1600, 1067, "Semifinal contra Los Titis"],
        ["torrija-2026/8", 1600, 1067, "Semifinal contra Los Titis"]
      ],
      jugadores: ["adam", "asad", "anas", "ibra", "reda", "munim", "hamit", "saife", "mohitas", "junior", "luchi"],
      partidos: [
        {fase: "Jornada 1", rival: "Omerta FC", escudo: "omerta", gf: 10, gc: 0, goles: {mohitas: 3, asad: 2, ibra: 2, anas: 2, junior: 1}, mvp: "mohitas"},
        {fase: "Jornada 2", rival: "El Pozo VFB", escudo: "el-pozo", gf: 6, gc: 4, goles: {junior: 2, hamit: 1, mohitas: 1, asad: 1, munim: 1}, mvp: "junior"},
        {fase: "Jornada 3", rival: "Masacre FC", escudo: "masacre", gf: 4, gc: 4, penaltis: [2, 3], goles: {asad: 3, junior: 1}, mvp: "asad"},
        {fase: "Jornada 4", rival: "Chavitos FC", escudo: "chavitos", gf: 3, gc: 3, penaltis: [2, 3], goles: {mohitas: 2, asad: 1}, mvp: "munim"},
        {fase: "Cuartos", rival: "Renegados FC", escudo: "renegados", gf: 3, gc: 0, goles: {asad: 2, ibra: 1}, mvp: "luchi"},
        {fase: "Semifinal", rival: "Los Titis", escudo: "los-titis", gf: 3, gc: 5, goles: {luchi: 2, mohitas: 1}}
      ]},
    {nombre: "Torrija League - Polvorón Cup", fecha: "2026-12-26", ronda: "Fase de grupos",
      fotos: [
        ["polvoron-2026/1", 1600, 1067, "Jornada 1 contra La Pampara FC"],
        ["polvoron-2026/2", 1179, 1572, "Jornada 1 contra La Pampara FC"],
        ["polvoron-2026/3", 1600, 1066],
        ["polvoron-2026/4", 1600, 1063],
        ["polvoron-2026/5", 1600, 1066],
        ["polvoron-2026/6", 1200, 1600]
      ],
      jugadores: ["adam", "asad", "anas", "munim", "ibra", "isma", "nassim", "saife", "risco", "junior", "sohaib"],
      partidos: [
        {fase: "Jornada 1", rival: "La Pampara FC", escudo: "la-pampara", gf: 2, gc: 3, goles: {junior: 1, nassim: 1}},
        {fase: "Jornada 2", rival: "Red Devils FC", escudo: "red-devils", gf: 1, gc: 2, goles: {isma: 1}},
        {fase: "Jornada 3", rival: "Frontón United", escudo: "fronton-united", gf: 10, gc: 7, goles: {munim: 2, nassim: 2, asad: 1, anas: 1, ibra: 1, isma: 1, risco: 1, adam: 1}}
      ]},
    {nombre: "Liga social", fecha: "2026", temporada: "26/27", ronda: null,
      fotos: [
        ["liga-26/1", 1200, 1600, "Jornada 4 contra Amazones FC"],
        ["liga-26/2", 1600, 1200, "Jornada 4 contra Amazones FC"],
        ["liga-26/3", 1600, 1273, "Jornada 5 contra Colme Leyendas"],
        ["liga-26/4", 1600, 1200, "Jornada 6 contra Finitos de Córdoba"],
        ["liga-26/5", 1600, 1288, "Jornada 6 contra Finitos de Córdoba"],
        ["liga-26/6", 1265, 1600, "Jornada 7 contra Los Jays"]
      ],
      jugadores: ["adam", "asad", "nassim", "munim", "ibra", "anas", "reda", "isma", "saife", "hamit", "mimet", "sohaib"],
      aplazadas: "las jornadas 1, 2 y 3",
      partidos: [
        {fase: "Jornada 4", rival: "Amazones FC", escudo: "amazones", gf: 4, gc: 0, goles: {nassim: 2, munim: 1, anas: 1}, mvp: "nassim"},
        {fase: "Jornada 5", rival: "Colme Leyendas", escudo: "colme-leyendas", gf: 3, gc: 2, goles: {nassim: 1, isma: 1, munim: 1}, mvp: "adam"},
        {fase: "Jornada 6", rival: "Finitos de Córdoba", escudo: "finitos", gf: 4, gc: 1, goles: {nassim: 2, munim: 1, anas: 1}, mvp: "sohaib"},
        {fase: "Jornada 7", rival: "Los Jays FC", escudo: "los-jays", gf: 4, gc: 2, goles: {nassim: 2, hamit: 1, ibra: 1}, mvp: "nassim"}
      ]}
  ],
  // Clasificación de la liga, en el orden oficial. Partidos jugados y puntos se calculan solos.
  // Cada equipo: [nombre, archivo del escudo en img/rivales o null, ganados, empatados, perdidos, goles a favor, goles en contra]
  clasificacion: {
    nombre: "Liga social", grupo: "2.ª División, Grupo 1", fecha: "2026-12-22",
    equipos: [
      ["Brasil", "brasil", 4, 1, 1, 23, 11],
      ["Satalana", null, 4, 0, 0, 15, 5],
      ["Schalke Te Meto 04", "schalke-te-meto", 3, 1, 1, 20, 13],
      ["Los Jays-Tacosino", "los-jays", 3, 0, 2, 14, 13],
      ["Gladiadores del Bar FC", "gladiadores-del-bar", 1, 3, 1, 9, 10],
      ["Shishi FC", "shishi", 1, 3, 2, 19, 21],
      ["Drink Team", "drink-team", 2, 0, 3, 14, 16],
      ["Colme Leyendas", "colme-leyendas", 2, 0, 4, 18, 25],
      ["Amazones FC", "amazones", 1, 2, 3, 9, 16],
      ["Finitos de Córdoba", "finitos", 1, 1, 3, 18, 22],
      ["Mastur Team", "mastur-team", 1, 1, 3, 13, 20]
    ]
  },
  // Plantilla actual: ids de los que siguen. El resto sale como antiguo jugador.
  actuales: ["adam", "asad", "nassim", "munim", "ibra", "anas", "reda", "isma", "saife", "hamit", "mimet", "sohaib"],
  jugadores: [
    {id: "izan", nombre: "Izan", posicion: "Portero"},
    {id: "asad", nombre: "Asad", dorsal: 56, posicion: "Central", cargo: "Presidente", foto: true},
    {id: "nassim", nombre: "Nassim", dorsal: 10, posicion: "Mediocentro", foto: true},
    {id: "rubio", nombre: "Rubio"},
    {id: "chicho", nombre: "Chicho"},
    {id: "bili", nombre: "Bili"},
    {id: "cham", nombre: "Cham"},
    {id: "primo-cham", nombre: "Primo Cham"},
    {id: "susu", nombre: "Susu"},
    {id: "matesanz", nombre: "Matesanz"},
    {id: "alex-saiz", nombre: "Álex Saiz"},
    {id: "sohaib", nombre: "Sohaib", dorsal: 7, posicion: "Defensa", foto: true},
    {id: "ayoub-elh", nombre: "Ayoub Elh"},
    {id: "mohitas", nombre: "Mohitas"},
    {id: "adam", nombre: "Adam", dorsal: 99, posicion: "Portero", foto: true},
    {id: "genderson", nombre: "Genderson"},
    {id: "adam-mt", nombre: "Adam MT"},
    {id: "ibra", nombre: "Ibra", dorsal: 45, posicion: "Extremo", foto: true},
    {id: "hamit", nombre: "Hamit", dorsal: 11, posicion: "Extremo", foto: true},
    {id: "munim", nombre: "Munim", dorsal: 12, posicion: "Lateral", foto: true},
    {id: "omar", nombre: "Omar"},
    {id: "anas", nombre: "Anas", dorsal: 9, posicion: "Delantero", foto: true},
    {id: "edy", nombre: "Edy"},
    {id: "iker", nombre: "Iker"},
    {id: "yago", nombre: "Yago"},
    {id: "ayoub-mn", nombre: "Ayoub Mn"},
    {id: "reda", nombre: "Reda", dorsal: 42, posicion: "Extremo", foto: true},
    {id: "saife", nombre: "Saife", dorsal: 6, posicion: "Mediocentro", foto: true},
    {id: "junior", nombre: "Junior", foto: true},
    {id: "luchi", nombre: "Luchi"},
    {id: "isma", nombre: "Isma", dorsal: 30, posicion: "Delantero", foto: true},
    {id: "risco", nombre: "Risco", foto: true},
    {id: "mimet", nombre: "Mimet", dorsal: 19, posicion: "Delantero", foto: true}
  ]
};
