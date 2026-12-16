/* Utilidades compartidas por el formulario y el panel */
(function () {
  var U = SX.util = {};
  U.esc = function (s) { return String(s === undefined || s === null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  U.leer = function (o, ruta) { return ruta.split(".").reduce(function (x, k) { return x === undefined || x === null ? undefined : x[k]; }, o); };
  U.poner = function (o, ruta, v) { var k = ruta.split("."), u = k.pop(); k.reduce(function (x, y) { return x[y]; }, o)[u] = v; };
  U.fecha = function (d) { return d.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }) + ", " + d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }); };
  var cargas = {};
  U.cargar = function (src) {
    if (!cargas[src]) cargas[src] = new Promise(function (si, no) {
      var s = document.createElement("script"); s.src = src; s.onload = si;
      s.onerror = function () { delete cargas[src]; s.remove(); no(new Error("No se pudo cargar " + src)); };
      document.head.appendChild(s);
    });
    return cargas[src];
  };
  U.descargar = function (blob, nombre) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 10000);
  };
  U.archivo = function (s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, ""); };
  U.hoy = function () { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
})();
