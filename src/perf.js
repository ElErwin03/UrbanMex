/* UrbanMex · perf — vigila los fotogramas por segundo y, si el juego se arrastra, baja SOLO los efectos visuales (fx.js) para que siga fluido.
 *
 * Por qué: los efectos (luces, niebla, polvo, brillos bajo cada estación) son lo más caro de dibujar para la tarjeta gráfica, y en una PC modesta
 * el juego empieza bien y a los pocos segundos se arrastra. El código del juego en sí es barato (~3 ms por fotograma, ver tools/perf.js).
 * Cómo: cada escena llama a U.Perf.frame(scene, ui, t0) una vez por fotograma (t0 = U.Perf.begin() al empezar). Se mide el tiempo REAL entre fotogramas
 * (sin el tope de 0.1 s que usa la lógica) en ventanas de 3 s; si el promedio queda por debajo de 40 FPS en dos ventanas seguidas, el tope automático
 * de calidad baja un escalón (alta → baja → apagada). El tope vive solo en la sesión (U.session.fxCap): NO se guarda y no cambia lo que la persona eligió
 * en ACCESIBILIDAD; volver a elegir ALTA allí lo quita.
 * F3: muestra u oculta un contador (FPS, peor fotograma, tiempo de JS por fotograma y calidad de efectos) para diagnosticar en cada PC. */
(function () {
  var U = gdjs.UrbanMex;
  if (U.Perf) return;

  var WINDOW_MS = 3000, MIN_FPS = 40, WARM_MS = 2500, SKIP_MS = 500, BAD_WINDOWS = 2, STEPS = ['high', 'low', 'off'];
  var NAMES = { high: 'ALTA', low: 'BAJA', off: 'APAGADA' };

  function now() { return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now(); }
  function key(scene, name) { var K = gdjs.evtTools && gdjs.evtTools.input; return !!(K && K.wasKeyReleased && K.wasKeyReleased(scene, name)); }

  var Perf = U.Perf = {
    MIN_FPS: MIN_FPS, WINDOW_MS: WINDOW_MS, STEPS: STEPS,
    /** Estado compartido entre escenas (el contador F3 sigue encendido al cambiar de escena). */
    state: { show: false, fps: 0, worst: 0, js: 0, drops: 0, last: null },

    /** Marca de tiempo al empezar el fotograma (para medir cuánto tarda el JS del juego). */
    begin: now,

    /** Llamar UNA vez por fotograma, antes de ui.end(). Mide, baja la calidad si hace falta y dibuja el contador (F3). */
    frame: function (scene, ui, t0) {
      var S = Perf.state, w = scene._umPerf || (scene._umPerf = { warm: 0, ms: 0, n: 0, worst: 0, js: 0, bad: 0 });
      if (key(scene, 'F3')) S.show = !S.show;
      var raw = scene.getElapsedTime ? scene.getElapsedTime() : 0, js = t0 === undefined ? 0 : now() - t0;
      if (scene.noPerf) { /* pruebas y herramientas: el tiempo simulado no es tiempo real */ }
      else if (raw > 0 && raw < SKIP_MS) {                                      // un salto largo (cambio de pestaña, carga) no cuenta
        if (w.warm < WARM_MS) w.warm += raw;                               // los primeros segundos de cada escena (se cargan texturas) tampoco
        else {
          w.ms += raw; w.n++; w.js += js; if (raw > w.worst) w.worst = raw;
          if (w.ms >= WINDOW_MS) Perf._window(w);
        }
      } else if (raw >= SKIP_MS) { w.ms = 0; w.n = 0; w.worst = 0; w.js = 0; }
      if (S.show && ui) {
        var q = U.A11y ? U.A11y.quality() : 'high', cap = U.session.fxCap;
        ui.text('perf', 'FPS ' + S.fps + '  PEOR ' + Math.round(S.worst) + 'ms  JS ' + S.js.toFixed(1) + 'ms  FX ' + NAMES[q] + (cap ? ' (AUTO)' : ''), 8, 4, { size: 8, exact: true, z: 900, color: '120;255;170', noTr: true });
      }
    },

    /** Cierra una ventana de medición: guarda el resultado y, si fue mala dos veces seguidas, baja un escalón los efectos. */
    _window: function (w) {
      var S = Perf.state, fps = 1000 * w.n / w.ms;
      S.fps = Math.round(fps); S.worst = w.worst; S.js = w.js / Math.max(1, w.n);
      w.bad = fps < MIN_FPS ? w.bad + 1 : 0;
      w.ms = 0; w.n = 0; w.worst = 0; w.js = 0;
      if (w.bad >= BAD_WINDOWS) { w.bad = 0; Perf.degrade(fps); }
    },

    /** Baja un escalón la calidad de los efectos (solo para esta sesión). → true si bajó. */
    degrade: function (fps) {
      var cur = U.A11y ? U.A11y.quality() : 'high', i = STEPS.indexOf(cur);
      if (i < 0 || i >= STEPS.length - 1) return false;
      U.session.fxCap = STEPS[i + 1]; Perf.state.drops++; Perf.state.last = { from: cur, to: STEPS[i + 1], fps: Math.round(fps || 0) };
      return true;
    }
  };
})();
