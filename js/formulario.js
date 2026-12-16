/* Formulario del profesorado */
(function () {
  var C = SX.config, R = SX.reglas, U = SX.util, D = SX.datos, esc = U.esc;
  var PASOS = ["Tus datos", "Trayectoria y tramos", "Aportaciones", "Áreas y apoyos", "Revisar y enviar"];
  var BORR = "sexenios_borrador_" + C.convocatoria;
  var g = D.ls.get(BORR) || {};
  var e = g.e || R.nuevoEstado(), id = g.id || D.nuevoId(), paso = g.paso || 0, enviado = g.enviado || null, visto = g.visto || {};
  var ocupado = false, falloEnvio = "", lienzo = document.getElementById("paso"), temporizador, errores = [], guardado = true;

  function escribir() {
    clearTimeout(temporizador);
    guardado = D.ls.set(BORR, { e: e, id: id, paso: paso, enviado: enviado, visto: visto });
    document.getElementById("guardado").textContent = guardado ? "Borrador guardado en este navegador" : "Este navegador no permite guardar el borrador: no cierres la página antes de terminar";
  }
  function guardar() { clearTimeout(temporizador); temporizador = setTimeout(escribir, 250); }
  window.addEventListener("pagehide", escribir);

  /* ---------- piezas de formulario ---------- */
  function idDe(r) { return "c_" + r.replace(/\./g, "_"); }
  function msgs(ruta, p) {
    if (!visto[p === undefined ? paso : p]) return "";
    return errores.filter(function (x) { return x.ruta === ruta; }).map(function (x) { return '<p class="' + (x.aviso ? "aviso" : "error") + '" id="' + idDe(ruta) + '_m">' + esc(x.msg) + "</p>"; }).join("");
  }
  function aria(ruta) {
    var x = visto[paso] && errores.filter(function (q) { return q.ruta === ruta; })[0];
    return x ? ' aria-describedby="' + idDe(ruta) + '_m"' + (x.aviso ? "" : ' aria-invalid="true"') : "";
  }
  function campo(ruta, et, o) {
    o = o || {}; var v = U.leer(e, ruta), a = 'id="' + idDe(ruta) + '" data-b="' + ruta + '"' + (o.r ? " data-r" : "") + aria(ruta) + (o.attr ? " " + o.attr : ""), c;
    if (o.ops) c = "<select " + a + '><option value="">' + (o.vacio || "Elige") + "</option>" + o.ops.map(function (x) { var vv = x.v !== undefined ? x.v : x, tt = x.t || x; return '<option value="' + esc(vv) + '"' + (String(v) === String(vv) ? " selected" : "") + ">" + esc(tt) + "</option>"; }).join("") + "</select>";
    else if (o.area) c = "<textarea " + a + ' rows="' + o.area + '">' + esc(v) + "</textarea>";
    else c = "<input " + a + ' type="' + (o.tipo || "text") + '" value="' + esc(v) + '">';
    return '<div class="campo ' + (o.cls || "") + '"><label for="' + idDe(ruta) + '">' + et + (o.op ? ' <span class="op">(opcional)</span>' : "") + "</label>" + (o.ayuda ? '<p class="ayuda">' + o.ayuda + "</p>" : "") + c + msgs(ruta) + "</div>";
  }
  function radios(ruta, et, ops, ayuda) {
    var v = U.leer(e, ruta);
    return '<fieldset class="campo" id="' + idDe(ruta) + '" tabindex="-1"><legend>' + et + "</legend>" + (ayuda ? '<p class="ayuda">' + ayuda + "</p>" : "") + '<div class="radios">' + ops.map(function (o) {
      return '<label><input type="radio" name="' + ruta + '" id="' + idDe(ruta) + "_" + o[0] + '" data-b="' + ruta + '" data-r value="' + o[0] + '"' + (v === o[0] ? " checked" : "") + "> " + o[1] + "</label>";
    }).join("") + "</div>" + msgs(ruta) + "</fieldset>";
  }
  function boton(acc, txt, o) { o = o || {}; return '<button type="button" class="' + (o.cls || "sec") + '" data-a="' + acc + '"' + (o.i !== undefined ? ' data-i="' + o.i + '"' : "") + (o.j !== undefined ? ' data-j="' + o.j + '"' : "") + (o.et ? ' aria-label="' + esc(o.et) + '"' : "") + (o.off ? " disabled" : "") + ">" + txt + "</button>"; }

  /* ---------- paso 1 ---------- */
  function p1() {
    var p = e.persona;
    return '<div class="dos">' + campo("persona.nombre", "Nombre", { attr: 'autocomplete="given-name"' }) + campo("persona.apellidos", "Apellidos", { attr: 'autocomplete="family-name"' }) + "</div>" +
      '<div class="dos">' + campo("persona.correo", "Correo institucional", { tipo: "email", attr: 'autocomplete="email" placeholder="nombre.apellido@' + C.dominioCorreo + '"' }) + campo("persona.correoAlt", "Otro correo de contacto", { tipo: "email", op: true }) + "</div>" +
      '<div class="tres">' + campo("persona.numTrabajador", "Número de trabajador", { attr: 'inputmode="numeric"' }) + campo("persona.departamento", "Departamento", { ops: C.departamentos }) + campo("persona.horas", "Horas semanales de contrato con la UEV", { attr: 'inputmode="decimal"' }) + "</div>" +
      "<h2>Acreditación</h2>" +
      radios("persona.acreditado", "¿Tienes alguna acreditación de profesorado?", [["si", "Sí"], ["no", "No"]], "No necesitas estar acreditado/a para solicitar un sexenio.") +
      (p.acreditado === "si" ? p.acreditaciones.map(function (a, i) {
        var r = "persona.acreditaciones." + i + ".";
        return '<div class="bloque">' + (p.acreditaciones.length > 1 ? '<div class="cab"><h3>Acreditación ' + (i + 1) + "</h3>" + boton("quitarAcr", "Quitar", { i: i, cls: "enlace", et: "Quitar la acreditación " + (i + 1) }) + "</div>" : "") +
          radios(r + "agencia", "¿Quién te acreditó?", [["ANECA", "ANECA"], ["regional", "Una agencia regional"]]) +
          (a.agencia === "regional" ? campo(r + "regional", "¿Cuál agencia regional?", { attr: 'list="agencias"' }) : "") +
          campo(r + "categoria", "Categoría", { ops: SX.categorias.map(function (c) { return { v: c, t: c }; }), r: true }) +
          (a.categoria === "Otra" ? campo(r + "categoriaOtra", "¿Cuál categoría?") : "") + "</div>";
      }).join("") + boton("masAcr", "Añadir otra acreditación") : "") +
      "<h2>Sexenios concedidos</h2>" +
      '<div class="dos">' + campo("persona.sexenios", "¿Cuántos sexenios tienes concedidos en este momento?", { ops: [0, 1, 2, 3, 4, 5, 6].map(String), r: true }) +
      (+p.sexenios > 0 ? campo("persona.ultimoAnio", "¿En qué año terminó el último tramo concedido?", { attr: 'inputmode="numeric" maxlength="4"', ayuda: "Los años hasta esa fecha ya no se pueden volver a usar." }) : "") + "</div>" +
      '<datalist id="agencias">' + SX.agenciasRegionales.map(function (x) { return '<option value="' + esc(x) + '">'; }).join("") + "</datalist>";
  }

  /* ---------- paso 2 ---------- */
  function p2() {
    var meses = SX.MESES.map(function (m, i) { return { v: i + 1, t: m }; });
    return '<p class="intro">Primero escribe dónde has trabajado y desde cuándo hasta cuándo. Con eso se llena el calendario y sabrás qué años puedes usar.</p>' +
      "<h2>Dónde has trabajado</h2>" +
      '<p class="ayuda">Añade una fila por cada contrato, nombramiento o beca de investigación en universidades o centros de investigación, españoles o extranjeros, posteriores a tu licenciatura o grado. Si estuviste en dos sitios a la vez, añade los dos: el mes cuenta una sola vez. Si hubo una interrupción, usa dos filas.</p>' +
      e.vinculos.map(function (v, i) {
        var r = "vinculos." + i + ".";
        return '<div class="bloque vinculo"><div class="cab"><h3>Vinculación ' + (i + 1) + "</h3>" + (e.vinculos.length > 1 ? boton("quitarVin", "Quitar", { i: i, cls: "enlace", et: "Quitar la vinculación " + (i + 1) }) : "") + "</div>" +
          campo(r + "centro", "Universidad o centro de investigación", { r: true }) +
          '<div class="fechas"><fieldset><legend>Desde</legend><div class="par">' + sel(r + "mi", "Mes de inicio", meses) + num(r + "ai", "Año de inicio") + "</div></fieldset>" +
          (v.actual ? "" : "<fieldset><legend>Hasta</legend><div class=\"par\">" + sel(r + "mf", "Mes de fin", meses) + num(r + "af", "Año de fin") + "</div></fieldset>") +
          '<label class="check"><input type="checkbox" id="' + idDe(r + "actual") + '" data-b="' + r + 'actual" data-r' + (v.actual ? " checked" : "") + "> Continúo aquí</label></div>" + msgs(r + "ai") + msgs(r + "af") + "</div>";
      }).join("") + boton("masVin", "Añadir otra vinculación") + calendario() + evidencias();
  }
  function sel(r, et, ops) { var v = U.leer(e, r); return '<select id="' + idDe(r) + '" data-b="' + r + '" data-r aria-label="' + et + '"><option value="">mes</option>' + ops.map(function (o) { return '<option value="' + o.v + '"' + (String(v) === String(o.v) ? " selected" : "") + ">" + o.t + "</option>"; }).join("") + "</select>"; }
  function num(r, et) { return '<input id="' + idDe(r) + '" data-b="' + r + '" data-r aria-label="' + et + '" inputmode="numeric" maxlength="4" placeholder="año" value="' + esc(U.leer(e, r)) + '">'; }

  function calendario() {
    var anios = R.aniosConVinculo(e.vinculos), h = '<h2 id="cal">Elige los ' + C.aniosPorTramo + " años de cada tramo</h2>";
    if (!anios.length) return h + '<p class="vacio">El calendario aparecerá cuando completes el inicio y el fin de al menos una vinculación.</p>';
    var valen = anios.filter(function (y) { return !R.anioEvaluado(e, y) && R.mesesDe(e.vinculos, y).n >= C.mesesMinimos; }).length;
    h += '<p>' + (valen >= C.aniosPorTramo ? "Tienes " + valen + " años con al menos " + C.mesesMinimos + " meses de vinculación. Elige " + C.aniosPorTramo + " para cada tramo; no tienen que ser consecutivos." :
      "Tienes " + valen + (valen === 1 ? " año" : " años") + " con al menos " + C.mesesMinimos + " meses de vinculación y un tramo necesita " + C.aniosPorTramo + ". Revisa si falta alguna vinculación por registrar.") + "</p>" +
      '<p class="ayuda">Un año con vinculación y sin publicaciones sí puede entrar en el tramo. Las publicaciones de un año que no entre en el tramo no se pueden presentar.</p>';
    h += '<div class="tabla"><table class="cal"><caption class="oculto">Meses con vinculación por año y asignación a tramos</caption><thead><tr><th scope="col">Año</th>' + SX.MESES.map(function (m) { return '<th scope="col" class="m" title="' + m + '"><span aria-hidden="true">' + m[0].toUpperCase() + '</span><span class="oculto">' + m + "</span></th>"; }).join("") + '<th scope="col" class="n">Meses</th><th scope="col">Asignar a</th></tr></thead><tbody>';
    anios.forEach(function (y) {
      var m = R.mesesDe(e.vinculos, y), ev = R.anioEvaluado(e, y), ok = !ev && m.n >= C.mesesMinimos, en = e.tramos.map(function (t) { return t.anios.indexOf(y) >= 0; });
      h += '<tr class="' + (ok ? "ok" : "no") + (en.indexOf(true) >= 0 ? " elegido" : "") + '"><th scope="row">' + y + "</th>" + m.porMes.map(function (n, i) {
        var quien = m.centros.filter(function (c) { return c.meses.indexOf(i) >= 0; }).map(function (c) { return c.centro; }).join(" y ");
        return '<td class="m"' + (quien ? ' title="' + SX.MESES[i] + ": " + esc(quien) + '"' : "") + '><i class="' + (n > 1 ? "x2" : n ? "x1" : "") + '"></i></td>';
      }).join("") + '<td class="n">' + m.n + "</td><td class=\"asig\">";
      if (!ok && en.indexOf(true) < 0) h += '<span class="motivo">' + (ev ? "Ya evaluado" : R.bloqueo(e, y, 0)) + "</span>";
      else h += e.tramos.map(function (t, i) {
        var b = en[i] ? "" : R.bloqueo(e, y, i);
        return '<button type="button" class="chip" id="y' + y + "_" + i + '" data-a="anio" data-i="' + i + '" data-j="' + y + '" aria-pressed="' + en[i] + '"' + (b ? ' disabled title="' + esc(b) + '"' : "") + ' aria-label="' + y + ", tramo " + (i + 1) + '">Tramo ' + (i + 1) + "</button>";
      }).join("");
      h += "</td></tr>";
    });
    h += '</tbody></table></div><p class="leyenda"><i class="x1"></i> un centro <i class="x2"></i> dos o más centros a la vez <i></i> sin vinculación</p>';
    e.tramos.forEach(function (t, i) {
      var per = R.aniosPerdidos(e, i), r = "tramos." + i + ".anios";
      h += '<div class="resumen" id="' + idDe(r) + '" tabindex="-1"><p><span class="tt">Tramo ' + (i + 1) + "</span> " + (t.anios.length ? t.anios.join(", ") : "sin años todavía") + ' <span class="cuenta">' + t.anios.length + " de " + C.aniosPorTramo + "</span>" + (e.tramos.length > 1 ? " " + boton("quitarTramo", "Quitar tramo", { i: i, cls: "enlace", et: "Quitar el tramo " + (i + 1) }) : "") + "</p>" +
        (per.length ? '<p class="aviso">Al saltarte ' + per.join(", ") + (per.length > 1 ? ", esos años ya no se podrán usar" : ", ese año ya no se podrá usar") + " en solicitudes futuras.</p>" : "") + msgs(r) + "</div>";
    });
    return h + msgs("tramos") + boton("masTramo", "Añadir otro tramo") +
      '<details><summary>Si tu última solicitud fue evaluada negativamente</summary><p>No puedes volver a presentar el mismo tramo. Puedes construir uno nuevo con algunos de los años de esa última solicitud y al menos tres años posteriores a ella. Si es tu caso, escribe a la Coordinación de Investigación antes de elegir los años.</p></details>';
  }
  function evidencias() {
    if (!e.tramos.some(function (t) { return t.anios.length; })) return "";
    return "<h2>Evidencia de cada año</h2>" +
      '<p class="ayuda">Sirven la hoja de servicios, contratos, becas destinadas a investigación o certificados firmados por recursos humanos o por la máxima autoridad del centro. No sirven los documentos firmados por investigadores principales o direcciones de departamento.</p>' +
      e.tramos.map(function (t, i) {
        if (!t.anios.length) return "";
        return '<div class="bloque"><div class="cab"><h3>Tramo ' + (i + 1) + "</h3>" + boton("todoSi", "Tengo evidencia de todos", { i: i, cls: "enlace" }) + "</div><ul class=\"evid\">" + t.anios.map(function (y) {
          var r = "tramos." + i + ".evidencia." + y, v = t.evidencia[y];
          return '<li id="' + idDe(r) + '" tabindex="-1"><div><span class="tt">' + y + "</span> " + esc(R.textoAnio(e.vinculos, y)) + ", " + R.mesesDe(e.vinculos, y).n + ' meses</div><div class="radios" role="radiogroup" aria-label="¿Tienes evidencia de ' + y + '?">' + [["si", "Tengo evidencia"], ["no", "No tengo"]].map(function (o) {
            return '<label><input type="radio" name="' + r + '" id="' + idDe(r) + "_" + o[0] + '" data-b="' + r + '" data-r value="' + o[0] + '"' + (v === o[0] ? " checked" : "") + "> " + o[1] + "</label>";
          }).join("") + "</div>" + msgs(r) + "</li>";
        }).join("") + "</ul></div>";
      }).join("");
  }

  /* ---------- paso 3 ---------- */
  function p3() {
    return '<p class="intro">Cada tramo se defiende con cinco aportaciones principales y hasta dos sustitutorias. Todas deben haberse publicado en los años del tramo.</p>' +
      '<p class="ayuda">Recuerda que el BOE exige depositar cada aportación en un repositorio institucional, temático o generalista, aunque la revista sea de acceso abierto.</p>' +
      e.tramos.map(function (t, i) {
        var r = "tramos." + i + ".", c = R.campo(t.campo), pr = t.aportaciones.filter(function (a) { return a.rol === "principal"; }).length;
        return '<section class="tramo"><h2>Tramo ' + (i + 1) + (t.anios.length ? " <small>" + t.anios.join(", ") + "</small>" : "") + "</h2>" +
          (t.anios.length ? "" : '<p class="aviso">Este tramo aún no tiene años. Elígelos en el paso anterior para poder fechar las aportaciones.</p>') +
          campo(r + "campo", "Campo del BOE en el que te presentas", { ops: SX.campos.map(function (x) { return { v: x.id, t: x.nombre }; }), r: true }) +
          (c && c.nota ? '<p class="nota">' + esc(c.nota) + " Máximo de aportaciones extraordinarias: " + (c.id === "10" ? "dos en Historia, cinco en Artes" : c.maxExtra) + ".</p>" : "") +
          (t.campo === "otro" ? campo(r + "campoOtro", "¿Cuál?", { ops: SX.otrosCampos }) : "") +
          t.aportaciones.map(function (a, j) { return aportacion(t, i, j); }).join("") +
          '<div id="' + idDe(r + "aportaciones") + '" tabindex="-1">' + msgs(r + "aportaciones") + "</div>" +
          (t.aportaciones.length < C.maxPrincipales + C.maxSustitutorias ? boton("masApo", pr < C.maxPrincipales ? "Añadir aportación principal" : "Añadir aportación sustitutoria", { i: i }) : '<p class="ayuda">Ya tienes las siete aportaciones que admite Biblioteca por tramo.</p>') +
          (pr < C.maxPrincipales && t.aportaciones.length ? campo(r + "motivo", "Motivo para presentar menos de cinco principales", { area: 2, ayuda: "Solo se admite con trabajos de relevancia extraordinaria o con permisos, excedencias, discapacidad o bajas de larga duración. Basta con indicar cuál aplica, sin dar detalles personales. Si vas a completar las cinco, déjalo vacío." }) : "") + "</section>";
      }).join("");
  }
  function aportacion(t, i, j) {
    var r = "tramos." + i + ".aportaciones." + j + ".", a = t.aportaciones[j], ops = t.anios.map(String);
    if (a.anio && ops.indexOf(String(a.anio)) < 0) ops = ops.concat({ v: a.anio, t: a.anio + " (fuera del tramo)" });
    return '<div class="bloque apo"><div class="cab"><h3>Aportación ' + (j + 1) + "</h3>" + boton("quitarApo", "Quitar", { i: i, j: j, cls: "enlace", et: "Quitar la aportación " + (j + 1) }) + "</div>" +
      '<div class="doi">' + campo(r + "ident", "DOI", { ayuda: "Si es un libro o capítulo sin DOI, escribe el ISBN. En otro caso, un enlace permanente (Handle, ARK)." }) + boton("doi", "Completar con el DOI", { i: i, j: j }) + "</div>" +
      '<p class="estado" role="status" id="est_' + i + "_" + j + '"></p>' +
      campo(r + "ref", "Referencia completa en formato APA", { area: 3 }) +
      '<div class="tres">' + campo(r + "tipo", "Tipología", { ops: SX.tipologias.map(function (x) { return x.nombre; }), r: true }) + campo(r + "anio", "Año de publicación", { ops: ops, r: true }) + campo(r + "rol", "Se presenta como", { ops: [{ v: "principal", t: "Principal" }, { v: "sustitutoria", t: "Sustitutoria" }], r: true }) + "</div>" +
      (a.tipo === "Otra" ? campo(r + "tipoOtro", "¿Cuál tipología?") : "") + (R.esExtra(a, t.campo) ? '<p class="ayuda">El BOE la considera aportación extraordinaria en este campo.</p>' : "") + "</div>";
  }

  /* ---------- paso 4 ---------- */
  function p4() {
    return '<p class="intro">Con esta información buscamos, dentro de la Facultad, personas con sexenios de tu área que puedan comentar la redacción de tus narrativas.</p>' +
      campo("palabras", "Palabras o conceptos clave de tu área de conocimiento", { ayuda: "Máximo " + C.maxPalabras + ", separados por comas. Usa términos que otra persona de tu área también escribiría.", attr: 'placeholder="Por ejemplo: derecho penal, justicia restaurativa, reincidencia"' }) +
      "<h2>Alguien que conozca tu área</h2>" +
      radios("pares.conoce", "¿Reconoces a algún profesor o profesora de la Facultad que pueda ser tu par en la revisión de narrativas, porque conoce tu área?", [["si", "Sí"], ["no", "No"]]) +
      (e.pares.conoce === "si" ? e.pares.nombres.map(function (n, i) { return '<div class="fila">' + campo("pares.nombres." + i, i ? "Otra persona" : "Nombre y apellidos") + (e.pares.nombres.length > 1 ? boton("quitarPar", "Quitar", { i: i, cls: "enlace" }) : "") + "</div>"; }).join("") + (e.pares.nombres.length < 4 ? boton("masPar", "Añadir otra persona") : "") : "");
  }

  /* ---------- paso 5 ---------- */
  function p5() {
    var mal = errores.filter(function (x) { return !x.aviso && x.paso < 4; }), avs = errores.filter(function (x) { return x.aviso; }), p = e.persona;
    function lista(l, cls) { return '<ul class="' + cls + '">' + l.map(function (x) { return '<li><button type="button" class="enlace" data-a="ir" data-i="' + x.paso + '" data-j="' + x.ruta + '">' + esc(donde(x) + x.msg) + "</button></li>"; }).join("") + "</ul>"; }
    return (mal.length ? '<div class="caja mal"><h2>' + (mal.length === 1 ? "Falta 1 dato" : "Faltan " + mal.length + " datos") + " para poder enviar</h2>" + lista(mal, "pend") + "</div>" : "") +
      (avs.length ? '<div class="caja avi"><h2>Conviene revisar</h2><p>Esto no impide continuar.</p>' + lista(avs, "pend") + "</div>" : "") +
      "<h2>Tu solicitud</h2><dl class=\"dl\">" + dl("Nombre", (p.nombre + " " + p.apellidos).trim()) + dl("Correo", p.correo) + dl("Número de trabajador", p.numTrabajador) + dl("Departamento", p.departamento) + dl("Horas semanales", p.horas) + dl("Acreditación", p.acreditado ? R.textoAcreditaciones(e) : "") + dl("Sexenios concedidos", p.sexenios) + "</dl>" +
      e.tramos.map(function (t, i) {
        return "<h3>Tramo " + (i + 1) + '</h3><dl class="dl">' + dl("Años", t.anios.join(", ")) + dl("Campo", R.nombreCampo(t)) + "</dl><ol class=\"refs\">" + t.aportaciones.map(function (a) { return "<li>" + (esc(a.ref) || "Sin referencia") + ' <span class="cuenta">' + esc(a.rol === "principal" ? "Principal" : "Sustitutoria") + "</span></li>"; }).join("") + "</ol>";
      }).join("") +
      '<dl class="dl">' + dl("Palabras clave", R.conceptos(e.palabras).join(", ")) + dl("Posibles pares", e.pares.conoce === "si" ? e.pares.nombres.filter(Boolean).join("; ") : e.pares.conoce === "no" ? "No reconoce a nadie" : "") + "</dl>" +
      '<div class="caja"><h2>Uso de tus datos</h2><p>La Coordinación de Investigación usará esta información para acompañar tu solicitud de sexenio. A Biblioteca se le enviarán tu nombre y tus aportaciones para pedir el informe bibliométrico. Tu nombre y tus áreas podrán compartirse con colegas de la Facultad para organizar la revisión de narrativas.</p>' +
      '<label class="check" id="c_acepta" tabindex="-1"><input type="checkbox" id="chkAcepta" data-b="acepta" data-r' + (e.acepta ? " checked" : "") + "> He leído cómo se usarán mis datos y confirmo que la información es correcta.</label>" + msgs("acepta") + "</div>" +
      (falloEnvio ? '<p class="error" role="alert">' + esc(falloEnvio) + "</p>" : "");
  }
  function donde(x) { var m = /^tramos\.(\d+)\.aportaciones\.(\d+)/.exec(x.ruta), n = /^tramos\.(\d+)/.exec(x.ruta), v = /^vinculos\.(\d+)/.exec(x.ruta); return m ? "Tramo " + (+m[1] + 1) + ", aportación " + (+m[2] + 1) + ": " : n ? "Tramo " + (+n[1] + 1) + ": " : v ? "Vinculación " + (+v[1] + 1) + ": " : ""; }
  function dl(a, b) { return "<div><dt>" + a + "</dt><dd>" + (esc(b) || '<span class="falta">Sin completar</span>') + "</dd></div>"; }

  function fin() {
    return '<h1 id="titulo" tabindex="-1">Solicitud enviada</h1><p class="intro">' + esc(e.persona.nombre) + (D.prueba ? ", tu información quedó guardada solo en este navegador, porque la aplicación está en modo de prueba" : ", la Coordinación de Investigación ya tiene tu información") + ". Tu referencia es " + D.referencia(id) + ", con fecha " + U.fecha(new Date(enviado)) + ".</p>" +
      '<div class="acciones izq">' + boton("pdf", "Descargar PDF", { cls: "pri" }) + boton("corregir", "Corregir mi solicitud") + '</div><p class="estado" role="status" id="estPdf"></p>' +
      '<p class="ayuda">Puedes corregirla y volver a enviarla desde este mismo navegador: la nueva versión reemplaza a la anterior.</p>' +
      '<h2>Qué sigue</h2><ol class="refs"><li>La Coordinación solicita a Biblioteca tu informe bibliométrico.</li><li>Reúne los documentos que acreditan cada año de vinculación.</li><li>Comprueba que cada aportación esté depositada en un repositorio.</li><li>Empieza a redactar las narrativas de tus aportaciones.</li></ol>' +
      "<details><summary>Registrar a otra persona en este equipo</summary><p>Esto borra de este navegador la solicitud ya enviada. La copia enviada se conserva, pero no podrás corregirla desde aquí.</p>" + boton("otra", "Empezar una solicitud nueva") + "</details>";
  }

  /* ---------- dibujo ---------- */
  function pintar(foco) {
    errores = R.validar(e);
    var act = foco || (document.activeElement && document.activeElement.id);
    document.body.classList.toggle("enviado", !!enviado);
    document.getElementById("pasos").innerHTML = enviado ? "" : PASOS.map(function (n, i) {
      var hecho = i < 4 && visto[i] && !errores.some(function (x) { return x.paso === i && !x.aviso; });
      return '<li><button type="button" data-a="ir" data-i="' + i + '"' + (i === paso ? ' aria-current="step"' : "") + '><span class="num">' + (i + 1) + "</span> " + n + (hecho ? ' <span class="hecho">completo</span>' : "") + "</button></li>";
    }).join("");
    if (enviado) lienzo.innerHTML = fin();
    else lienzo.innerHTML = '<p class="movil">Paso ' + (paso + 1) + " de " + PASOS.length + '</p><h1 id="titulo" tabindex="-1">' + PASOS[paso] + "</h1>" + [p1, p2, p3, p4, p5][paso]() +
      '<div class="acciones">' + (paso ? boton("atras", "Atrás") : "<span></span>") + (paso < 4 ? boton("sigue", "Continuar", { cls: "pri" }) : boton("enviar", ocupado ? "Enviando…" : "Enviar solicitud", { cls: "pri", off: ocupado })) + "</div>";
    if (act) { var el = document.getElementById(act); if (el) el.focus({ preventScroll: !foco }); }
  }
  function ir(n, foco) { paso = n; guardar(); pintar(foco || "titulo"); if (!foco) window.scrollTo(0, 0); }
  function aRuta(p, ruta) {
    visto[p] = true; paso = p; guardar(); pintar();
    var el = document.getElementById(idDe(ruta));
    if (el) { el.scrollIntoView({ block: "center" }); if (el.tagName === "FIELDSET") el = el.querySelector("input") || el; el.focus({ preventScroll: true }); }
  }

  /* ---------- eventos ---------- */
  function limpiarTramos() { /* retira años que dejaron de cumplir al cambiar las vinculaciones */
    e.tramos.forEach(function (t) { Object.keys(t.evidencia).forEach(function (y) { if (t.anios.indexOf(+y) < 0) delete t.evidencia[y]; }); });
  }
  function cambio(ev) {
    var x = ev.target, r = x.getAttribute("data-b");
    if (!r) return;
    if (x.type === "radio" && !x.checked) return;
    U.poner(e, r, x.type === "checkbox" ? x.checked : x.value);
    if (ev.type === "change") {
      if (/\.ident$/.test(r)) { var d = R.identificador(x.value); if (d.tipo === "doi" && d.valor !== x.value) { U.poner(e, r, d.valor); x.value = d.valor; } }
      if (/\.ref$/.test(r)) { var b = r.replace(/ref$/, "anio"), y = R.anioEnReferencia(x.value), t = e.tramos[+r.split(".")[1]]; if (y && !U.leer(e, b) && t.anios.indexOf(y) >= 0) U.poner(e, b, String(y)); }
      /* el redibujo espera a que el foco llegue al siguiente control */
      if (x.hasAttribute("data-r") || visto[paso] || /\.ref$/.test(r)) setTimeout(pintar, 0);
    }
    guardar();
  }
  lienzo.addEventListener("input", cambio);
  lienzo.addEventListener("change", cambio);

  var acc = {
    ir: function (i, j) { if (j) aRuta(i, j); else { visto[paso] = true; ir(i); } },
    atras: function () { ir(paso - 1); },
    sigue: function () {
      visto[paso] = true; errores = R.validar(e);
      var m = errores.filter(function (x) { return x.paso === paso && !x.aviso; })[0];
      if (m) aRuta(paso, m.ruta); else ir(paso + 1);
    },
    masAcr: function () { e.persona.acreditaciones.push(R.nuevaAcreditacion()); },
    quitarAcr: function (i) { e.persona.acreditaciones.splice(i, 1); },
    masVin: function () { e.vinculos.push(R.nuevoVinculo()); return idDe("vinculos." + (e.vinculos.length - 1) + ".centro"); },
    quitarVin: function (i) { e.vinculos.splice(i, 1); },
    masTramo: function () { var n = R.nuevoTramo(), u = e.tramos[e.tramos.length - 1]; if (u) { n.campo = u.campo; n.campoOtro = u.campoOtro; } e.tramos.push(n); },
    quitarTramo: function (i) { var t = e.tramos[i]; if (t.aportaciones.some(function (a) { return a.ref || a.ident; }) && !confirm("Se quitarán también las aportaciones del tramo " + (i + 1) + ". ¿Continuar?")) return; e.tramos.splice(i, 1); },
    anio: function (i, y) { var a = e.tramos[i].anios, k; y = +y; k = a.indexOf(y); if (k >= 0) a.splice(k, 1); else { a.push(y); a.sort(function (p, q) { return p - q; }); } limpiarTramos(); },
    todoSi: function (i) { e.tramos[i].anios.forEach(function (y) { e.tramos[i].evidencia[y] = "si"; }); },
    masApo: function (i) { var l = e.tramos[i].aportaciones, pr = l.filter(function (a) { return a.rol === "principal"; }).length; l.push(R.nuevaAportacion(pr < C.maxPrincipales ? "principal" : "sustitutoria")); return idDe("tramos." + i + ".aportaciones." + (l.length - 1) + ".ident"); },
    quitarApo: function (i, j) { var a = e.tramos[i].aportaciones[j]; if ((a.ref || a.ident) && !confirm("¿Quitar esta aportación?")) return; e.tramos[i].aportaciones.splice(j, 1); },
    masPar: function () { e.pares.nombres.push(""); return idDe("pares.nombres." + (e.pares.nombres.length - 1)); },
    quitarPar: function (i) { e.pares.nombres.splice(i, 1); },
    corregir: function () { enviado = null; paso = 0; return "titulo"; },
    otra: function () { if (!confirm("¿Empezar una solicitud nueva en este navegador?")) return; e = R.nuevoEstado(); id = D.nuevoId(); enviado = null; paso = 0; visto = {}; return "titulo"; }
  };
  var sinPintar = { ir: 1, atras: 1, sigue: 1 };
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-a]"); if (!b || b.disabled) return;
    var a = b.getAttribute("data-a"), i = +b.getAttribute("data-i"), j = b.getAttribute("data-j");
    if (a === "doi") return buscarDoi(i, +j, b);
    if (a === "enviar") return enviar();
    if (a === "pdf") return pdf(b);
    if (!acc[a]) return;
    var foco = acc[a](i, j);
    if (!sinPintar[a]) { guardar(); pintar(foco); }
  });

  /* ---------- DOI ---------- */
  var TIPOS = { "article-journal": "Artículo", article: "Artículo", "journal-article": "Artículo", book: "Libro", monograph: "Libro", "edited-book": "Libro", chapter: "Capítulo de libro", "book-chapter": "Capítulo de libro", "paper-conference": "Aportación a congreso", "proceedings-article": "Aportación a congreso", dataset: "Conjunto de datos", software: "Programa de ordenador o modelo", patent: "Patente", report: "Informe o trabajo técnico" };
  function buscarDoi(i, j, b) {
    var t = e.tramos[i], a = t.aportaciones[j], d = R.identificador(a.ident);
    function di(s) { var x = document.getElementById("est_" + i + "_" + j); if (x) x.textContent = s; }
    if (d.tipo !== "doi") return di("Escribe primero un DOI, por ejemplo 10.1016/j.jebo.2020.01.001.");
    if (a.ref.trim() && !confirm("Ya hay una referencia escrita. ¿Reemplazarla por la del DOI?")) return;
    b.disabled = true; di("Buscando la referencia…");
    var u = "https://doi.org/" + encodeURI(d.valor).replace(/#/g, "%23").replace(/\?/g, "%3F");
    function pide(ac) { var c = new AbortController(), q = setTimeout(function () { c.abort(); }, 15000); return fetch(u, { headers: { Accept: ac }, signal: c.signal }).then(function (r) { clearTimeout(q); if (!r.ok) throw new Error(r.status); return r; }); }
    Promise.all([pide("text/x-bibliography; style=apa; locale=es-ES").then(function (r) { return r.arrayBuffer(); }).then(function (x) { return new TextDecoder("utf-8").decode(x); }),
      pide("application/vnd.citationstyles.csl+json").then(function (r) { return r.json(); }).catch(function () { return {}; })]).then(function (r) {
      var tmp = document.createElement("textarea"); tmp.innerHTML = r[0].replace(/<\/?(i|em|b|sub|sup)>/gi, ""); var ref = tmp.value.replace(/\s+/g, " ").trim();
      if (ref.length < 20) throw new Error("vacía");
      a.ref = ref; a.ident = d.valor; if (!a.tipo && TIPOS[r[1].type]) a.tipo = TIPOS[r[1].type];
      var f = (r[1].issued || {})["date-parts"], y = (f && f[0] && +f[0][0]) || R.anioEnReferencia(ref), fuera = y && t.anios.indexOf(y) < 0;
      if (y && !fuera) a.anio = String(y);
      guardar(); pintar(); di(fuera ? "Referencia completada. Se publicó en " + y + ", un año que no está en este tramo." : "Referencia completada. Revísala antes de continuar.");
    }).catch(function () { b.disabled = false; di("No encontramos ese DOI en este momento. Revísalo o escribe la referencia a mano."); });
  }

  /* ---------- envío y PDF ---------- */
  function limpio() {
    var c = JSON.parse(JSON.stringify(e)), p = c.persona;
    Object.keys(p).forEach(function (k) { if (typeof p[k] === "string") p[k] = p[k].trim(); });
    p.correo = p.correo.toLowerCase(); p.horas = parseFloat(String(p.horas).replace(",", ".")); p.sexenios = +p.sexenios;
    if (!p.sexenios) p.ultimoAnio = "";
    if (p.acreditado !== "si") p.acreditaciones = [];
    p.acreditaciones.forEach(function (a) { if (a.agencia !== "regional") a.regional = ""; if (a.categoria !== "Otra") a.categoriaOtra = ""; });
    delete c.jel; c.palabras = R.conceptos(c.palabras).join(", ");
    c.pares.nombres = c.pares.conoce === "si" ? c.pares.nombres.map(function (n) { return n.trim(); }).filter(Boolean) : [];
    c.vinculos.forEach(function (v) { v.centro = v.centro.trim(); if (v.actual) { v.mf = ""; v.af = ""; } });
    c.tramos.forEach(function (t) {
      if (t.campo !== "otro") t.campoOtro = "";
      if (t.aportaciones.filter(function (a) { return a.rol === "principal"; }).length >= C.maxPrincipales) t.motivo = "";
      t.aportaciones.forEach(function (a) { a.ref = a.ref.replace(/\s+/g, " ").trim(); a.ident = R.identificador(a.ident).valor; if (a.tipo !== "Otra") a.tipoOtro = ""; });
      t.aportaciones.sort(function (a, b) { return (a.rol === "principal" ? 0 : 1) - (b.rol === "principal" ? 0 : 1); });
    });
    return c;
  }
  function enviar() {
    if (ocupado) return;
    [0, 1, 2, 3, 4].forEach(function (i) { visto[i] = true; }); falloEnvio = ""; errores = R.validar(e);
    var m = errores.filter(function (x) { return !x.aviso; });
    if (m.length) { guardar(); if (m[0].paso === 4) aRuta(4, "acepta"); else { pintar("titulo"); window.scrollTo(0, 0); } return; }
    ocupado = true; pintar();
    var c = limpio();
    D.enviar(id, c).catch(function (x) {
      /* Si este navegador perdió la sesión con la que se envió antes, se registra como envío nuevo.
         El panel usa siempre el más reciente de cada correo. */
      if (!x || x.code !== "permission-denied") throw x;
      id = D.nuevoId(); return D.enviar(id, c);
    }).then(function () { ocupado = false; enviado = new Date().toISOString(); guardar(); pintar("titulo"); window.scrollTo(0, 0); },
      function (x) { ocupado = false; if (window.console) console.error(x); falloEnvio = x && x.code === "permission-denied" ? "El servidor rechazó el envío. Avisa a la Coordinación de Investigación; tu borrador sigue guardado aquí." : "No pudimos confirmar el envío. Tu borrador sigue aquí: revisa la conexión y pulsa de nuevo Enviar solicitud."; pintar(); });
  }
  function pdf(b) {
    var s = document.getElementById("estPdf"); b.disabled = true; s.textContent = "Preparando el PDF…";
    SX.pdf(limpio(), id, new Date(enviado)).then(function () { b.disabled = false; s.textContent = "PDF descargado."; }, function () { b.disabled = false; s.textContent = "No se pudo crear el PDF. Recarga la página e inténtalo de nuevo."; });
  }

  document.getElementById("prueba").hidden = !D.prueba;
  if (C.contacto) document.getElementById("contacto").innerHTML = 'Dudas: <a href="mailto:' + esc(C.contacto) + '">' + esc(C.contacto) + "</a>";
  document.getElementById("boe").href = C.boeUrl;
  pintar();
})();
