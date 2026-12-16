/* Acceso a datos: Firebase si está configurado; si no, modo de prueba en este navegador */
(function () {
  var D = SX.datos = {}, C = SX.config, cfg = C.firebase, COL = "solicitudes", K = "sexenios_prueba";
  D.prueba = !cfg.apiKey;
  D.ls = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  D.nuevoId = function () {
    var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", b = new Uint8Array(20), s = "";
    crypto.getRandomValues(b); b.forEach(function (x) { s += a[x % a.length]; }); return s;
  };
  D.referencia = function (id) { return id.slice(0, 4) + "-" + id.slice(4, 8); };

  if (D.prueba) {
    D.enviar = function (id, e) {
      var t = D.ls.get(K) || {}; t[id] = { datos: e, enviadoEn: new Date().toISOString() };
      return D.ls.set(K, t) ? Promise.resolve() : Promise.reject(new Error("almacenamiento"));
    };
    D.listar = function () { var t = D.ls.get(K) || {}; return Promise.resolve(Object.keys(t).map(function (id) { return { id: id, datos: t[id].datos, enviadoEn: new Date(t[id].enviadoEn) }; })); };
    D.eliminar = function (id) { var t = D.ls.get(K) || {}; delete t[id]; D.ls.set(K, t); return Promise.resolve(); };
    D.sesion = function (cb) { cb({ admin: true }); };
    return;
  }

  var app = FB.initializeApp(cfg), auth = FB.getAuth(app), db = FB.getFirestore(app);
  if (C.emulador) { FB.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); FB.connectFirestoreEmulator(db, "127.0.0.1", 8080); }
  function conLimite(p) { return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new Error("tiempo")); }, 20000); })]); }
  /* El profesorado entra con una sesión anónima: solo sirve para que cada quien pueda corregir lo suyo */
  function usuario() {
    return new Promise(function (si, no) {
      var fin = FB.onAuthStateChanged(auth, function (u) { fin(); if (u) si(u); else FB.signInAnonymously(auth).then(function (c) { si(c.user); }, no); }, no);
    });
  }
  D.enviar = function (id, e) {
    return conLimite(usuario().then(function (u) {
      return FB.setDoc(FB.doc(db, COL, id), { propietario: u.uid, convocatoria: C.convocatoria, correo: e.persona.correo, datos: e, enviadoEn: FB.serverTimestamp() });
    }));
  };
  D.listar = function () {
    return conLimite(FB.getDocsFromServer(FB.collection(db, COL))).then(function (s) {
      return s.docs.map(function (d) { var x = d.data(); return { id: d.id, datos: x.datos, convocatoria: x.convocatoria, enviadoEn: x.enviadoEn.toDate() }; })
        .filter(function (x) { return x.convocatoria === C.convocatoria; });
    });
  };
  D.eliminar = function (id) { return conLimite(FB.deleteDoc(FB.doc(db, COL, id))); };
  D.entrar = function (c, p) { return FB.signInWithEmailAndPassword(auth, c, p); };
  D.recuperar = function (c) { return FB.sendPasswordResetEmail(auth, c); };
  D.salir = function () { return FB.signOut(auth); };
  D.sesion = function (cb) {
    FB.onAuthStateChanged(auth, function (u) {
      if (!u || u.isAnonymous) return cb(null);
      FB.getDoc(FB.doc(db, "admins", u.uid)).then(function (d) { cb({ admin: d.exists(), uid: u.uid, correo: u.email }); },
        function () { cb({ admin: false, error: true, uid: u.uid, correo: u.email }); });
    });
  };
})();
