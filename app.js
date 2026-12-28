{
const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const suma = (a, f) => a.reduce((t, x) => t + f(x), 0);
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const { equipo, jugadores } = DATOS;
const RONDAS = ['Fase de grupos', 'Cuartos', 'Semifinal', 'Final', 'Campeones'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
// El orden de datos.js es el orden de la web; partidos y jugadores son opcionales
const torneos = DATOS.torneos.map(t => ({ partidos: [], jugadores: {}, ...t }));
const cuando = t => { if (t.temporada) return `Temporada ${t.temporada}`; const [a, m, d] = t.fecha.split('-'); return `${+d} de ${MESES[m - 1]} de ${a}`; };
const anio = t => t.temporada || t.fecha.slice(0, 4);
const nivel = t => RONDAS.indexOf(t.ronda);
const resultado = t => t.ronda === 'Final' ? 'Subcampeones' : t.ronda || 'En juego';
const partidos = torneos.flatMap(t => t.partidos.map(p => ({ ...p, torneo: t })));

// Una tanda de penaltis cuenta como empate en el balance, como en las estadísticas oficiales
const signo = p => p.gf > p.gc ? 'g' : p.gf < p.gc ? 'p' : 'e';
const NOMBRE = { g: 'Victoria', e: 'Empate', p: 'Derrota' };
const balance = ps => Object.fromEntries(['g', 'e', 'p'].map(k => [k, ps.filter(p => signo(p) === k).length]));

const fichas = jugadores.map(j => {
  const hist = torneos.filter(t => t.jugadores[j.id]).map(t => ({ t, n: t.jugadores[j.id] }));
  const [pj, goles, asist] = [0, 1, 2].map(i => suma(hist, h => h.n[i]));
  return { ...j, hist, torneos: hist.length, pj, goles, asist, media: pj ? goles / pj : 0 };
});
const porId = Object.fromEntries(fichas.map(f => [f.id, f]));
const activo = j => j.hasta == null;
const etapa = j => !j.desde ? (activo(j) ? 'En el equipo' : 'Antiguo jugador') : activo(j) ? `Desde ${j.desde}` : j.desde === j.hasta ? `${j.desde}` : `${j.desde} a ${j.hasta}`;
const camiseta = j => `<svg viewBox="0 0 200 220" aria-hidden="true"${activo(j) ? '' : ' class="ex"'}><use href="#camiseta"/><text class="num" x="100" y="145" text-anchor="middle">${esc(j.dorsal ?? '')}</text></svg>`;

// Portada
document.querySelectorAll('[data-equipo]').forEach(e => e.textContent = equipo.nombre);
$('#aviso').hidden = !DATOS.ejemplo;
const veces = r => torneos.filter(t => nivel(t) >= RONDAS.indexOf(r)).length;
$('#resumen').textContent = `Nuestra historia desde ${torneos[0].fecha.slice(0, 4)}, torneo a torneo.`;
const goles = suma(partidos, p => p.gf);
$('#cifras').innerHTML = [['Competiciones', torneos.length], [veces('Campeones') === 1 ? 'Título' : 'Títulos', veces('Campeones')], [veces('Final') === 1 ? 'Final' : 'Finales', veces('Final')], ['Jugadores', jugadores.length], ['Goles', goles]]
  .filter(c => c[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

// Torneos
function detalle(t) {
  const b = balance(t.partidos);
  const quienes = Object.keys(t.jugadores).filter(id => porId[id]).sort((x, y) => t.jugadores[y][1] - t.jugadores[x][1] || t.jugadores[y][2] - t.jugadores[x][2]);
  const nada = '<p>Sin datos de este torneo.</p>';
  return `<p>${t.partidos.length ? `${plural(b.g, 'victoria', 'victorias')}, ${plural(b.e, 'empate', 'empates')} y ${plural(b.p, 'derrota', 'derrotas')}. ${suma(t.partidos, p => p.gf)} goles a favor y ${suma(t.partidos, p => p.gc)} en contra.` : ''}</p><div class="detalle">
    <div><h3>Partidos</h3>${t.partidos.length ? `<ul>${t.partidos.map(p => `<li class="partido"><span>${esc(p.rival)}<small>${esc(p.fase)}${p.penaltis ? `, ${p.penaltis.map(esc).join('-')} en penaltis` : ''}</small></span><b>${esc(p.gf)}-${esc(p.gc)}</b><span class="${signo(p)}">${NOMBRE[signo(p)]}</span></li>`).join('')}</ul>` : nada}</div>
    <div><h3>Convocados</h3>${quienes.length ? `<ul>${quienes.map(id => { const [, g, a] = t.jugadores[id]; return `<li><button class="enlace" data-j="${esc(id)}"><span>${esc(porId[id].nombre)}</span><span>${[g && plural(g, 'gol', 'goles'), a && plural(a, 'asistencia', 'asistencias')].filter(Boolean).join(', ')}</span></button></li>`; }).join('')}</ul>` : nada}</div></div>`;
}
// El mejor resultado (el más reciente, si hay varios iguales) se destaca
const destacado = torneos.reduce((m, t) => nivel(t) >= nivel(m) ? t : m, torneos[0]);
$('#recorrido').innerHTML = torneos.map((t, i) => {
  const n = nivel(t), datos = t.partidos.length || Object.keys(t.jugadores).length;
  return `<li class="${t === destacado ? 'top' : n < 0 ? 'vivo' : ''}">
    <p class="cuando">${esc(cuando(t))}</p><h3>${esc(t.nombre)}</h3>
    <strong>${esc(resultado(t))}</strong>
    ${n < 0 ? '' : `<div class="camino" style="--p:${n * 25}%" aria-hidden="true">${RONDAS.map((r, k) => `<i class="${k < n ? 'si' : k === n ? 'fin' : ''}"></i>`).join('')}</div><p class="extremos" aria-hidden="true"><span>Grupos</span><span>Título</span></p>`}
    ${datos ? `<button data-t="${i}">Ver partidos y convocados</button>` : ''}</li>`;
}).join('');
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
  const lista = fichas.filter(j => (filtro === 'todos' || activo(j) === (filtro === 'actuales')) && sinTildes(j.nombre).includes(q))
    .sort((a, b) => activo(b) - activo(a) || (a.dorsal ?? 999) - (b.dorsal ?? 999));
  $('#jugadores').innerHTML = lista.map(j => `<button class="jug" data-j="${esc(j.id)}">${camiseta(j)}<b>${esc(j.nombre)}</b><small>${esc(j.posicion)}</small><small>${esc(etapa(j))}</small></button>`).join('') || '<p>No hay ningún jugador con ese nombre en este grupo.</p>';
}
function abrirFicha(id) {
  const j = porId[id];
  $('#ficha').innerHTML = `<div class="cab">${camiseta(j)}<div><h3 id="fichaNombre">${esc(j.nombre)}</h3><p>${esc(j.posicion)}. ${esc(etapa(j))}</p></div></div>
    <table><thead><tr><th>Torneo</th><th>Partidos</th><th>Goles</th><th>Asist.</th></tr></thead><tbody>
    ${j.hist.map(({ t, n }) => `<tr><td>${esc(t.nombre)}<small>${esc(anio(t))}, ${esc(resultado(t).toLowerCase())}</small></td>${n.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}
    <tr><th>Total</th><th>${j.pj}</th><th>${j.goles}</th><th>${j.asist}</th></tr></tbody></table><button id="cerrar">Cerrar</button>`;
  abrir();
}

// Estadísticas
const total = balance(partidos);
$('#balance').innerHTML = partidos.length ? ['barra', 'ley'].map(c => `<div class="${c}">${['g', 'e', 'p'].filter(k => total[k]).map(k => `<span${c === 'barra' ? ` class="${k}"` : ''} style="flex:${total[k]} 1 0">${c === 'barra' ? total[k] : { g: 'Victorias', e: 'Empates', p: 'Derrotas' }[k]}</span>`).join('')}</div>`).join('') + `<p class="intro">${partidos.length} partidos, ${suma(partidos, p => p.gf)} goles a favor y ${suma(partidos, p => p.gc)} en contra.</p>` : '<p>Sin partidos registrados.</p>';
const lider = k => { const m = Math.max(0, ...fichas.map(f => f[k])); return m ? `${fichas.filter(f => f[k] === m).map(f => f.nombre).join(', ')} (${m})` : null; };
const mejor = Math.max(...torneos.map(nivel));
const goleada = partidos.filter(p => p.gf > p.gc).sort((a, b) => (b.gf - b.gc) - (a.gf - a.gc) || b.gf - a.gf)[0];
$('#records').innerHTML = [['Mejor resultado', mejor >= 0 && `${resultado({ ronda: RONDAS[mejor] })} (${torneos.filter(t => nivel(t) === mejor).map(anio).join(', ')})`],
  ['Mayor victoria', goleada && `${goleada.gf}-${goleada.gc} a ${goleada.rival} (${anio(goleada.torneo)})`],
  ['Máximo goleador', lider('goles')], ['Máximo asistente', lider('asist')], ['Más partidos', lider('pj')]]
  .filter(r => r[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');

const COLS = [['nombre', 'Jugador'], ['torneos', 'Torneos'], ['pj', 'Partidos'], ['goles', 'Goles'], ['asist', 'Asist.'], ['media', 'Media']];
let orden = 'goles', sentido = -1;
$('#tabla thead').innerHTML = `<tr>${COLS.map(([k, n]) => `<th data-k="${k}"><button data-o="${k}">${n}</button></th>`).join('')}</tr>`;
function pintarTabla() {
  document.querySelectorAll('#tabla th').forEach(th => th.dataset.k === orden ? th.setAttribute('aria-sort', sentido < 0 ? 'descending' : 'ascending') : th.removeAttribute('aria-sort'));
  const cmp = (a, b) => orden === 'nombre' ? a.nombre.localeCompare(b.nombre, 'es', { numeric: true }) : a[orden] - b[orden];
  $('#tabla tbody').innerHTML = [...fichas].sort((a, b) => sentido * cmp(a, b) || b.goles - a.goles || b.asist - a.asist)
    .map(j => `<tr><td><button class="enlace" data-j="${esc(j.id)}"><span>${esc(j.nombre)}</span></button></td><td>${j.torneos}</td><td>${j.pj}</td><td>${j.goles}</td><td>${j.asist}</td><td>${j.media.toFixed(2).replace('.', ',')}</td></tr>`).join('');
}

// Las secciones aparecen solas cuando datos.js tiene con qué llenarlas
for (const [id, hay] of [['plantilla', jugadores.length], ['estadisticas', partidos.length || fichas.some(f => f.pj)]])
  if (!hay) { $('#' + id).hidden = true; $(`.enlaces [href="#${id}"]`).hidden = true; }

document.addEventListener('click', e => {
  if (e.target.id === 'ficha' || e.target.id === 'cerrar') return $('#ficha').close();
  const d = e.target.closest('button')?.dataset;
  if (!d) return;
  if (d.f) { filtro = d.f; pintarPlantilla(); }
  if (d.t) abrirTorneo(torneos[d.t]);
  if (d.j) abrirFicha(d.j);
  if (d.o) { sentido = d.o === orden ? -sentido : d.o === 'nombre' ? 1 : -1; orden = d.o; pintarTabla(); }
});
$('#buscar').addEventListener('input', pintarPlantilla);

// Al publicarse una versión nueva, se conserva lo que el visitante tenía elegido
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ filtro, q: $('#buscar').value }));
function iniciar(d) {
  if (d?.filtro) { filtro = d.filtro; $('#buscar').value = d.q || ''; }
  pintarPlantilla(); pintarTabla();
}
hot?.ready ? hot.ready(iniciar) : iniciar(hot?.data);
}
