{
const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const suma = (a, f) => a.reduce((t, x) => t + f(x), 0);
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const { equipo, jugadores } = DATOS;
const RONDAS = ['Fase de grupos', 'Cuartos', 'Semifinal', 'Final', 'Campeones'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
// El orden de datos.js es el orden de la web; partidos y jugadores son opcionales
// jugadores puede ser una lista de ids (solo quién estuvo) o { id: [partidos, goles, asistencias] }
const torneos = DATOS.torneos.map(t => ({ partidos: [], ...t, jugadores: Array.isArray(t.jugadores) ? Object.fromEntries(t.jugadores.map(id => [id, null])) : t.jugadores || {} }));
const cuando = t => { if (t.temporada) return `Temporada ${t.temporada}`; const [a, m, d] = t.fecha.split('-'); return `${+d} de ${MESES[m - 1]} de ${a}`; };
const anio = t => t.temporada || t.fecha.slice(0, 4);
const inicio = t => t.fecha.slice(0, 4);
const nivel = t => RONDAS.indexOf(t.ronda);
const resultado = t => t.ronda === 'Final' ? 'Subcampeones' : t.ronda || 'En juego';
const partidos = torneos.flatMap(t => t.partidos.map(p => ({ ...p, torneo: t })));

// Una tanda de penaltis cuenta como empate en el balance, como en las estadísticas oficiales
const signo = p => p.gf > p.gc ? 'g' : p.gf < p.gc ? 'p' : 'e';
const NOMBRE = { g: 'Victoria', e: 'Empate', p: 'Derrota' };
const balance = ps => Object.fromEntries(['g', 'e', 'p'].map(k => [k, ps.filter(p => signo(p) === k).length]));

const fichas = jugadores.map(j => {
  const hist = torneos.filter(t => j.id in t.jugadores).map(t => ({ t, n: t.jugadores[j.id] }));
  const [pj, goles, asist] = [0, 1, 2].map(i => suma(hist, h => h.n?.[i] || 0));
  const anios = hist.map(h => inicio(h.t));
  return { ...j, hist, torneos: hist.length, pj, goles, asist, media: pj ? goles / pj : 0, activo: DATOS.actuales.includes(j.id), etapa: anios[0] === anios.at(-1) ? anios[0] : `${anios[0]} a ${anios.at(-1)}` };
});
const porId = Object.fromEntries(fichas.map(f => [f.id, f]));
const papel = j => j.cargo && j.posicion ? `${j.cargo} y ${j.posicion.toLowerCase()}` : j.cargo || j.posicion || '';
// De la portería al ataque; sin posición, al final
const LINEAS = ['Portero', 'Defensa', 'Central', 'Lateral', 'Mediocentro', 'Extremo', 'Delantero'];
const linea = j => (LINEAS.indexOf(j.posicion) + 1) || 99;
const enTorneos = n => plural(n, 'torneo', 'torneos');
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

// Torneos
function detalle(t) {
  const b = balance(t.partidos);
  const quienes = Object.keys(t.jugadores).filter(id => porId[id]).map(id => { const [, g = 0, a = 0] = t.jugadores[id] || []; return { j: porId[id], g, a }; }).sort((x, y) => y.g - x.g || y.a - x.a);
  return `${t.partidos.length ? `<p>${plural(b.g, 'victoria', 'victorias')}, ${plural(b.e, 'empate', 'empates')} y ${plural(b.p, 'derrota', 'derrotas')}. ${suma(t.partidos, p => p.gf)} goles a favor y ${suma(t.partidos, p => p.gc)} en contra.</p>
    <h3>Partidos</h3><ul>${t.partidos.map(p => `<li class="partido"><span>${esc(p.rival)}<small>${esc(p.fase)}${p.penaltis ? `, ${p.penaltis.map(esc).join('-')} en penaltis` : ''}</small></span><b>${esc(p.gf)}-${esc(p.gc)}</b><span class="${signo(p)}">${NOMBRE[signo(p)]}</span></li>`).join('')}</ul>` : ''}
    ${quienes.length ? `<h3>Jugadores</h3><ul>${quienes.map(({ j, g, a }) => `<li><button class="enlace" data-j="${esc(j.id)}"><span>${esc(j.nombre)}</span><span>${[papel(j), g && plural(g, 'gol', 'goles'), a && plural(a, 'asistencia', 'asistencias')].filter(Boolean).map(esc).join(', ')}</span></button></li>`).join('')}</ul>` : ''}`;
}
// El mejor resultado (el más reciente, si hay varios iguales) se destaca
const destacado = torneos.reduce((m, t) => nivel(t) >= nivel(m) ? t : m, torneos[0]);
$('#recorrido').innerHTML = torneos.map((t, i) => {
  const n = nivel(t), cuantos = Object.keys(t.jugadores).length;
  return `<li style="--i:${i}" class="${t === destacado ? 'top' : n < 0 ? 'vivo' : ''}">
    <p class="cuando">${esc(cuando(t))}</p><h3>${esc(t.nombre)}</h3>
    <strong>${esc(resultado(t))}</strong>
    ${n < 0 ? '' : `<div class="camino" style="--p:${n * 25}%" aria-hidden="true">${RONDAS.map((r, k) => `<i class="${k < n ? 'si' : k === n ? 'fin' : ''}"></i>`).join('')}</div><p class="extremos" aria-hidden="true"><span>Grupos</span><span>Título</span></p>`}
    ${t.partidos.length || cuantos ? `<button data-t="${i}">${t.partidos.length ? 'Ver partidos y jugadores' : `Ver los ${cuantos} jugadores`}</button>` : ''}</li>`;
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
  const lista = fichas.filter(j => (filtro === 'todos' || j.activo === (filtro === 'actuales')) && sinTildes(j.nombre).includes(q))
    .sort((a, b) => b.activo - a.activo || linea(a) - linea(b) || b.torneos - a.torneos);
  $('#jugadores').innerHTML = lista.map((j, i) => `<button class="jug" style="--i:${Math.min(i, 11)}" data-j="${esc(j.id)}">${camiseta(j)}<b>${esc(j.nombre)}</b><small>${esc(papel(j) || (j.activo ? 'Jugador' : 'Antiguo'))}</small><em>${enTorneos(j.torneos)}</em></button>`).join('') || '<p>No hay ningún jugador con ese nombre en este grupo.</p>';
}
function abrirFicha(id) {
  const j = porId[id];
  $('#ficha').innerHTML = `<div class="cab">${camiseta(j)}<div><h3 id="fichaNombre">${esc(j.nombre)}</h3><p>${papel(j) ? `${esc(papel(j))}. ` : ''}${j.activo ? 'En la plantilla actual' : 'Antiguo jugador'}. ${enTorneos(j.torneos)}, ${esc(j.etapa)}.</p></div></div>
    <table><thead><tr><th>Torneo</th>${j.pj ? '<th>Partidos</th><th>Goles</th><th>Asist.</th>' : '<th>Resultado</th>'}</tr></thead><tbody>
    ${j.hist.map(({ t, n }) => `<tr><td>${esc(t.nombre)}<small>${esc(anio(t))}${j.pj ? `, ${esc(resultado(t).toLowerCase())}` : ''}</small></td>${j.pj ? [0, 1, 2].map(i => `<td>${esc(n?.[i] ?? '')}</td>`).join('') : `<td>${esc(resultado(t))}</td>`}</tr>`).join('')}
    ${j.pj ? `<tr><th>Total</th><th>${j.pj}</th><th>${j.goles}</th><th>${j.asist}</th></tr>` : ''}</tbody></table><button id="cerrar">Cerrar</button>`;
  abrir();
}

// Estadísticas
const fieles = [...fichas].sort((a, b) => b.torneos - a.torneos).filter(f => f.torneos > 2);
$('#fieles').innerHTML = fieles.map(f => `<li><button class="fiel" data-j="${esc(f.id)}"><span>${esc(f.nombre)}</span><i><b style="--w:${100 * f.torneos / torneos.length}%">${f.torneos}</b></i></button></li>`).join('');
$('#conPartidos').hidden = !partidos.length;
$('#conGoles').hidden = !fichas.some(f => f.pj);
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
for (const [id, hay] of [['plantilla', jugadores.length], ['estadisticas', fieles.length || partidos.length]])
  if (!hay) { $('#' + id).hidden = true; $(`.enlaces [href="#${id}"]`).hidden = true; }

document.addEventListener('click', e => {
  if (e.target.id === 'ficha' || e.target.id === 'cerrar') return $('#ficha').close();
  const d = e.target.closest('button')?.dataset;
  if (!d) return;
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
  document.querySelectorAll('h2, .intro, #recorrido > li, .filtros, #jugadores, #fieles > li, figure, .insta, #cifras').forEach(e => { e.classList.add('sube'); vista.observe(e); });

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
    const c = e.target.closest('#recorrido > li, .percha, .jug');
    document.querySelectorAll('[data-inclina]').forEach(x => { if (x !== c) { x.removeAttribute('data-inclina'); x.style.removeProperty('--rx'); x.style.removeProperty('--ry'); } });
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.dataset.inclina = '';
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
