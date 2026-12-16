/* Panel de la Coordinación: lee las solicitudes y descarga los Excel */
(function () {
  var C = SX.config, R = SX.reglas, U = SX.util, D = SX.datos, esc = U.esc, caja = document.getElementById("panel"), sols = [], malas = 0, hora = null, filtro = "", elegidas = {}, estado = "";
  function di(s) { estado = s; var x = document.getElementById("estado"); if (x) x.textContent = s; }

  function entrada(msg) {
    caja.innerHTML = '<h1>Panel de sexenios</h1><form id="entrar" class="estrecho"><div class="campo"><label for="correo">Correo</label><input id="correo" type="email" autocomplete="username" required></div><div class="campo"><label for="clave">Contraseña</label><input id="clave" type="password" autocomplete="current-password" required></div>' +
      '<p class="error" role="alert">' + esc(msg || "") + '</p><button class="pri">Entrar</button> <button type="button" class="enlace" id="olvido">Olvidé mi contraseña</button></form>';
    document.getElementById("entrar").onsubmit = function (ev) {
      ev.preventDefault(); var b = ev.target.querySelector(".pri"); b.disabled = true;
      D.entrar(document.getElementById("correo").value.trim(), document.getElementById("clave").value).catch(function (x) {
        b.disabled = false; ev.target.querySelector(".error").textContent = /network/.test(x.code) ? "No hay conexión con Firebase. Inténtalo de nuevo." : /too-many/.test(x.code) ? "Demasiados intentos. Espera unos minutos." : "El correo o la contraseña no coinciden.";
      });
    };
    document.getElementById("olvido").onclick = function () {
      var c = document.getElementById("correo").value.trim(), m = caja.querySelector(".error");
      if (!c) { m.textContent = "Escribe primero tu correo."; return; }
      D.recuperar(c).then(function () { m.textContent = "Si el correo tiene acceso, recibirás un enlace para cambiar la contraseña."; }, function () { m.textContent = "No se pudo enviar el enlace. Revisa el correo."; });
    };
  }
  function sinPermiso(s) {
    caja.innerHTML = "<h1>Falta autorizar esta cuenta</h1><p>" + (s.error ? "No se pudo comprobar el permiso. Revisa que las reglas de Firestore estén publicadas. " : "") + "Entraste como " + esc(s.correo) + ", pero la cuenta aún no tiene acceso a las solicitudes. En Firestore, crea un documento en la colección <i>admins</i> con este identificador y recarga la página:</p><p><code>" + esc(s.uid) + '</code></p><button class="sec" data-a="salir">Salir</button>';
  }

  function actualizar() {
    di("Leyendo las solicitudes…");
    return D.listar().then(function (l) {
      malas = 0;
      sols = l.filter(function (s) { try { s.avisos = R.validar(s.datos); R.apoyos(s.datos, []); s.datos.tramos.map(R.nombreCampo); s.datos.pares.nombres.join(); return true; } catch (e) { malas++; return false; } })
        .sort(function (a, b) { return a.enviadoEn - b.enviadoEn; });
      var ult = {}; function k(s) { return s.datos.persona.correo.trim().toLowerCase(); }
      sols.forEach(function (s) { ult[k(s)] = s.id; }); sols.forEach(function (s) { s.vigente = ult[k(s)] === s.id; });
      hora = new Date(); estado = "";
    });
  }
  function visibles() { var q = filtro.toLowerCase(); return sols.filter(function (s) { return !q || (R.apellidosNombre(s.datos) + " " + s.datos.persona.departamento).toLowerCase().indexOf(q) >= 0; }).reverse(); }
  function marcadas() { return sols.filter(function (s) { return elegidas[s.id]; }); }

  function pintar() {
    var vig = sols.filter(function (s) { return s.vigente; });
    caja.innerHTML = '<div class="cab"><h1>Panel de sexenios ' + C.convocatoria + "</h1>" + (D.prueba ? "" : '<button class="enlace" data-a="salir">Salir</button>') + "</div>" +
      "<p>" + vig.length + (vig.length === 1 ? " persona registrada" : " personas registradas") + (hora ? ". Datos leídos el " + U.fecha(hora) : "") + ". Cada descarga vuelve a leer la base de datos.</p>" +
      (malas ? '<p class="error">' + malas + (malas === 1 ? " envío tiene" : " envíos tienen") + " un formato que no se puede leer y no se incluye.</p>" : "") +
      '<div class="acciones izq"><button class="pri" data-a="todas">Descargar todas las respuestas</button><button class="pri" data-a="biblio" id="bBiblio"></button><button class="sec" data-a="leer">Actualizar</button>' + (D.prueba ? '<button class="sec" data-a="ejemplo">Cargar datos de ejemplo</button>' : "") + "</div>" +
      '<p class="estado" role="status" id="estado">' + esc(estado) + '</p><div class="campo estrecho"><label for="filtro">Buscar por nombre o departamento</label><input id="filtro" type="search" value="' + esc(filtro) + '"></div><div id="lista"></div>';
    lista();
  }
  function lista() {
    var v = visibles(), n = marcadas().length;
    document.getElementById("bBiblio").textContent = n ? "Descargar formato de Biblioteca (" + n + (n === 1 ? " elegida)" : " elegidas)") : "Descargar formato de Biblioteca";
    document.getElementById("lista").innerHTML = !sols.length ? '<p class="vacio">Todavía no hay solicitudes. Comparte el enlace del formulario con el profesorado.</p>' : !v.length ? '<p class="vacio">Nadie coincide con la búsqueda.</p>' :
      '<p class="ayuda">Marca personas para pedir a Biblioteca solo sus informes. Sin marcar, se incluyen todas.</p><div class="tabla"><table class="pan"><thead><tr><th scope="col"><span class="oculto">Elegir</span></th><th scope="col">Nombre</th><th scope="col">Departamento</th><th scope="col">Enviada</th><th scope="col">Tramos</th><th scope="col">Por revisar</th><th scope="col"><span class="oculto">Acciones</span></th></tr></thead><tbody>' + v.map(function (s) {
        var e = s.datos, nom = esc(R.apellidosNombre(e));
        return "<tr" + (s.vigente ? "" : ' class="vieja"') + '><td><input type="checkbox" data-id="' + esc(s.id) + '" aria-label="Elegir a ' + nom + '"' + (elegidas[s.id] ? " checked" : "") + (s.vigente ? "" : " disabled") + '></td><th scope="row">' + nom + "<small>" + esc(e.persona.correo) + (s.vigente ? "" : "<br>Hay un envío más reciente con este correo") + "</small></th><td>" + esc(e.persona.departamento) + "</td><td>" + s.enviadoEn.toLocaleDateString("es-ES") + "</td><td>" +
          e.tramos.map(function (t) { return esc(t.anios.join(", ")) + "<small>" + esc(R.nombreCampo(t)) + ", " + t.aportaciones.length + " aportaciones</small>"; }).join("") + "</td><td>" + (s.avisos.map(function (a) { return esc(a.msg); }).join("<br>") || "Nada pendiente") +
          '</td><td><button class="enlace" data-a="pdf" data-id="' + esc(s.id) + '" aria-label="PDF de ' + nom + '">PDF</button> <button class="enlace" data-a="borrar" data-id="' + esc(s.id) + '" aria-label="Eliminar la solicitud de ' + nom + '">Eliminar</button></td></tr>';
      }).join("") + "</tbody></table></div>";
  }
  function bajar(wb, nombre) { return wb.xlsx.writeBuffer().then(function (b) { U.descargar(new Blob([b], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), nombre); di("Descargado: " + nombre); }); }

  caja.addEventListener("input", function (ev) { if (ev.target.id === "filtro") { filtro = ev.target.value; lista(); } });
  caja.addEventListener("change", function (ev) { var i = ev.target.getAttribute("data-id"); if (i) { elegidas[i] = ev.target.checked; var y = window.scrollY; lista(); window.scrollTo(0, y); var x = caja.querySelector('input[data-id="' + i + '"]'); if (x) x.focus(); } });
  caja.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-a]"); if (!b || b.disabled) return;
    var a = b.getAttribute("data-a"), i = b.getAttribute("data-id"), s = sols.filter(function (x) { return x.id === i; })[0], t;
    if (a === "salir") return D.salir();
    b.disabled = true;
    if (a === "leer") t = actualizar().then(pintar);
    if (a === "ejemplo") t = U.cargar("js/ejemplos.js").then(function () { return Promise.all(SX.ejemplos.map(function (x) { return D.enviar(x.id, x.datos); })); }).then(actualizar).then(pintar);
    if (a === "todas" || a === "biblio") t = actualizar().then(function () { pintar(); di("Preparando el Excel…"); return Promise.all([U.cargar("lib/exceljs.min.js"), U.cargar("lib/plantilla-biblioteca.js")]); }).then(function () {
      if (a === "todas") return bajar(SX.excel.respuestas(ExcelJS, sols), "Respuestas_sexenios_" + C.convocatoria + "_" + U.hoy() + ".xlsx");
      var m = marcadas().filter(function (x) { return x.vigente; }), l = m.length ? m : sols.filter(function (x) { return x.vigente; });
      if (!l.length) { di("No hay solicitudes para incluir."); return; }
      return SX.excel.biblioteca(ExcelJS, l).then(function (wb) { return bajar(wb, "Solicitud_informes_bibliometricos_" + C.convocatoria + "_" + U.hoy() + ".xlsx"); });
    });
    if (a === "pdf") t = SX.pdf(s.datos, s.id, s.enviadoEn);
    if (a === "borrar") t = confirm("¿Eliminar definitivamente la solicitud de " + R.apellidosNombre(s.datos) + "? No se puede deshacer.") ? D.eliminar(i).then(function () { delete elegidas[i]; return actualizar(); }).then(pintar) : Promise.resolve();
    t.then(function () { b.disabled = false; }, function (x) { b.disabled = false; if (window.console) console.error(x); di("No se pudo completar. Revisa la conexión e inténtalo de nuevo."); });
  });

  document.getElementById("prueba").hidden = !D.prueba;
  D.sesion(function (s) {
    if (!s) { sols = []; elegidas = {}; return entrada(); }
    if (!s.admin) return sinPermiso(s);
    pintar(); actualizar().then(pintar, function () { di("No se pudieron leer las solicitudes. Revisa la conexión y pulsa Actualizar."); });
  });
})();
