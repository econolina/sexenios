/* PDF para el profesorado */
(function () {
  SX.pdf = function (e, id, cuando) {
    var U = SX.util, R = SX.reglas, C = SX.config;
    return U.cargar("lib/jspdf.umd.min.js").then(function () { return Promise.all([U.cargar("lib/jspdf.plugin.autotable.min.js"), U.cargar("lib/pdf-recursos.js")]); }).then(function () {
      var d = new jspdf.jsPDF({ unit: "mm", format: "a4" }), X = 24, W = 168, y = 18, F = "Liberation", p = e.persona, rc = SX.pdfRecursos;
      d.addFileToVFS("n.ttf", rc.normal); d.addFont("n.ttf", F, "normal"); d.addFileToVFS("b.ttf", rc.bold); d.addFont("b.ttf", F, "bold");
      d.setProperties({ title: "Solicitud de sexenio " + C.convocatoria, author: "Coordinación de Investigación, FCSC, UEV" }); d.setLanguage("es-ES");
      function banda() { d.setFillColor(254, 50, 39); d.rect(0, 0, 6, 297, "F"); }
      function hueco(h) { if (y + h > 278) { d.addPage(); banda(); y = 20; } }
      function txt(s, o) { o = o || {}; d.setFont(F, o.b ? "bold" : "normal"); d.setFontSize(o.t || 10); d.setTextColor(o.c || 40); d.splitTextToSize(s, W).forEach(function (l) { var h = (o.t || 10) * 0.46; hueco(h); d.text(l, X, y); y += h; }); y += o.d === undefined ? 1.5 : o.d; }
      function tit(s, min) { y += 3; hueco(min || 22); txt(s, { b: 1, t: 12.5, c: 20, d: 2.5 }); }
      function tabla(o) {
        d.autoTable(Object.assign({ startY: y - 3.5, margin: { left: X, right: 18, top: 20, bottom: 20 }, theme: "plain", rowPageBreak: "avoid",
          styles: { font: F, fontSize: 9, textColor: 40, cellPadding: { top: 1.4, bottom: 1.4, left: 1.5, right: 1.5 }, lineColor: 215, lineWidth: { bottom: 0.2 }, overflow: "linebreak" },
          headStyles: { font: F, fontStyle: "bold", textColor: 20, fillColor: 243 }, willDrawPage: function (q) { if (q.pageNumber > 1) banda(); } }, o)); y = d.lastAutoTable.finalY + 7;
      }
      banda(); d.addImage(rc.logo, "PNG", X, 12, 50, 11.08); y = 36;
      txt("Solicitud de informe bibliométrico y registro para sexenios", { b: 1, t: 16, c: 20, d: 1 });
      txt("Convocatoria " + C.convocatoria + ". Referencia " + SX.datos.referencia(id) + ". Enviada el " + U.fecha(cuando) + ".", { c: 95, d: 1 });
      txt("Facultad de Ciencias Sociales y de la Comunicación, Coordinación de Investigación", { c: 95 });
      tit("Datos personales y profesionales");
      tabla({ body: [["Nombre", p.nombre + " " + p.apellidos], ["Correo institucional", p.correo]].concat(p.correoAlt ? [["Otro correo", p.correoAlt]] : [], [["Número de trabajador", p.numTrabajador], ["Departamento", p.departamento], ["Horas semanales de contrato", String(p.horas).replace(".", ",")], ["Acreditación", R.textoAcreditaciones(e)], ["Sexenios concedidos", p.sexenios + (+p.sexenios ? " (el último tramo terminó en " + p.ultimoAnio + ")" : "")]]), columnStyles: { 0: { cellWidth: 52, textColor: 95 } } });
      tit("Vinculaciones con universidades y centros de investigación");
      tabla({ head: [["Centro", "Desde", "Hasta"]], body: e.vinculos.map(function (v) { return [v.centro, SX.MESES[v.mi - 1] + " de " + v.ai, v.actual ? "Continúa" : SX.MESES[v.mf - 1] + " de " + v.af]; }), columnStyles: { 1: { cellWidth: 38 }, 2: { cellWidth: 38 } } });
      e.tramos.forEach(function (t, i) {
        tit("Tramo " + (i + 1) + ": " + t.anios.join(", "), 45);
        txt(R.nombreCampo(t), { d: 3 });
        tabla({ head: [["Año", "Meses", "Dónde trabajó", "Evidencia"]], body: t.anios.map(function (a) { return [a, R.mesesDe(e.vinculos, a).n, R.textoAnio(e.vinculos, a), t.evidencia[a] === "si" ? "Sí" : "No"]; }), columnStyles: { 0: { cellWidth: 16 }, 1: { cellWidth: 16 }, 3: { cellWidth: 22 } } });
        tabla({ head: [["", "Referencia", "DOI, ISBN o enlace", "Tipología"]], body: t.aportaciones.map(function (a, j) { return [j + 1, a.ref + "\n" + (a.rol === "principal" ? "Principal" : "Sustitutoria") + ", " + a.anio, a.ident, R.nombreTipo(a)]; }), columnStyles: { 0: { cellWidth: 8 }, 2: { cellWidth: 44 }, 3: { cellWidth: 28 } } });
        if (t.motivo) txt("Motivo para presentar menos de cinco aportaciones principales: " + t.motivo);
      });
      tit("Áreas de conocimiento y apoyos");
      tabla({ body: [["Palabras clave", e.palabras], ["Posibles pares en la Facultad", e.pares.nombres.join("\n") || "No reconoce a nadie"]], columnStyles: { 0: { cellWidth: 52, textColor: 95 } } });
      var av = R.validar(e).filter(function (x) { return x.aviso; });
      if (av.length) { tit("Por revisar"); av.forEach(function (x) { txt(x.msg); }); }
      var n = d.getNumberOfPages(); for (var k = 1; k <= n; k++) { d.setPage(k); d.setFont(F, "normal"); d.setFontSize(8); d.setTextColor(110); d.text("Referencia " + SX.datos.referencia(id) + ", " + p.apellidos, X, 288); d.text("Página " + k + " de " + n, 192, 288, { align: "right" }); }
      d.save("Sexenio_" + C.convocatoria + "_" + U.archivo(p.apellidos + " " + p.nombre) + ".pdf");
    });
  };
})();
