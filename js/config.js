/* ============================================================
   CONFIGURACIÓN: este es el único archivo que necesitas editar
   ============================================================ */
window.SX = window.SX || {};

SX.config = {
  /* 1. Pega aquí los valores de Firebase
        (consola de Firebase > Configuración del proyecto > Tus apps > Web).
        Mientras apiKey esté vacío, la aplicación funciona en modo de prueba:
        guarda todo solo en el navegador de quien la abre. */
  firebase: {
    apiKey: "AIzaSyA_XSB4RmZc6bEIKgHRKAp0exFa6CLs5Cg",
    authDomain: "sexeniosuev.firebaseapp.com",
    projectId: "sexeniosuev",
    appId: "1:363009066669:web:2a365144f99ce600212824"
  },

  /* 2. Datos de la convocatoria */
  convocatoria: "2026",
  ultimoAnio: 2026,          // último año natural que se puede someter a evaluación
  mesesMinimos: 8,           // meses con vinculación que exige cada año
  aniosPorTramo: 6,
  maxPrincipales: 5,
  maxSustitutorias: 2,
  boe: "BOE-A-2026-26168",
  boeUrl: "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-26168",

  /* 3. Correo institucional admitido (si lo cambias, cámbialo también en firestore.rules) */
  dominioCorreo: "universidadeuropea.es",

  /* 4. Correo de contacto que verá el profesorado. Si queda vacío, no se muestra. */
  contacto: "",

  /* 5. Departamentos de la Facultad de Ciencias Sociales y de la Comunicación */
  departamentos: [
    "Empresa",
    "Derecho",
    "Comunicación",
    "Comunicación (Alicante)",
    "Online Educación",
    "Online Derecho",
    "Decanato"
  ],

  /* 6. Máximo de palabras clave por persona */
  maxPalabras: 4
};
