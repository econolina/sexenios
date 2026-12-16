# Aplicativo de sexenios, Facultad de Ciencias Sociales y de la Comunicación (UEV)

Dos páginas:

- `index.html`: formulario para el profesorado. Al enviar, descargan su PDF.
- `panel.html`: acceso de la Coordinación. Descarga dos Excel (todas las respuestas y el formato de Biblioteca), siempre con los datos del momento.

Este repositorio contiene solo la aplicación. Los datos del profesorado viven en Firebase y nunca pasan por GitHub. No subas aquí los Excel que descargues.

## Probar sin configurar nada

Abre `index.html` y `panel.html` con doble clic. Mientras no haya datos de Firebase en `js/config.js`, la aplicación funciona en modo de prueba: guarda todo en tu navegador. El panel tiene un botón para cargar tres personas ficticias.

## Parte A. Firebase

Los nombres de los menús pueden variar un poco según la versión de la consola.

1. Entra en <https://console.firebase.google.com> y crea un proyecto. Google Analytics no hace falta.
2. *Base de datos.* Abre Firestore Database y pulsa Crear base de datos. Deja el identificador `(default)`, elige una ubicación en la Unión Europea (por ejemplo `europe-southwest1`, Madrid) y el modo de producción. La ubicación no se puede cambiar después.
3. *Reglas.* En la pestaña Reglas, borra lo que haya, pega el contenido completo de `firestore.rules` y pulsa Publicar.
4. *Acceso.* Abre Authentication, pulsa Comenzar y, en Método de acceso, activa dos proveedores: Correo electrónico/contraseña y Anónimo. El segundo permite que el profesorado envíe sin crear una cuenta.
5. *Tu cuenta.* En la pestaña Usuarios, añade un usuario con tu correo y una contraseña larga. Copia el UID que aparece en la lista.
6. *Tu permiso.* En Firestore, pestaña Datos, inicia una colección llamada `admins`. Como ID del documento pega tu UID. Añade un campo cualquiera, por ejemplo `nombre`, y guarda. Repite los pasos 5 y 6 para cada persona que deba entrar al panel.
7. *Conexión.* En Configuración del proyecto, sección Tus apps, añade una app web (sin Hosting). Copia los valores `apiKey`, `authDomain`, `projectId` y `appId` en `js/config.js`.

La `apiKey` de Firebase no es una contraseña: solo identifica el proyecto y puede estar en un repositorio público. Lo que protege los datos son las reglas del paso 3. GitHub puede avisarte de que encontró una clave; en este caso es normal.

## Parte B. GitHub

1. Crea un repositorio, por ejemplo `sexenios`. Debe ser público si tu cuenta es gratuita.
2. Con Add file > Upload files, arrastra todo el contenido de esta carpeta (no la carpeta en sí) y confirma.
3. En Settings > Pages, elige Deploy from a branch, rama `main`, carpeta `/ (root)`, y guarda.
4. En unos minutos tendrás:
   - Formulario: `https://TU-USUARIO.github.io/sexenios/`
   - Panel: `https://TU-USUARIO.github.io/sexenios/panel.html`

## Parte C. Comprobar antes de compartir

1. Envía una solicitud de prueba desde el formulario. No debe aparecer la franja amarilla de modo de prueba.
2. Entra al panel y comprueba que aparece y que los dos Excel se descargan.
3. Abre el panel en una ventana privada: debe pedir contraseña.
4. Pulsa Corregir en el formulario, cambia algo y vuelve a enviar: en el panel debe seguir habiendo una sola fila.
5. Elimina la solicitud de prueba desde el panel.

## Qué puedes cambiar

Todo está en `js/config.js`: convocatoria, último año evaluable, departamentos, correo de contacto y número máximo de palabras clave. Si cambias el dominio del correo, cámbialo también en `firestore.rules` y vuelve a publicarlas.

## Cómo funciona

- El profesorado no crea cuenta. El borrador se guarda en su navegador y puede corregir lo enviado desde ese mismo navegador.
- Si alguien envía dos veces desde equipos distintos, el panel usa el envío más reciente de cada correo y deja el anterior marcado.
- Nadie puede leer las solicitudes salvo las cuentas de la colección `admins`.
- El formulario comprueba que el correo sea del dominio institucional, pero no que pertenezca a quien escribe.
- Cada año cuenta los meses distintos con vinculación. Dos centros en el mismo mes suman uno.
- Para el año en curso, "Continúo aquí" cuenta hasta diciembre.
- La hoja Apoyos del Excel completo cruza a cada solicitante con personas que tienen sexenios y comparten palabras clave o campo del BOE. Ignora mayúsculas, tildes y plurales, pero no reconoce sinónimos ni traducciones: revisa también la columna con las palabras clave.
- El Excel de Biblioteca se escribe sobre su plantilla original. Si una persona presenta dos tramos, se indica junto a su nombre.

## Fuentes de las reglas

- Campos, aportaciones y máximos de extraordinarias: BOE-A-2026-26168, de 12 de diciembre de 2026.
- Ocho meses de vinculación, años no consecutivos y evidencia admitida: preguntas frecuentes de ANECA de la convocatoria 2025 y Orden de 2 de diciembre de 1994. Conviene revisarlas cuando se publique la nueva convocatoria.

## Componentes incluidos en `lib/`

Firebase (Apache 2.0), ExcelJS (MIT), jsPDF y AutoTable (MIT), tipografías Hanken Grotesk y Liberation Sans (OFL).
