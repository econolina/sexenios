/* Construcción de los dos Excel */
(function () {
  var R = SX.reglas, X = SX.excel = {};
  function seguro(s) { return s === undefined || s === null ? "" : s; }
  /* Excel no guarda zona horaria: se escribe la hora local tal cual */
  function hora(d) { return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes())); }
  function hoja(wb, nombre, cols, filas) {
    var ws = wb.addWorksheet(nombre, { views: [{ state: "frozen", ySplit: 1 }] });
    ws.columns = cols.map(function (c) { return { header: c[0], width: c[1] }; });
    filas.forEach(function (f) { ws.addRow(f.map(seguro)); });
    ws.eachRow(function (r, n) { r.eachCell({ includeEmpty: true }, function (c) {
      c.font = { name: "Arial", size: 10, bold: n === 1 }; c.alignment = { vertical: "top", wrapText: true };
      if (n === 1) c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF0EEEE" } };
      if (c.value instanceof Date) c.numFmt = "dd/mm/yyyy hh:mm";
    }); });
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: cols.length } };
    return ws;
  }
  /* sols: [{id, datos, enviadoEn: Date, vigente}] */
  X.respuestas = function (ExcelJS, sols) {
    var wb = new ExcelJS.Workbook(), C = SX.config, K = [["Referencia", 12], ["Apellidos y nombre", 30]];
    function k(s) { return [SX.datos.referencia(s.id), R.apellidosNombre(s.datos)]; }
    hoja(wb, "Solicitudes", K.concat([["Vigente", 9], ["Recibida", 17], ["Correo institucional", 34], ["Otro correo", 28], ["Nº de trabajador", 12], ["Departamento", 20], ["Horas semanales", 10], ["Acreditado/a", 11], ["Agencia", 22], ["Categoría", 34], ["Sexenios concedidos", 11], ["Fin del último tramo concedido", 13], ["Tramos que solicita", 10], ["Campo BOE", 40], ["Aportaciones", 12], ["Años sin evidencia", 16], ["Palabras clave", 45], ["Conoce a un par", 10], ["Pares que propone", 35], ["Avisos", 60]]),
      sols.map(function (s) {
        var e = s.datos, p = e.persona, ac = p.acreditado === "si" ? p.acreditaciones : [];
        return k(s).concat([s.vigente ? "Sí" : "No", hora(s.enviadoEn), p.correo, p.correoAlt, p.numTrabajador, p.departamento, +p.horas, p.acreditado === "si" ? "Sí" : "No",
          ac.map(function (a) { return a.agencia === "regional" ? a.regional : a.agencia; }).join("\n"), ac.map(function (a) { return a.categoria === "Otra" ? a.categoriaOtra : a.categoria; }).join("\n"),
          +p.sexenios, p.ultimoAnio ? +p.ultimoAnio : "", e.tramos.length, e.tramos.map(R.nombreCampo).filter(function (c, i, a) { return a.indexOf(c) === i; }).join("\n"),
          e.tramos.reduce(function (n, t) { return n + t.aportaciones.length; }, 0), [].concat.apply([], e.tramos.map(function (t) { return t.anios.filter(function (y) { return t.evidencia[y] !== "si"; }); })).join(", "),
          e.palabras, e.pares.conoce === "si" ? "Sí" : "No", e.pares.nombres.join("\n"),
          R.validar(e).map(function (x) { return x.msg; }).join("\n")]);
      }));
    var an = [], ap = [], vi = [], am = [];
    sols.forEach(function (s) {
      var e = s.datos;
      e.vinculos.forEach(function (v) { vi.push(k(s).concat([v.centro, SX.MESES[v.mi - 1], +v.ai, v.actual ? "continúa" : SX.MESES[v.mf - 1], v.actual ? "" : +v.af])); });
      e.tramos.forEach(function (t, i) {
        t.anios.forEach(function (y) { an.push(k(s).concat([i + 1, y, R.mesesDe(e.vinculos, y).n, R.mesesDe(e.vinculos, y).n >= C.mesesMinimos ? "Sí" : "No", R.textoAnio(e.vinculos, y), t.evidencia[y] === "si" ? "Sí" : "No"])); });
        t.aportaciones.forEach(function (a, j) { ap.push(k(s).concat([i + 1, R.nombreCampo(t), j + 1, a.rol === "principal" ? "Principal" : "Sustitutoria", a.ref, a.ident, R.nombreTipo(a), R.esExtra(a, t.campo) ? "Sí" : "No", +a.anio, j === 0 ? t.motivo : ""])); });
      });
      if (s.vigente) {
        e.pares.nombres.forEach(function (n) { am.push(k(s).concat(["Propuesto por la persona", n, "", "", "", "", ""])); });
        R.apoyos(e, sols.filter(function (q) { return q.vigente; }).map(function (q) { return q.datos; })).forEach(function (m) {
          var q = m.persona; am.push(k(s).concat(["Coincidencia de áreas", R.apellidosNombre(q), q.persona.correo, +q.persona.sexenios, q.palabras, m.comunes.join("\n"), m.campos.join("\n")]));
        });
      }
    });
    hoja(wb, "Años y evidencia", K.concat([["Tramo", 8], ["Año", 8], ["Meses con vinculación", 13], ["Cumple 8 meses", 10], ["Dónde trabajó y en qué meses", 70], ["Tiene evidencia", 11]]), an);
    hoja(wb, "Aportaciones", K.concat([["Tramo", 8], ["Campo BOE", 38], ["Nº", 6], ["Carácter", 13], ["Referencia APA", 80], ["DOI, ISBN o enlace", 34], ["Tipología", 22], ["Extraordinaria", 13], ["Año", 8], ["Motivo si hay menos de cinco principales", 40]]), ap);
    hoja(wb, "Vinculaciones", K.concat([["Universidad o centro", 50], ["Mes de inicio", 12], ["Año de inicio", 10], ["Mes de fin", 12], ["Año de fin", 10]]), vi);
    hoja(wb, "Apoyos", K.concat([["Origen", 24], ["Posible apoyo", 32], ["Correo", 34], ["Sexenios", 10], ["Sus palabras clave", 40], ["Palabras clave en común", 45], ["Campo BOE en común", 42]]), am);
    return wb;
  };

  /* Formato de Biblioteca: se rellena la plantilla original, sin tocar encabezados ni estilos */
  X.biblioteca = function (ExcelJS, sols) {
    var wb = new ExcelJS.Workbook();
    return wb.xlsx.load(Uint8Array.from(atob(SX.plantillaBiblioteca), function (c) { return c.charCodeAt(0); }).buffer).then(function () {
      var ws = wb.getWorksheet("Solicitud"), filas = [], nota = ws.getCell("A11"), vn = nota.value, en = Object.assign({}, nota.style);
      var estilo = [1, 2, 3, 4].map(function (c) { return JSON.parse(JSON.stringify(ws.getCell(4, c).style)); });
      var primera = [1, 2, 3, 4].map(function (c) { return JSON.parse(JSON.stringify(ws.getCell(3, c).style)); });
      sols.forEach(function (s) { var e = s.datos; e.tramos.forEach(function (t, i) { t.aportaciones.forEach(function (a) {
        filas.push([R.apellidosNombre(e) + (e.tramos.length > 1 ? " (tramo " + (i + 1) + ")" : ""), a.ref, a.ident, R.nombreTipo(a)]);
      }); }); });
      var total = Math.max(filas.length, 7);
      nota.value = null; nota.style = {};
      for (var i = 0; i < total; i++) for (var c = 0; c < 4; c++) {
        var x = ws.getCell(3 + i, c + 1); x.style = JSON.parse(JSON.stringify((i ? estilo : primera)[c])); x.value = filas[i] ? filas[i][c] : null;
        if (filas[i]) x.alignment = Object.assign({}, x.alignment, { wrapText: true, vertical: "middle" });
      }
      filas.forEach(function (f, i) { ws.getRow(3 + i).height = 14.5 * Math.max(1, Math.ceil(f[1].length / 58), Math.ceil(f[2].length / 28), Math.ceil(f[0].length / 30)); });
      var n = ws.getCell(3 + total + 1, 1); n.value = vn; n.style = en;
      return wb;
    });
  };
})();
