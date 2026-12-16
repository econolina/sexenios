/* Catálogos: campos del BOE, tipologías, acreditaciones y meses */
window.SX = window.SX || {};

/* Campos afines a Ciencias Sociales. Nombres literales de la Sección II de BOE-A-2026-26168.
   maxExtra: máximo de aportaciones extraordinarias que admite cada campo. */
SX.campos = [
  { id: "7.1", nombre: "Subcampo 7.1 Ciencias Sociales y Estudios de Género", maxExtra: 2,
    nota: "Se valoran preferentemente artículos, libros y capítulos. En Antropología y Comunicación también obras audiovisuales." },
  { id: "7.2", nombre: "Subcampo 7.2 Ciencias del Comportamiento y de la Educación", maxExtra: 2,
    nota: "Se valoran preferentemente artículos, libros y capítulos. En Ciencias de la Educación también obras audiovisuales. Las guías didácticas o innovaciones sin vínculo explícito con investigación solo se valoran de forma excepcional." },
  { id: "8", nombre: "Campo 8. Ciencias Económicas y Empresariales", maxExtra: 2,
    nota: "Se valoran preferentemente artículos, libros, capítulos y patentes." },
  { id: "9", nombre: "Campo 9. Derecho", maxExtra: 1,
    nota: "Se valoran preferentemente libros, capítulos y artículos. Es el campo más restrictivo: admite una sola aportación extraordinaria." },
  { id: "10", nombre: "Campo 10. Historia y Artes", maxExtra: 2,
    nota: "Se valoran preferentemente artículos, libros y capítulos. El máximo de extraordinarias es dos en las áreas de Historia y cinco en las de Artes." },
  { id: "11", nombre: "Campo 11. Filosofía, Filología y Lingüística", maxExtra: 2,
    nota: "Se valoran preferentemente libros, artículos, ediciones críticas o filológicas, capítulos, comisariado o traducciones especializadas, según el área." },
  { id: "0", nombre: "Campo 0. Interdisciplinar y multidisciplinar", maxExtra: 2,
    nota: "Para trayectorias claramente interdisciplinares, o multidisciplinares con al menos dos aportaciones en dos campos diferentes. Hay que justificar por qué no encajan en un solo campo." },
  { id: "otro", nombre: "Otro campo del BOE", maxExtra: null, nota: "" }
];
SX.otrosCampos = [
  "Campo 1. Matemáticas y Física",
  "Campo 2. Química",
  "Campo 3. Biología Celular y Molecular y Ciencias Biomédicas Básicas",
  "Campo 4. Medicina y Especialidades Sanitarias",
  "Campo 5. Ciencias de la Naturaleza",
  "Subcampo 6.1 Tecnologías Mecánicas y de la Producción",
  "Subcampo 6.2 Ingenierías de la Comunicación, Computación y Electrónica",
  "Subcampo 6.3 Arquitectura, Ingeniería Civil, Construcción y Urbanismo"
];

/* extra: true si el BOE la trata como extraordinaria; ordinariaEn: campos donde figura como ordinaria */
SX.tipologias = [
  { nombre: "Artículo" }, { nombre: "Libro" }, { nombre: "Capítulo de libro" }, { nombre: "Patente" },
  { nombre: "Edición crítica o filológica", extra: true, ordinariaEn: ["11"] },
  { nombre: "Traducción especializada", extra: true, ordinariaEn: ["11"] },
  { nombre: "Comisariado de exposición", extra: true, ordinariaEn: ["11"] },
  { nombre: "Aportación a congreso", extra: true },
  { nombre: "Informe o trabajo técnico", extra: true },
  { nombre: "Conjunto de datos", extra: true },
  { nombre: "Programa de ordenador o modelo", extra: true },
  { nombre: "Obra audiovisual", extra: true },
  { nombre: "Obra o proyecto artístico", extra: true },
  { nombre: "Otra" }
];

SX.categorias = ["Contratado Doctor / Profesor de Universidad Privada", "Titular de Universidad", "Catedrático/a de Universidad", "Otra"];
SX.agenciasRegionales = ["AVAP (Comunitat Valenciana)", "AQU Catalunya", "ACCUA (Andalucía)", "Unibasq (País Vasco)", "ACSUCYL (Castilla y León)", "ACSUG (Galicia)", "Fundación Madri+d", "ACPUA (Aragón)", "ACCUEE (Canarias)", "AQUIB (Illes Balears)"];

SX.MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
SX.MESES3 = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
