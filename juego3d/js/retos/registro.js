// Registro de retos por territorio: arma cada reto (escena + lógica) con una interfaz común para main.js:
// { id, marca, nombre, centro, puntos(), etiqueta(p), interactuar(p), fase(), update(dt, t, jugador, alcance) }
import { crearEscenaSemaforo } from './semaforo-escena.js?v=12';
import { crearSemaforo } from './semaforo-logica.js?v=12';
import { crearEscenaPanoptico } from './panoptico-escena.js?v=12';
import { crearPanoptico } from './panoptico-logica.js?v=12';
import { crearEscenaVoceador } from './voceador-escena.js?v=12';
import { crearVoceador } from './voceador-logica.js?v=12';
import { crearEscenaSendero } from './sendero-escena.js?v=12';
import { crearReto as crearSendero } from './sendero-logica.js?v=12';
import { crearGato } from './gatos-logica.js?v=12';
import { cerca } from './props.js?v=12';
import { crearEscenaCartelera } from './cartelera-escena.js?v=12';
import { crearCartelera } from './cartelera-logica.js?v=12';
import { crearEscenaPuente } from './puente-escena.js?v=12';
import { crearPuente } from './puente-logica.js?v=12';
import { crearEscenaRefugio } from './refugio-escena.js?v=12';
import { crearRefugio } from './refugio-logica.js?v=12';
import { crearEscenaEco } from './eco-escena.js?v=12';
import { crearEco } from './eco-logica.js?v=12';
import { crearEscenaEnsayo } from './ensayo-escena.js?v=12';
import { crearEnsayo } from './ensayo-logica.js?v=12';

// punto a lo largo de una ruta (x aproximada y distancia lateral s)
const idxX = (R, x) => { let b = 0; for (let k = 0; k < R.x.length; k++) if (Math.abs(R.x[k] - x) < Math.abs(R.x[b] - x)) b = k; return b; };
const enRuta = (R, i, s) => [R.x[i] + R.nx[i] * s, R.z[i] + R.nz[i] * s];
const conPasos = (nombre, escena, logica) => ({ id: logica.id, nombre, marca: 'R', centro: escena.centro, puntos: () => escena.puntos(), etiqueta: p => logica.etiqueta(p), interactuar: p => logica.interactuar(p), fase: () => logica.fase(), update: (dt, t, jug, alcance) => escena.update(dt, t, jug, logica.fase(), alcance, logica.vistas()) });

const unir = (id, nombre, escena, logica, conVistas = false) => ({
  id, nombre, marca: 'R', centro: escena.centro,
  puntos: () => escena.puntos(), etiqueta: p => logica.etiqueta(p), interactuar: p => logica.interactuar(p), fase: () => logica.fase(),
  update: (dt, t, jug, alcance) => conVistas ? escena.update(dt, t, jug, logica.fase(), alcance, logica.vistas()) : escena.update(dt, t, jug),
});

// cada reto se abre al superar la misión anterior a su lugar en el camino (un reto entre cada par de misiones)
const DESPUES_DE = { panoptico: 1, semaforo: 2, voceador: 3, sendero: 4, cartelera: 5, puente: 6, refugio: 7, eco: 8, ensayo: 9 };
function conCandado(R, ctx) {
  const m = DESPUES_DE[R.id]; if (!m) return R;
  const abierto = () => ctx.mision(m) || R.fase() !== 'inicio';
  return { ...R, requiere: m, abierto,
    etiqueta: p => abierto() ? R.etiqueta(p) : (p.tipo === 'npc' ? `Reto bloqueado · supera la misión ${m}` : null),
    interactuar: p => { if (abierto()) return R.interactuar(p); ctx.toast(`Este reto se abre cuando superes la misión ${m}. ¡Sigue la flecha amarilla!`, 3200); return Promise.resolve(); },
  };
}

export function crearRetos(territorio, scene, ctx, mods = {}) {
  const R0 = crearTodos(territorio, scene, ctx, mods);
  return R0.map(R => conCandado(R, ctx));
}
function crearTodos(territorio, scene, ctx, mods) {
  const R = [];
  if (territorio === 1) {
    const e1 = crearEscenaSemaforo(scene); R.push(unir('semaforo', 'El semáforo de la calle 10', e1, crearSemaforo({ ...ctx, escena: e1 })));
    const e2 = crearEscenaPanoptico(scene); R.push(unir('panoptico', 'El caso del Panóptico', e2, crearPanoptico({ ...ctx, escena: e2 }), true));
    const e3 = crearEscenaVoceador(scene); R.push(unir('voceador', 'El voceador de la plaza', e3, crearVoceador({ ...ctx, escena: e3 })));
    const [gx, gz] = cerca(-216.8, 44); R.push(crearGato('garabato', scene, gx, gz, ctx));
  }
  if (territorio === 2) {
    const C = mods.C, e = crearEscenaSendero(scene, C);
    const l = crearSendero({ ...ctx, escena: e });
    R.push({ ...unir('sendero', 'El sendero de las razones', e, l, true), update: (dt, t, jug, alcance) => e.update(dt, t, jug, l.fase(), alcance, l.vistas()) });
    const R2 = C.RUTA;
    { const i = idxX(R2, 438), [x, z] = cerca(...enRuta(R2, i, 9)), yaw = Math.atan2(-R2.nx[i], -R2.nz[i]); const e = crearEscenaCartelera(scene, x, z, yaw); R.push(conPasos('La cartelera de Villa Restrepo', e, crearCartelera({ ...ctx, escena: e }))); }
    { const [ax, az] = C.MAP2.bridge[0], i = C.locate(ax, az).i + 6, [x, z] = cerca(...enRuta(R2, i, -6.2)), yaw = Math.atan2(R2.nx[i], R2.nz[i]); const e = crearEscenaPuente(scene, x, z, yaw); R.push(conPasos('El puente de las falacias', e, crearPuente({ ...ctx, escena: e }))); }
    const vr = C.STATIONS2[2]; const [gx, gz] = cerca(vr.x + 7, vr.z + 5); R.push(crearGato('tinta', scene, gx, gz, ctx));
  }
  if (territorio === 3) {
    const R3 = mods.P.RUTA3;
    { const i = idxX(R3, 334), [ox, oz] = cerca(...enRuta(R3, i, -2.5)), dx = -R3.nx[i], dz = -R3.nz[i]; const e = crearEscenaRefugio(scene, ox, oz, dx, dz); R.push(conPasos('El acertijo del refugio', e, crearRefugio({ ...ctx, escena: e }))); }
    { const i = idxX(R3, 385), [px, pz] = cerca(...enRuta(R3, i, 5)), [rx, rz] = enRuta(R3, i, 17); const e = crearEscenaEco(scene, px, pz, rx, rz); R.push(conPasos('El eco de la montaña', e, crearEco({ ...ctx, escena: e }))); }
    { const i = idxX(R3, 600), [lx, lz] = enRuta(R3, i, 2); const hojas = [[566, 9], [584, -8], [602, 10], [620, -6], [638, 8], [656, -7]].map(([x, s]) => enRuta(R3, idxX(R3, x), s)); const e = crearEscenaEnsayo(scene, lx, lz, hojas); R.push(conPasos('El ensayo que se llevó el viento', e, crearEnsayo({ ...ctx, escena: e }))); }
    const [gx, gz] = cerca(...enRuta(R3, idxX(R3, -24), 4.2)); /* junto a la piscina termal de El Rancho */ R.push(crearGato('musgo', scene, gx, gz, ctx));
  }
  return R;
}
