/* Reglas de la convocatoria: cálculo de meses, validación y emparejamiento. Sin interfaz. */
(function () {
  var C = SX.config;
  var R = SX.reglas = {};

  R.nuevaAportacion = function (rol) { return { rol: rol || "principal", tipo: "", tipoOtro: "", ref: "", ident: "", anio: "" }; };
  R.nuevoTramo = function () { return { anios: [], evidencia: {}, campo: "", campoOtro: "", motivo: "", aportaciones: [R.nuevaAportacion()] }; };
  R.nuevoVinculo = function () { return { centro: "", mi: "", ai: "", mf: "", af: "", actual: false }; };
  R.nuevaAcreditacion = function () { return { agencia: "", regional: "", categoria: "", categoriaOtra: "" }; };
  R.nuevoEstado = function () {
    return {
      persona: { nombre: "", apellidos: "", correo: "", correoAlt: "", numTrabajador: "", departamento: "", horas: "",
        acreditado: "", acreditaciones: [R.nuevaAcreditacion()], sexenios: "", ultimoAnio: "" },
      vinculos: [R.nuevoVinculo()],
      tramos: [R.nuevoTramo()],
      palabras: "",
      pares: { conoce: "", nombres: [""] },
      acepta: false
    };
  };

  /* ---------- vinculaciones ---------- */
  R.rango = function (v) {
    if (!v.mi || !v.ai) return null;
    var fin = v.actual ? C.ultimoAnio * 12 + 11 : (v.mf && v.af ? (+v.af) * 12 + (+v.mf) - 1 : null);
    if (fin === null) return null;
    fin = Math.min(fin, C.ultimoAnio * 12 + 11);
    var ini = (+v.ai) * 12 + (+v.mi) - 1;
    return (ini > fin || +v.ai < 1950) ? null : [ini, fin];
  };
  /* Meses distintos con vinculación en un año. Dos centros en el mismo mes cuentan una vez. */
  R.mesesDe = function (vinculos, anio) {
    var cuenta = [0,0,0,0,0,0,0,0,0,0,0,0], centros = {};
    vinculos.forEach(function (v) {
      var r = R.rango(v); if (!r) return;
      for (var m = 0; m < 12; m++) {
        var t = anio * 12 + m;
        if (t < r[0] || t > r[1]) continue;
        var k = v.centro.trim() || "Centro sin nombre";
        if (!centros[k]) centros[k] = {};
        if (!centros[k][m]) { centros[k][m] = 1; cuenta[m]++; }
      }
    });
    var lista = Object.keys(centros).map(function (k) { return { centro: k, meses: Object.keys(centros[k]).map(Number).sort(function (a, b) { return a - b; }) }; });
    return { porMes: cuenta, n: cuenta.filter(Boolean).length, centros: lista };
  };
  R.textoMeses = function (ms) {
    var out = [], i = 0;
    while (i < ms.length) {
      var j = i; while (j + 1 < ms.length && ms[j + 1] === ms[j] + 1) j++;
      out.push(i === j ? SX.MESES3[ms[i]] : SX.MESES3[ms[i]] + " a " + SX.MESES3[ms[j]]); i = j + 1;
    }
    return out.join(", ");
  };
  R.textoAnio = function (vinculos, anio) {
    return R.mesesDe(vinculos, anio).centros.map(function (c) { return c.centro + " (" + R.textoMeses(c.meses) + ")"; }).join("; ");
  };
  R.aniosConVinculo = function (vinculos) {
    var a = {};
    vinculos.forEach(function (v) { var r = R.rango(v); if (r) for (var y = Math.floor(r[0] / 12); y <= Math.floor(r[1] / 12); y++) a[y] = 1; });
    return Object.keys(a).map(Number).sort(function (x, y) { return x - y; });
  };
  R.anioEvaluado = function (e, y) { return +e.persona.sexenios > 0 && e.persona.ultimoAnio && y <= +e.persona.ultimoAnio; };
  /* Motivo por el que un año no puede entrar en el tramo t; cadena vacía si puede. */
  R.bloqueo = function (e, y, t) {
    if (R.anioEvaluado(e, y)) return "Anterior o igual al final de tu último tramo concedido";
    var n = R.mesesDe(e.vinculos, y).n;
    if (n < C.mesesMinimos) return (C.mesesMinimos - n === 1 ? "Falta 1 mes" : "Faltan " + (C.mesesMinimos - n) + " meses");
    for (var i = 0; i < e.tramos.length; i++) if (i !== t && e.tramos[i].anios.indexOf(y) >= 0) return "Ya está en el tramo " + (i + 1);
    if (e.tramos[t].anios.indexOf(y) < 0 && e.tramos[t].anios.length >= C.aniosPorTramo) return "El tramo ya tiene " + C.aniosPorTramo + " años";
    return "";
  };
  /* Años intermedios que se pierden para el futuro (art. 12 de la Orden de 2 de diciembre de 1994) */
  R.aniosPerdidos = function (e, t) {
    var a = e.tramos[t].anios; if (a.length < 2) return [];
    var usados = [].concat.apply([], e.tramos.map(function (x) { return x.anios; })), out = [];
    for (var y = Math.min.apply(0, a) + 1; y < Math.max.apply(0, a); y++) if (usados.indexOf(y) < 0) out.push(y);
    return out;
  };

  /* ---------- aportaciones ---------- */
  R.campo = function (id) { return SX.campos.filter(function (c) { return c.id === id; })[0]; };
  R.nombreCampo = function (t) { if (t.campo === "otro") return t.campoOtro || ""; var c = R.campo(t.campo); return c ? c.nombre : ""; };
  R.esExtra = function (a, campo) {
    var t = SX.tipologias.filter(function (x) { return x.nombre === a.tipo; })[0];
    return !!(t && t.extra && !(t.ordinariaEn && t.ordinariaEn.indexOf(campo) >= 0));
  };
  R.nombreTipo = function (a) { return a.tipo === "Otra" ? (a.tipoOtro || "Otra") : a.tipo; };
  R.identificador = function (s) {
    s = (s || "").trim();
    if (!s) return { tipo: "", valor: "" };
    var d = s.replace(/^(https?:\/\/)?(dx\.)?doi\.org\//i, "").replace(/^doi:\s*/i, "");
    if (/^10\.\d{4,9}\/\S+$/.test(d)) return { tipo: "doi", valor: d.replace(/[.,;]+$/, "") };
    var isbn = s.replace(/^isbn(-1[03])?:?\s*/i, "").replace(/[\s-]/g, "").toUpperCase();
    if (/^(97[89]\d{10}|\d{9}[\dX])$/.test(isbn)) {
      var suma = 0, i;
      if (isbn.length === 13) { for (i = 0; i < 13; i++) suma += +isbn[i] * (i % 2 ? 3 : 1); if (suma % 10) return { tipo: "mal", valor: s }; }
      else { for (i = 0; i < 10; i++) suma += (isbn[i] === "X" ? 10 : +isbn[i]) * (10 - i); if (suma % 11) return { tipo: "mal", valor: s }; }
      return { tipo: "isbn", valor: s.replace(/^isbn(-1[03])?:?\s*/i, "") };
    }
    if (/^https?:\/\/\S+\.\S+$/i.test(s) || /^(ark:|swh:)\S+$/i.test(s) || /^(hdl:)?\d{3,}(\.\d+)*\/\S+$/i.test(s)) return { tipo: "url", valor: s };
    return { tipo: "mal", valor: s };
  };
  R.anioEnReferencia = function (ref) { var m = /\((?:[^()]*?\D)?((?:19|20)\d{2})[a-z]?(?:,[^()]*)?\)/.exec(ref || ""); return m ? +m[1] : null; };

  /* ---------- validación ----------
     Devuelve [{paso, ruta, msg, aviso}]. aviso: true no impide enviar. */
  R.validar = function (e) {
    var out = [], p = e.persona;
    function err(paso, ruta, msg) { out.push({ paso: paso, ruta: ruta, msg: msg }); }
    function avi(paso, ruta, msg) { out.push({ paso: paso, ruta: ruta, msg: msg, aviso: true }); }
    var mail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!p.nombre.trim()) err(0, "persona.nombre", "Escribe tu nombre.");
    if (!p.apellidos.trim()) err(0, "persona.apellidos", "Escribe tus apellidos.");
    if (!p.correo.trim()) err(0, "persona.correo", "Escribe tu correo institucional.");
    else if (!mail.test(p.correo.trim()) || p.correo.trim().toLowerCase().split("@")[1] !== C.dominioCorreo) err(0, "persona.correo", "Usa tu correo institucional, terminado en @" + C.dominioCorreo + ".");
    if (p.correoAlt.trim() && !mail.test(p.correoAlt.trim())) err(0, "persona.correoAlt", "Revisa este correo: le falta la arroba o el dominio.");
    if (!/^\d{1,10}$/.test(p.numTrabajador.trim())) err(0, "persona.numTrabajador", "Escribe tu número de trabajador, solo con cifras.");
    if (!p.departamento) err(0, "persona.departamento", "Elige tu departamento.");
    var h = parseFloat(String(p.horas).replace(",", "."));
    if (!/^\d+([.,]\d+)?$/.test(String(p.horas).trim()) || !(h > 0 && h <= 40)) err(0, "persona.horas", "Escribe las horas semanales con un número mayor que 0 y hasta 40.");
    if (!p.acreditado) err(0, "persona.acreditado", "Indica si tienes alguna acreditación.");
    if (p.acreditado === "si") p.acreditaciones.forEach(function (a, i) {
      var r = "persona.acreditaciones." + i + ".";
      if (!a.agencia) err(0, r + "agencia", "Indica qué agencia te acreditó.");
      if (a.agencia === "regional" && !a.regional.trim()) err(0, r + "regional", "Escribe qué agencia regional te acreditó.");
      if (!a.categoria) err(0, r + "categoria", "Elige la categoría.");
      if (a.categoria === "Otra" && !a.categoriaOtra.trim()) err(0, r + "categoriaOtra", "Escribe cuál es la categoría.");
    });
    if (!/^[0-6]$/.test(String(p.sexenios))) err(0, "persona.sexenios", "Indica cuántos sexenios tienes concedidos.");
    if (+p.sexenios > 0) {
      var u = +p.ultimoAnio;
      if (!/^\d{4}$/.test(String(p.ultimoAnio)) || u < 1980 || u > C.ultimoAnio) err(0, "persona.ultimoAnio", "Escribe el último año del último tramo concedido (cuatro cifras).");
    }

    e.vinculos.forEach(function (v, i) {
      var r = "vinculos." + i + ".";
      if (!v.centro.trim()) err(1, r + "centro", "Escribe el nombre de la universidad o centro.");
      var okI = v.mi && /^\d{4}$/.test(v.ai) && +v.ai >= 1950 && +v.ai <= C.ultimoAnio;
      if (!okI) err(1, r + "ai", "Completa el mes y el año de inicio.");
      var okF = v.actual || (v.mf && /^\d{4}$/.test(v.af));
      if (!okF) err(1, r + "af", "Completa el mes y el año de fin, o marca que continúas.");
      if (okI && okF && !R.rango(v)) err(1, r + "af", "La fecha de fin es anterior a la de inicio.");
    });

    if (!e.tramos.length) err(1, "tramos", "Añade al menos un tramo.");
    var vistos = {};
    e.tramos.forEach(function (t, i) {
      var r = "tramos." + i + ".", n = t.anios.length, nom = e.tramos.length > 1 ? "El tramo " + (i + 1) : "El tramo";
      if (n !== C.aniosPorTramo) err(1, r + "anios", nom + " tiene " + n + (n === 1 ? " año" : " años") + " y necesita " + C.aniosPorTramo + ".");
      t.anios.forEach(function (y) {
        var b = R.bloqueo(e, y, i);
        if (b) err(1, r + "anios", "El año " + y + " no puede estar en el tramo " + (i + 1) + ": " + b.charAt(0).toLowerCase() + b.slice(1) + ".");
        if (!t.evidencia[y]) err(1, r + "evidencia." + y, "Indica si tienes evidencia de " + y + ".");
        else if (t.evidencia[y] === "no") avi(1, r + "evidencia." + y, "Sin un documento que acredite " + y + ", ese año no se podrá someter a evaluación. Consíguelo antes de que abra la convocatoria.");
      });

      if (!t.campo) err(2, r + "campo", "Elige el campo en el que te presentas.");
      if (t.campo === "otro" && !t.campoOtro) err(2, r + "campoOtro", "Elige cuál de los otros campos.");
      var pr = t.aportaciones.filter(function (a) { return a.rol === "principal"; }).length, su = t.aportaciones.length - pr;
      if (!t.aportaciones.length) err(2, r + "aportaciones", "Añade las aportaciones del tramo " + (i + 1) + ".");
      if (pr > C.maxPrincipales) err(2, r + "aportaciones", "Hay " + pr + " aportaciones principales y el máximo es " + C.maxPrincipales + ". Pasa alguna a sustitutoria.");
      if (su > C.maxSustitutorias) err(2, r + "aportaciones", "Hay " + su + " aportaciones sustitutorias y el máximo es " + C.maxSustitutorias + ".");
      if (t.aportaciones.length && pr < C.maxPrincipales && !t.motivo.trim()) err(2, r + "motivo", "Con menos de " + C.maxPrincipales + " aportaciones principales necesitas explicar el motivo.");
      t.aportaciones.forEach(function (a, j) {
        var q = r + "aportaciones." + j + ".";
        if (!a.tipo) err(2, q + "tipo", "Elige la tipología.");
        if (a.tipo === "Otra" && !a.tipoOtro.trim()) err(2, q + "tipoOtro", "Escribe la tipología.");
        if (a.ref.trim().length < 20) err(2, q + "ref", "Escribe la referencia completa en formato APA.");
        var id = R.identificador(a.ident);
        if (!id.tipo) err(2, q + "ident", "Escribe el DOI. Si es un libro o capítulo sin DOI, el ISBN; en otro caso, un enlace permanente.");
        else if (id.tipo === "mal") err(2, q + "ident", "No parece un DOI (10.xxxx/…), un ISBN válido ni un enlace permanente.");
        if (!a.anio) err(2, q + "anio", "Elige el año de publicación.");
        else if (t.anios.indexOf(+a.anio) < 0) err(2, q + "anio", "El año " + a.anio + " no forma parte del tramo. Cambia la aportación o los años.");
        else { var yr = R.anioEnReferencia(a.ref); if (yr && yr !== +a.anio) avi(2, q + "anio", "La referencia dice " + yr + " y elegiste " + a.anio + ". Solo es correcto si se publicó primero en línea."); }
        /* Varios capítulos de un mismo libro comparten ISBN, por eso solo se compara el DOI y el enlace */
        if (id.tipo === "doi" || id.tipo === "url") { var k = id.valor.toLowerCase(); if (vistos[k]) err(2, q + "ident", "Este identificador ya está en la " + vistos[k] + "."); else vistos[k] = "aportación " + (j + 1) + " del tramo " + (i + 1); }
      });
      var c = R.campo(t.campo), ex = t.aportaciones.filter(function (a) { return R.esExtra(a, t.campo); }).length;
      if (c && c.maxExtra !== null && ex > c.maxExtra) avi(2, r + "aportaciones", "Tienes " + ex + " aportaciones extraordinarias y este campo admite " + c.maxExtra + (c.id === "10" ? " en Historia y cinco en Artes." : "."));
    });

    var con = R.conceptos(e.palabras);
    if (!con.length) err(3, "palabras", "Escribe al menos una palabra o concepto clave.");
    else if (con.length > C.maxPalabras) err(3, "palabras", "Escribiste " + con.length + " conceptos y el máximo es " + C.maxPalabras + ". Deja los que mejor definen tu área.");
    else if (con.some(function (x) { return x.length > 60; })) err(3, "palabras", "Separa los conceptos con comas y usa pocas palabras en cada uno.");
    if (!e.pares.conoce) err(3, "pares.conoce", "Indica si reconoces a alguien que pueda ser tu par.");
    if (e.pares.conoce === "si" && !e.pares.nombres.some(function (n) { return n.trim(); })) err(3, "pares.nombres.0", "Escribe al menos un nombre.");
    if (!e.acepta) err(4, "acepta", "Marca la casilla para continuar.");
    return out;
  };

  /* ---------- nombres y emparejamiento ---------- */
  R.apellidosNombre = function (e) { return e.persona.apellidos.trim() + ", " + e.persona.nombre.trim(); };
  R.textoAcreditaciones = function (e) {
    if (e.persona.acreditado !== "si") return "No";
    return e.persona.acreditaciones.map(function (a) {
      return (a.categoria === "Otra" ? a.categoriaOtra : a.categoria) + " (" + (a.agencia === "regional" ? a.regional : "ANECA") + ")";
    }).join("; ");
  };
  /* ---------- palabras clave ---------- */
  R.conceptos = function (s) {
    var vistos = {};
    return String(s || "").split(/[,;\n]+/).map(function (x) { return x.replace(/\s+/g, " ").trim().replace(/\.$/, ""); })
      .filter(function (x) { var k = raices(x).join(" ") || x.toLowerCase(); if (!x || vistos[k]) return false; vistos[k] = 1; return true; });
  };
  /* Compara sin mayúsculas, tildes ni plurales, y omite palabras demasiado generales */
  var VACIAS = " de del la el los las un una y e o u en con por para al a su sus the of and in for on to ";
  var GENERALES = " economia economic social analisis analysi estudio study investigacion research teoria theory modelo model ciencia science sistema system metodo method nuevo general internacional international ".split(" ");
  function raices(x) {
    return x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^\p{L}\p{N}]+/u).filter(function (w) { return w && VACIAS.indexOf(" " + w + " ") < 0; })
      .map(function (w) { return w.length > 4 && /[^aeiou]es$/.test(w) ? w.slice(0, -2) : w.length > 3 && /s$/.test(w) ? w.slice(0, -1) : w; });
  }
  /* Parejas de conceptos iguales (3 puntos) o que comparten una palabra significativa (1 punto) */
  R.enComun = function (a, b) {
    var out = { puntos: 0, textos: [] };
    R.conceptos(a).forEach(function (x) {
      var rx = raices(x);
      R.conceptos(b).forEach(function (y) {
        var ry = raices(y), igual = rx.length && rx.join(" ") === ry.join(" ");
        if (!igual && !rx.some(function (w) { return GENERALES.indexOf(w) < 0 && ry.indexOf(w) >= 0; })) return;
        out.puntos += igual ? 3 : 1; out.textos.push(x.toLowerCase() === y.toLowerCase() ? x : x + " / " + y);
      });
    });
    return out;
  };
  /* Personas con al menos un sexenio que comparten palabras clave o campo con e */
  R.apoyos = function (e, todos) {
    return todos.filter(function (q) { return q !== e && +q.persona.sexenios > 0 && q.persona.correo.toLowerCase().trim() !== e.persona.correo.toLowerCase().trim(); }).map(function (q) {
      var com = R.enComun(e.palabras, q.palabras);
      var cq = q.tramos.map(R.nombreCampo), campos = e.tramos.map(R.nombreCampo).filter(function (c, i, a) { return c && cq.indexOf(c) >= 0 && a.indexOf(c) === i; });
      return { persona: q, comunes: com.textos, campos: campos, puntos: com.puntos * 2 + campos.length };
    }).filter(function (x) { return x.puntos > 0; }).sort(function (a, b) { return b.puntos - a.puntos || +b.persona.persona.sexenios - +a.persona.persona.sexenios; });
  };
})();
