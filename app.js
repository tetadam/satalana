{
const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const suma = (a, f) => a.reduce((t, x) => t + f(x), 0);
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const { equipo, jugadores } = DATOS;
const RONDAS = ['Fase de grupos', 'Cuartos', 'Semifinal', 'Final', 'Campeones'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
// El orden de datos.js es el orden de la web; partidos y jugadores son opcionales
const torneos = DATOS.torneos.map(t => ({ partidos: [], jugadores: [], ...t }));
const dia = fecha => { const [a, m, d] = fecha.split('-'); return `${+d} de ${MESES[m - 1]} de ${a}`; };
const cuando = t => t.temporada ? `Temporada ${t.temporada}` : dia(t.fecha);
const anio = t => t.temporada || t.fecha.slice(0, 4);
const inicio = t => t.fecha.slice(0, 4);
const nivel = t => RONDAS.indexOf(t.ronda);
const resultado = t => t.ronda === 'Final' ? 'Subcampeones' : t.ronda || 'En juego';
const partidos = torneos.flatMap(t => t.partidos.map(p => ({ ...p, torneo: t })));

// Una tanda de penaltis cuenta como empate en el balance, como en las estadísticas oficiales
const signo = p => p.gf > p.gc ? 'g' : p.gf < p.gc ? 'p' : 'e';
const NOMBRE = { g: 'Victoria', e: 'Empate', p: 'Derrota' };
const golesDe = (ps, id) => suma(ps, p => p.goles?.[id] || 0);
const mvpsDe = (ps, id) => ps.filter(p => p.mvp === id).length;
const conGoleadores = t => t.partidos.some(p => p.goles);
const conMvp = t => t.partidos.some(p => p.mvp);
const balance = ps => Object.fromEntries(['g', 'e', 'p'].map(k => [k, ps.filter(p => signo(p) === k).length]));

const fichas = jugadores.map(j => {
  const hist = torneos.filter(t => t.jugadores.includes(j.id)).map(t => ({ t, goles: golesDe(t.partidos, j.id), mvp: mvpsDe(t.partidos, j.id) }));
  const anios = hist.map(h => inicio(h.t));
  return { ...j, hist, torneos: hist.length, goles: suma(hist, h => h.goles), mvp: suma(hist, h => h.mvp), activo: DATOS.actuales.includes(j.id), etapa: anios[0] === anios.at(-1) ? anios[0] : `${anios[0]} a ${anios.at(-1)}` };
});
const porId = Object.fromEntries(fichas.map(f => [f.id, f]));
const papel = j => j.cargo && j.posicion ? `${j.cargo} y ${j.posicion.toLowerCase()}` : j.cargo || j.posicion || '';
// De la portería al ataque; sin posición, al final
const LINEAS = ['Portero', 'Defensa', 'Central', 'Lateral', 'Mediocentro', 'Extremo', 'Delantero'];
const linea = j => (LINEAS.indexOf(j.posicion) + 1) || 99;
// Los antiguos llevan la primera camiseta, vista de frente; los actuales, la oficial de espaldas con nombre
// y dorsal (o una estrella si no se sabe el dorsal)
const camiseta = j => !j.activo ? `<svg viewBox="0 0 200 220" aria-hidden="true"${j.posicion === 'Portero' ? ' class="portero"' : ''}><use href="#antigua"/></svg>` : `<svg viewBox="0 0 200 220" aria-hidden="true"${j.posicion === 'Portero' ? ' class="portero"' : ''}><use href="#camiseta"/><text class="nom" x="100" y="72" text-anchor="middle" style="font-size:${Math.min(26, 185 / j.nombre.length)}px">${esc(j.nombre.toUpperCase())}</text>${j.dorsal != null ? `<text class="num" x="100" y="152" text-anchor="middle">${esc(j.dorsal)}</text>` : '<path class="estrella" d="m100 90 9 27h28l-23 17 9 27-23-17-23 17 9-27-23-17h28Z"/>'}</svg>`;

// Portada
document.querySelectorAll('[data-equipo]').forEach(e => e.textContent = equipo.nombre);
$('#aviso').hidden = !DATOS.ejemplo;
const veces = r => torneos.filter(t => nivel(t) >= RONDAS.indexOf(r)).length;
$('#resumen').textContent = `Nuestra historia desde ${torneos[0].fecha.slice(0, 4)}, torneo a torneo.`;
const goles = suma(partidos, p => p.gf);
$('#cifras').innerHTML = [['Competiciones', torneos.length], [veces('Campeones') === 1 ? 'Título' : 'Títulos', veces('Campeones')], [veces('Final') === 1 ? 'Final' : 'Finales', veces('Final')], ['Jugadores', jugadores.length], ['Goles', goles]]
  .filter(c => c[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

$('#cinta').innerHTML = `<span>${'<b>Satalana somos todos</b><i>★</i>'.repeat(6)}</span>`.repeat(2);

// Próximo partido: cuenta atrás hasta la hora de Madrid, se mire desde donde se mire
const prox = DATOS.proximo;
if (prox) {
  const utc = new Date(`${prox.fecha}T${prox.hora}:00Z`);
  const enMadrid = new Date(utc.toLocaleString('sv-SE', { timeZone: 'Europe/Madrid' }).replace(' ', 'T') + 'Z');
  const empieza = 2 * utc - enMadrid, DURA = 2 * 3600e3, caja = $('#proximo');
  const semana = utc.toLocaleDateString('es-ES', { weekday: 'long', timeZone: 'UTC' });
  const [, mes, d] = prox.fecha.split('-');
  const escudo = prox.escudo ? `<img src="img/rivales/${esc(prox.escudo)}.webp" width="192" height="192" alt="">` : '';
  caja.innerHTML = `<div class="cita"><span class="escudos" aria-hidden="true"><img src="img/leon.webp" width="712" height="750" alt="">${escudo}</span>
    <p><small>Próximo partido, ${esc(prox.torneo)}</small><b>${prox.rival ? `Satalana - ${esc(prox.rival)}` : 'Satalana'}</b><time datetime="${new Date(empieza).toISOString()}">${semana.replace(/^./, c => c.toUpperCase())} ${+d} de ${MESES[mes - 1]}, ${esc(prox.hora)}</time></p></div>
    <div class="reloj" role="timer"></div>`;
  const reloj = caja.querySelector('.reloj');
  let cada;
  const tic = () => {
    const falta = empieza - Date.now();
    caja.hidden = falta <= -DURA;
    if (caja.hidden) return clearInterval(cada);
    if (falta <= 0) { reloj.innerHTML = '<strong>¡En juego!</strong>'; return; }
    const s = Math.ceil(falta / 1000);
    const partes = [[Math.floor(s / 86400), 'día', 'días'], [Math.floor(s / 3600) % 24, 'hora', 'horas'], [Math.floor(s / 60) % 60, 'min', 'min'], [s % 60, 'seg', 'seg']];
    reloj.innerHTML = partes.map(([n, uno, varios], i) => `<span><b>${i ? String(n).padStart(2, '0') : n}</b>${n === 1 ? uno : varios}</span>`).join('');
  };
  tic();
  cada = setInterval(tic, 1000);
}

// Torneos
const nombre = id => porId[id]?.nombre || id;
const equipoEnMarcador = (img, texto) => `<div class="equipo">${img}<b>${esc(texto)}</b></div>`;
const escudoVacio = '<svg viewBox="0 0 60 68" aria-hidden="true"><use href="#vacio"/></svg>';
const nuestro = equipoEnMarcador('<img src="img/leon.webp" width="712" height="750" alt="">', 'Satalana');
// Marcador de un partido, siempre con Satalana a la izquierda; sin escudo o sin rival conocido, sale un escudo vacío
function marcador(p) {
  const s = signo(p), tanda = typeof p.penaltis === 'string' ? `${p.penaltis} en penaltis` : p.penaltis && `${p.penaltis[0] > p.penaltis[1] ? 'ganado' : 'perdido'} ${p.penaltis.join('-')} en penaltis`;
  const autores = Object.entries(p.goles || {}).map(([id, n]) => nombre(id) + (n > 1 ? ` (${n})` : '')).join(', ');
  const suyo = p.escudo ? `<img src="img/rivales/${esc(p.escudo)}.webp" width="192" height="192" loading="lazy" alt="">` : escudoVacio;
  return `<li class="partido"><p class="fase">${esc(p.fase)}</p>
    <div class="cruce">${nuestro}<div class="tanteo"><b>${esc(p.gf)}-${esc(p.gc)}</b><span class="${s}">${NOMBRE[s]}</span></div>${equipoEnMarcador(suyo, p.rival || 'Rival')}</div>
    ${tanda || p.porConfirmar ? `<p class="fase">${esc([tanda, p.porConfirmar && 'marcador provisional'].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase()))}</p>` : ''}
    ${autores || p.mvp || p.definitivo ? `<p class="autores">${p.definitivo ? `<span><strong>Penalti definitivo:</strong> ${esc(nombre(p.definitivo))}</span>` : ''}${autores ? `<span><strong>Goles:</strong> ${esc(autores)}</span>` : ''}${p.mvp ? `<span><strong>MVP:</strong> ${esc(nombre(p.mvp))}</span>` : ''}</p>` : ''}</li>`;
}
function detalle(t) {
  const b = balance(t.partidos);
  const quienes = t.jugadores.filter(id => porId[id]).map(id => ({ j: porId[id], g: golesDe(t.partidos, id), m: mvpsDe(t.partidos, id) })).sort((x, y) => y.g - x.g || y.m - x.m);
  return `${t.partidos.length ? `<p>${plural(b.g, 'victoria', 'victorias')}, ${plural(b.e, 'empate', 'empates')} y ${plural(b.p, 'derrota', 'derrotas')}. ${suma(t.partidos, p => p.gf)} goles a favor y ${suma(t.partidos, p => p.gc)} en contra.${t.aplazadas ? ` Aplazadas: ${esc(t.aplazadas)}.` : ''}</p>
    <h3>Partidos</h3><ul class="partidos">${t.partidos.map(marcador).join('')}</ul>` : ''}
    ${quienes.length ? `<h3>Jugadores</h3><ul>${quienes.map(({ j, g, m }) => `<li><button class="enlace" data-j="${esc(j.id)}"><span>${esc(j.nombre)}</span><span>${[papel(j), g && plural(g, 'gol', 'goles'), m && `${m} MVP`].filter(Boolean).map(esc).join(', ')}</span></button></li>`).join('')}</ul>` : ''}`;
}
// El mejor resultado (el más reciente, si hay varios iguales) se destaca
const destacado = torneos.reduce((m, t) => nivel(t) >= nivel(m) ? t : m, torneos[0]);
$('#recorrido').innerHTML = torneos.map((t, i) => {
  const n = nivel(t), cuantos = t.jugadores.length;
  return `<li style="--i:${i}" class="${t === destacado ? 'top' : n < 0 ? 'vivo' : ''}">
    <p class="cuando">${esc(cuando(t))}</p><h3>${esc(t.nombre)}</h3>
    <strong>${esc(resultado(t))}</strong>
    ${n < 0 ? '' : `<div class="camino" style="--p:${n * 25}%" aria-hidden="true">${RONDAS.map((r, k) => `<i class="${k < n ? 'si' : k === n ? 'fin' : ''}"></i>`).join('')}</div><p class="extremos" aria-hidden="true"><span>Grupos</span><span>Título</span></p>`}
    ${t.partidos.length || cuantos ? `<button data-t="${i}">${t.partidos.length ? 'Ver partidos y jugadores' : `Ver los ${cuantos} jugadores`}</button>` : ''}</li>`;
}).join('');
// Resultados, del torneo más reciente al más antiguo
$('#listaResultados').innerHTML = torneos.filter(t => t.partidos.length).reverse().map(t => `<section class="bloque" aria-label="${esc(t.nombre)} ${esc(anio(t))}">
  <h3>${esc(t.nombre)} <span>${esc(anio(t))}</span></h3><p>${esc(resultado(t))}${t.aplazadas ? `. Aplazadas: ${esc(t.aplazadas)}` : ''}</p>
  <ul class="partidos">${t.partidos.map(marcador).join('')}</ul></section>`).join('');
// Fotos, del torneo más reciente al más antiguo; la sección no sale mientras no haya ninguna
const fotos = torneos.filter(t => t.fotos?.length).reverse().flatMap(t => t.fotos.map(([archivo, ancho, alto, texto]) => ({ archivo, ancho, alto, t, texto: texto || `${t.nombre} ${anio(t)}` })));
$('#fotos').hidden = !fotos.length;
$('#galeria').innerHTML = [...new Set(fotos.map(f => f.t))].map(t => `<section class="bloque" aria-label="Fotos de ${esc(t.nombre)} ${esc(anio(t))}">
  <h3>${esc(t.nombre)} <span>${esc(anio(t))}</span></h3>
  <div class="mosaico">${fotos.map((f, i) => f.t === t ? `<button data-foto="${i}" style="--r:${(f.ancho / f.alto).toFixed(3)}"><img src="img/fotos/${esc(f.archivo)}-m.webp" width="${f.ancho}" height="${f.alto}" loading="lazy" alt="${esc(f.texto)}"></button>` : '').join('')}</div></section>`).join('');
let fotoActual = 0;
function verFoto(i) {
  fotoActual = (i + fotos.length) % fotos.length;
  const f = fotos[fotoActual], v = $('#visor');
  v.querySelector('img').src = `img/fotos/${f.archivo}.webp`;
  v.querySelector('img').alt = v.querySelector('p').textContent = f.texto;
  if (!v.open) v.showModal();
}
$('#visor').addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) verFoto(fotoActual + d); });
// Clasificación de la liga: se omite si datos.js no la trae
const liga = DATOS.clasificacion;
$('#liga').hidden = $('#puesto').hidden = !liga;
if (liga) {
  const filas = liga.equipos.map(([nombre, escudo, g, e, p, gf, gc], i) => ({ puesto: i + 1, nombre, escudo, g, e, p, gf, gc, j: g + e + p, pts: 3 * g + e, propio: nombre.toUpperCase() === equipo.nombre }));
  const yo = filas.find(f => f.propio), lider = filas[0], puntos = n => plural(n, 'punto', 'puntos');
  if (yo) {
    const menos = lider.j - yo.j;
    $('#puesto').innerHTML = `<b>${yo.puesto}.º</b><span>en la ${esc(liga.nombre)}, con ${puntos(yo.pts)}</span>`;
    $('#ligaResumen').textContent = yo === lider ? `Vamos primeros, con ${puntos(yo.pts)}.` : `Vamos ${yo.puesto}.º, ${yo.pts === lider.pts ? 'empatados a puntos con el líder' : `a ${puntos(lider.pts - yo.pts)} del líder`}${menos > 0 ? ` y con ${plural(menos, 'partido', 'partidos')} menos` : ''}.`;
  } else $('#puesto').hidden = true;
  $('#ligaTabla').innerHTML = `<caption>${esc(liga.nombre)}, ${esc(liga.grupo)}</caption>
    <thead><tr><th><abbr title="Puesto">#</abbr></th><th>Equipo</th>${[['Jugados', 'J'], ['Ganados', 'G'], ['Empatados', 'E'], ['Perdidos', 'P'], ['Goles a favor', 'GF'], ['Goles en contra', 'GC'], ['Puntos', 'Pts']].map(([t, c]) => `<th${c.length === 2 ? ' class="ancha"' : ''}><abbr title="${t}">${c}</abbr></th>`).join('')}</tr></thead>
    <tbody>${filas.map(f => `<tr${f.propio ? ' class="propio"' : ''}><td>${f.puesto}</td><td><span>${f.propio ? '<img src="img/leon.webp" width="712" height="750" alt="">' : f.escudo ? `<img src="img/rivales/${esc(f.escudo)}.webp" width="192" height="192" loading="lazy" alt="">` : escudoVacio}${esc(f.nombre)}</span></td><td>${f.j}</td><td>${f.g}</td><td>${f.e}</td><td>${f.p}</td><td class="ancha">${f.gf}</td><td class="ancha">${f.gc}</td><td><b>${f.pts}</b></td></tr>`).join('')}</tbody>`;
  $('#ligaFecha').textContent = `Actualizada el ${dia(liga.fecha)}.`;
}
function abrirTorneo(t) {
  $('#ficha').innerHTML = `<h3 id="fichaNombre">${esc(t.nombre)}</h3><p>${esc(cuando(t))}. ${esc(resultado(t))}.</p>${detalle(t)}<button id="cerrar">Cerrar</button>`;
  abrir();
}
function abrir() { if (!$('#ficha').open) $('#ficha').showModal(); $('#ficha').scrollTop = 0; }

