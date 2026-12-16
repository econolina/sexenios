/* Datos ficticios para probar el panel. Solo se usan en modo de prueba. */
(function () {
  function persona(id, nombre, apellidos, dep, sex, ult, campo, palabras, base) {
    var anios = [0, 1, 2, 4, 5, 6].map(function (x) { return base + x; }), ev = {}; anios.forEach(function (y, i) { ev[y] = (id[0] === "D" && i === 1) ? "no" : "si"; });
    return { id: id, datos: {
      persona: { nombre: nombre, apellidos: apellidos, correo: (nombre + ".ejemplo@universidadeuropea.es").toLowerCase(), correoAlt: "", numTrabajador: "0000" + id.charCodeAt(0), departamento: dep, horas: 37.5, acreditado: "si", acreditaciones: [{ agencia: "ANECA", regional: "", categoria: SX.categorias[0], categoriaOtra: "" }], sexenios: sex, ultimoAnio: ult },
      vinculos: [{ centro: "Universidad de Ejemplo", mi: "9", ai: String(base - 1), mf: "8", af: String(base + 4), actual: false }, { centro: "Universidad Europea de Valencia", mi: "2", ai: String(base + 4), mf: "", af: "", actual: true }],
      tramos: [{ anios: anios, evidencia: ev, campo: campo, campoOtro: "", motivo: "", aportaciones: anios.slice(0, 5).map(function (y, i) {
        return { rol: "principal", tipo: i === 3 ? "Capítulo de libro" : "Artículo", tipoOtro: "", ref: apellidos.split(" ")[0] + ", " + nombre[0] + ". (" + y + "). Título ficticio número " + (i + 1) + ". Revista de Ejemplo, " + (i + 3) + "(1), 1-20.", ident: "10.0000/ejemplo." + id[0].toLowerCase() + (i + 1), anio: String(y) };
      }) }],
      palabras: palabras, pares: { conoce: "no", nombres: [] }, acepta: true
    } };
  }
  SX.ejemplos = [
    persona("DDDDDDDDDDDDDDDDDDDD", "Ana", "Prueba Uno", "Empresa", 0, "", "8", "normas sociales, experimentos de campo, consumo responsable", 2019),
    persona("EEEEEEEEEEEEEEEEEEEE", "Luis", "Prueba Dos", "Derecho", 2, "2018", "9", "derecho penal, justicia restaurativa", 2019),
    persona("FFFFFFFFFFFFFFFFFFFF", "Eva", "Prueba Tres", "Comunicación", 1, "2016", "8", "publicidad digital, norma social, redes sociales", 2018)
  ];
})();