// Plantilla
let filtro = 'actuales';
const sinTildes = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
function pintarPlantilla() {
  const q = sinTildes($('#buscar').value.trim());
  document.querySelectorAll('#estado button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === filtro));
  const lista = fichas.filter(j => (filtro === 'todos' || j.activo === (filtro === 'actuales')) && sinTildes(j.nombre).includes(q))
    .sort((a, b) => b.activo - a.activo || linea(a) - linea(b) || b.torneos - a.torneos);
  $('#jugadores').innerHTML = lista.map((j, i) => `<button class="jug" style="--i:${Math.min(i, 11)}" data-j="${esc(j.id)}">${cromo(j)}</button>`).join('') || '<p>No hay ningún jugador con ese nombre en este grupo.</p>';
}
// Cromo: por delante, foto (o camiseta) y totales; por detrás, el historial torneo a torneo
const conDatos = (j, f) => j.hist.some(h => f(h.t));
function cromo(j) {
  const datos = [['Torneos', j.torneos], conDatos(j, conGoleadores) && ['Goles', j.goles], conDatos(j, conMvp) && ['MVP', j.mvp]].filter(Boolean);
  if (datos.length < 3) datos.push(['Años', j.etapa.replace(/20(..) a 20/, '$1-')]);
  return `<span class="cromo${j.foto ? '' : ' sinfoto'}">${j.foto ? `<img class="cara" src="img/cromos/${esc(j.id)}.webp" width="640" height="896" loading="lazy" alt="">` : camiseta(j)}
    ${j.activo && j.dorsal != null ? `<span class="dorsal">${esc(j.dorsal)}</span>` : ''}<img class="sello" src="img/leon.webp" width="712" height="750" alt="">
    <span class="placa"><b style="--largo:${Math.max(6, j.nombre.length)}">${esc(j.nombre)}</b><small>${esc(papel(j) || (j.activo ? 'Jugador' : 'Antiguo jugador'))}</small>
    <span class="datos">${datos.map(([k, v]) => `<span><i>${esc(v)}</i> ${k}</span>`).join('')}</span></span><span class="brillo"></span></span>`;
}
function reverso(j) {
  const goles = conDatos(j, conGoleadores), mvps = conDatos(j, conMvp), n = x => `<td>${x}</td>`;
  const guion = j.hist.some(h => (goles && !conGoleadores(h.t)) || (mvps && !conMvp(h.t)));
  return `<div class="cromo dorso"><h3 id="cromoNombre">${esc(j.nombre)}</h3><p>${j.activo ? 'En la plantilla actual' : 'Antiguo jugador'}, ${esc(j.etapa)}</p>
    <table><thead><tr><th>Torneo</th>${goles ? '<th>Goles</th>' : ''}${mvps ? '<th>MVP</th>' : ''}</tr></thead><tbody>
    ${j.hist.map(({ t, goles: g, mvp }) => `<tr><td>${esc(t.nombre.split(' - ').at(-1))}<small>${esc(anio(t))}, ${esc(resultado(t).toLowerCase())}</small></td>${goles ? n(conGoleadores(t) ? g : '–') : ''}${mvps ? n(conMvp(t) ? mvp : '–') : ''}</tr>`).join('')}
    ${goles || mvps ? `<tr><th>Total</th>${goles ? `<th>${j.goles}</th>` : ''}${mvps ? `<th>${j.mvp}</th>` : ''}</tr>` : ''}</tbody></table>
    <p class="pieCromo">${guion ? 'Un guion (–) indica que no tenemos ese dato. ' : ''}Cromo ${fichas.indexOf(j) + 1} de ${fichas.length}</p></div>`;
}
function girar(si) {
  $('#album .giro').classList.toggle('vuelta', si);
  const [frente, dorso] = $('#album .giro').children, v = $('#album .giro').classList.contains('vuelta');
  frente.inert = v; dorso.inert = !v;
  $('#girar').textContent = v ? 'Ver la foto' : 'Dar la vuelta';
}
function abrirFicha(id) {
  const j = porId[id];
  $('#album').innerHTML = `<div class="escena"><div class="giro"><div class="lado">${cromo(j)}</div><div class="lado atras">${reverso(j)}</div></div></div>
    <div class="mandos"><button id="girar">Dar la vuelta</button><button id="guardar">Cerrar</button></div>`;
  girar(false);
  if (!$('#album').open) $('#album').showModal();
}

// Estadísticas
const fieles = [...fichas].sort((a, b) => b.torneos - a.torneos).filter(f => f.torneos > 2);
$('#fieles').innerHTML = fieles.map(f => `<li><button class="fiel" data-j="${esc(f.id)}"><span>${esc(f.nombre)}</span><i><b style="--w:${100 * f.torneos / torneos.length}%">${f.torneos}</b></i></button></li>`).join('');
$('#conPartidos').hidden = !partidos.length;
$('#conGoles').hidden = !partidos.some(p => p.goles);
const total = balance(partidos);
const lista = xs => xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}` : xs[0];
const huecos = torneos.filter(t => !t.partidos.length).map(t => `${t.nombre} de ${anio(t)}`);
const dudosos = partidos.filter(p => p.porConfirmar).map(p => `${p.gf}-${p.gc} contra ${p.rival || 'rival sin apuntar'}`);
const avisos = [huecos.length && `Faltan por apuntar: ${lista(huecos)}.`, dudosos.length && `Marcador provisional: ${lista(dudosos)}.`, partidos.some(p => p.penaltis) && 'Los partidos decididos en penaltis cuentan como empate.'].filter(Boolean).map(esc).join(' ');
$('#balance').innerHTML = partidos.length ? ['barra', 'ley'].map(c => `<div class="${c}">${['g', 'e', 'p'].filter(k => total[k]).map(k => `<span${c === 'barra' ? ` class="${k}"` : ''} style="flex:${total[k]} 1 0">${c === 'barra' ? total[k] : { g: 'Victorias', e: 'Empates', p: 'Derrotas' }[k]}</span>`).join('')}</div>`).join('') + `<p class="intro">${partidos.length} partidos, ${suma(partidos, p => p.gf)} goles a favor y ${suma(partidos, p => p.gc)} en contra.</p><p class="nota">${avisos}</p>` : '';
// Récords: si hay empate salen todos los que comparten la marca; con un solo líder, sale su foto
const maximo = (xs, f) => { const m = Math.max(0, ...xs.map(f)); return { n: m, quienes: m ? xs.filter(x => f(x) === m) : [] }; };
const nombres = xs => lista([...new Set(xs)]);
const donde = t => `${t.nombre.split(' - ').at(-1)} ${anio(t)}`;
const siguientes = k => fichas.filter(f => f[k] && f[k] < maximo(fichas, x => x[k]).n).sort((a, b) => b[k] - a[k]).slice(0, 2).map(f => `${f.nombre} (${f[k]})`);
function marca(clase, titulo, k, unidad, texto) {
  const { n, quienes } = maximo(fichas, f => f[k]);
  if (!n) return '';
  const solo = quienes.length === 1 && quienes[0], foto = solo?.foto && clase !== 'fiel7';
  const dentro = `${foto ? `<img src="img/cromos/${esc(solo.id)}.webp" width="640" height="896" loading="lazy" alt="">` : ''}<small>${titulo}</small><b>${n} <i>${unidad(n)}</i></b><strong>${esc(nombres(quienes.map(f => f.nombre)))}</strong>${texto ? `<span>${esc(texto(n))}</span>` : ''}`;
  return solo ? `<button class="marca-r ${clase}${foto ? ' confoto' : ''}" data-j="${esc(solo.id)}">${dentro}</button>` : `<div class="marca-r ${clase}">${dentro}</div>`;
}
const goleada = partidos.filter(p => p.gf > p.gc).sort((a, b) => (b.gf - b.gc) - (a.gf - a.gc) || b.gf - a.gf)[0];
const segundos = siguientes('goles');
$('#marcas').innerHTML = marca('gol', 'Máximo goleador', 'goles', n => n === 1 ? 'gol' : 'goles', segundos.length && (() => `Le siguen ${lista(segundos)}`))
  + marca('mejor', 'Más veces MVP', 'mvp', () => 'MVP')
  + marca('fiel7', 'Más torneos jugados', 'torneos', n => n === 1 ? 'torneo' : 'torneos', n => n === torneos.length ? 'No se ha perdido ninguno' : `De ${torneos.length} en total`)
  + (goleada ? `<div class="marca-r paliza"><small>Mayor goleada</small><div><img src="img/leon.webp" width="712" height="750" loading="lazy" alt=""><b>${goleada.gf}-${goleada.gc}</b>${goleada.escudo ? `<img src="img/rivales/${esc(goleada.escudo)}.webp" width="192" height="192" loading="lazy" alt="">` : escudoVacio}</div><strong>${goleada.rival ? `Contra ${esc(goleada.rival)}` : 'Satalana'}</strong><span>${esc(donde(goleada.torneo))}</span></div>` : '');
// La racha se cuenta dentro de cada competición, porque la liga se juega a la vez que otros torneos
let racha = { n: 0 };
for (const t of torneos) { let n = 0; for (const p of t.partidos) { n = p.gf > p.gc ? n + 1 : 0; if (n > racha.n) racha = { n, t }; } }
const enTorneo = maximo(fichas.flatMap(j => j.hist.map(h => ({ j, ...h }))), x => x.goles);
const enPartido = maximo(partidos.flatMap(p => Object.entries(p.goles || {}).map(([id, n]) => ({ id, n }))), x => x.n);
const locura = maximo(partidos, p => p.gf + p.gc);
const mejor = Math.max(...torneos.map(nivel));
$('#records').innerHTML = [['Mejor resultado', mejor >= 0 && `${resultado({ ronda: RONDAS[mejor] })}`, torneos.filter(t => nivel(t) === mejor).map(donde)],
  ['Más goles en un torneo', enTorneo.n && `${nombres(enTorneo.quienes.map(x => x.j.nombre))} (${enTorneo.n})`, enTorneo.quienes.map(x => donde(x.t))],
  ['Más goles en un partido', enPartido.n && `${nombres(enPartido.quienes.map(x => nombre(x.id)))} (${enPartido.n})`],
  ['Victorias seguidas', racha.n > 1 && `${racha.n}`, racha.t && [donde(racha.t)]],
  ['Partido con más goles', locura.n && nombres(locura.quienes.map(p => `${p.gf}-${p.gc}${p.rival ? ` contra ${p.rival}` : ''}`)), locura.quienes.map(p => donde(p.torneo))]]
  .filter(r => r[1]).map(([k, v, d]) => `<div><dt>${k}</dt><dd>${esc(v)}${d?.length ? `<small>${esc(nombres(d))}</small>` : ''}</dd></div>`).join('');
const conG = partidos.filter(p => p.goles).length, conM = partidos.filter(p => p.mvp).length;
$('#recordsNota').textContent = conG < partidos.length || conM < partidos.length ? `De los ${partidos.length} partidos, tenemos los goleadores de ${conG} y el MVP de ${conM}. Los récords de jugadores salen de esos.` : '';
$('#conRecords').hidden = !partidos.length;

const COLS = [['nombre', 'Jugador'], ['torneos', 'Torneos'], ['goles', 'Goles'], ['mvp', 'MVP']];
const apuntados = torneos.filter(conGoleadores);
$('#cuales').textContent = `Con los ${partidos.filter(p => p.goles).length} partidos de los que tenemos goleadores: ${lista(apuntados.map(t => `${t.nombre} ${anio(t)}`))}. Pulsa una cabecera para ordenar.`;
let orden = 'goles', sentido = -1;
$('#tabla thead').innerHTML = `<tr>${COLS.map(([k, n]) => `<th data-k="${k}"><button data-o="${k}">${n}</button></th>`).join('')}</tr>`;
function pintarTabla() {
  document.querySelectorAll('#tabla th').forEach(th => th.dataset.k === orden ? th.setAttribute('aria-sort', sentido < 0 ? 'descending' : 'ascending') : th.removeAttribute('aria-sort'));
  const cmp = (a, b) => orden === 'nombre' ? a.nombre.localeCompare(b.nombre, 'es', { numeric: true }) : a[orden] - b[orden];
  $('#tabla tbody').innerHTML = fichas.filter(f => f.goles || f.mvp).sort((a, b) => sentido * cmp(a, b) || b.goles - a.goles || b.mvp - a.mvp)
    .map(j => `<tr><td><button class="enlace" data-j="${esc(j.id)}"><span>${esc(j.nombre)}</span></button></td><td>${j.torneos}</td><td>${j.goles}</td><td>${j.mvp}</td></tr>`).join('');
}

// Las secciones aparecen solas cuando datos.js tiene con qué llenarlas
for (const [id, hay] of [['resultados', partidos.length], ['plantilla', jugadores.length], ['fotos', fotos.length], ['estadisticas', fieles.length || partidos.length]])
  if (!hay) { $('#' + id).hidden = true; $(`.enlaces [href="#${id}"]`).hidden = true; }

document.addEventListener('click', e => {
  if (e.target.id === 'visor') return e.target.close();
  if (e.target.id === 'ficha' || e.target.id === 'cerrar') return $('#ficha').close();
  if (e.target.id === 'album' || e.target.id === 'guardar') return $('#album').close();
  if (e.target.id === 'girar' || e.target.closest('#album .giro')) return girar();
  const d = e.target.closest('button')?.dataset;
  if (!d) return;
  if (d.foto) verFoto(+d.foto);
  if (d.v) +d.v ? verFoto(fotoActual + +d.v) : $('#visor').close();
  if (d.f) { filtro = d.f; $('#jugadores').classList.remove('quieto'); pintarPlantilla(); }
  if (d.t) abrirTorneo(torneos[d.t]);
  if (d.j) abrirFicha(d.j);
  if (d.o) { sentido = d.o === orden ? -sentido : d.o === 'nombre' ? 1 : -1; orden = d.o; pintarTabla(); }
});
$('#buscar').addEventListener('input', () => { $('#jugadores').classList.add('quieto'); pintarPlantilla(); });

// Al publicarse una versión nueva, se conserva lo que el visitante tenía elegido
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ filtro, q: $('#buscar').value }));
function iniciar(d) {
  if (d?.filtro) { filtro = d.filtro; $('#buscar').value = d.q || ''; }
  pintarPlantilla(); pintarTabla();
}
hot?.ready ? hot.ready(iniciar) : iniciar(hot?.data);

// Movimiento
const raiz = document.documentElement;
if (raiz.classList.contains('mov')) {
  // El título entra letra a letra (el lector de pantalla lee el nombre entero)
  const h1 = $('h1');
  h1.setAttribute('aria-label', equipo.nombre);
  h1.innerHTML = [...equipo.nombre].map((l, i) => `<span aria-hidden="true" style="--i:${i}">${esc(l)}</span>`).join('');

  // Cada bloque aparece al llegar a él, una sola vez
  const contar = dd => {
    const fin = +dd.textContent, t0 = performance.now();
    const paso = t => { const p = Math.min(1, (t - t0) / 1100); dd.textContent = Math.round(fin * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  };
  const vista = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    vista.unobserve(e.target);
    e.target.classList.add('ve');
    if (e.target.id === 'cifras') e.target.querySelectorAll('dd').forEach(contar);
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('h2, .intro, .tarjeta, .origen > article, .bloque > h3, #listaResultados .partido, #recorrido > li, .filtros, #jugadores, #marcas > *, #fieles > li, figure, .apoyos li, #cifras').forEach(e => { e.classList.add('sube'); vista.observe(e); });

  // Capas que se mueven con la página: el león, el lema y la barra de avance
  const lema = $('.lema'), tarjetas = [...document.querySelectorAll('#recorrido > li')];
  let pedido = 0;
  const mover = () => {
    pedido = 0;
    const alto = innerHeight, y = scrollY;
    raiz.style.setProperty('--avance', y / Math.max(1, raiz.scrollHeight - alto));
    if (y < alto * 1.2) raiz.style.setProperty('--y', y / alto);
    const r = lema.getBoundingClientRect();
    if (r.top < alto && r.bottom > 0) lema.style.setProperty('--l', Math.max(0, Math.min(1, (alto - r.top) / Math.min(alto * .75, r.height + 40))));
    // En el móvil las tarjetas se apilan: la de debajo se encoge cuando la siguiente la tapa
    if (innerWidth <= 640) tarjetas.forEach((t, i) => {
      const s = tarjetas[i + 1];
      if (!s) return;
      const tapa = 1 - Math.max(0, Math.min(1, (s.getBoundingClientRect().top - t.getBoundingClientRect().top) / t.offsetHeight));
      t.style.setProperty('--tapa', tapa.toFixed(3));
    });
  };
  addEventListener('scroll', () => { pedido ||= requestAnimationFrame(mover); }, { passive: true });
  addEventListener('resize', mover);
  mover();

  // Con ratón, las tarjetas y los carteles se inclinan hacia el puntero
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) document.addEventListener('pointermove', e => {
    const c = e.target.closest('#recorrido > li, .percha, .jug, .escena');
    document.querySelectorAll('[data-inclina]').forEach(x => { if (x !== c) { x.removeAttribute('data-inclina'); x.style.removeProperty('--rx'); x.style.removeProperty('--ry'); } });
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.dataset.inclina = '';
    c.style.setProperty('--px', `${(e.clientX - r.left) / r.width * 100}%`);
    c.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 10}deg`);
    c.style.setProperty('--rx', `${(.5 - (e.clientY - r.top) / r.height) * 10}deg`);
  });
}
window.movimientoListo = true;

// El menú marca la sección en la que estás
const enlaces = [...document.querySelectorAll('.enlaces a')];
if ('IntersectionObserver' in window) {
  const donde = new IntersectionObserver(es => es.forEach(e => {
    const a = enlaces.find(x => x.hash === '#' + e.target.id);
    if (a) e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  }), { rootMargin: '-50% 0px -50% 0px' });
  document.querySelectorAll('main > section[id]').forEach(x => donde.observe(x));
}
}
