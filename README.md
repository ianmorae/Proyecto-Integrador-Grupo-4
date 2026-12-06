# Sistema de Gestión de Cursos y Desarrollo Curricular

Aplicación web para el Departamento de Desarrollo Curricular y Docente de la Universidad CENFOTEC.

Proyecto final del curso **SOFT-11C1 — Proyecto Integrador 1** · Equipo 4: **IntegraCode**.

## Índice

1. [Descripción](#descripción)
2. [Equipo](#equipo)
3. [Tecnologías](#tecnologías)
4. [Instalación y ejecución](#instalación-y-ejecución)
5. [Usuarios de prueba](#usuarios-de-prueba)
6. [Cómo usar la aplicación](#cómo-usar-la-aplicación)
7. [Pruebas](#pruebas)
8. [Estructura del repositorio](#estructura-del-repositorio)
9. [Cambios respecto al documento de diseño](#cambios-respecto-al-documento-de-diseño)
10. [Guía de estilos](#guía-de-estilos)
11. [Historial de iteraciones](#historial-de-iteraciones)
12. [Documentación](#documentación)
13. [Convenciones](#convenciones)

## Descripción

El sistema centraliza el registro, la revisión y la aprobación de los cursos de la universidad.
Antes, esa información se manejaba en hojas de Excel y documentos de cada escuela. No había una
fuente única de la oferta, nada impedía códigos de curso duplicados y no quedaba registro de quién
aprobó cada curso.

El flujo es el siguiente:

1. Un Director de Escuela registra un curso con toda su información y sus documentos.
2. El Director lo envía a revisión.
3. Desarrollo Curricular lo revisa, le asigna el código, lo aprueba y lo publica.
4. Rectoría y Vicerrectoría consultan los reportes.

Cada cambio de estado avisa por notificación y por correo a las personas que corresponden.

Estados del curso: **Borrador → En desarrollo → Aprobado → En producción**. Desde cualquier estado,
el curso puede pasar a **Inactivo** y luego reactivarse al estado que tenía. Los cursos nunca se
borran de la base de datos.

### Roles y permisos

Los permisos de cada rol están en `api/src/config/permisos.js`. La API los revisa en cada
petición. El menú y los botones solo muestran lo que el rol puede hacer.

| Rol | Puede hacer |
|---|---|
| Administrador | Todo: usuarios, catálogos, cursos (registrar, enviar, revisar, aprobar, publicar, inactivar y reactivar) y reportes |
| Director de Escuela | Registrar, editar, enviar a revisión, inactivar y reactivar los cursos de **sus** escuelas; ver los reportes de sus escuelas |
| Desarrollo Curricular | Revisar y editar los cursos enviados, asignar el código, aprobar y publicar |
| Rectoría | Consultar cursos y reportes globales e históricos |
| Vicerrectoría | Consultar cursos y reportes; recibe el aviso cuando un curso se aprueba |

Solo puede haber un usuario con el rol Administrador, uno con Rectoría y uno con Vicerrectoría.
Los roles se guardan en la colección `roles`.

## Equipo

| Integrante | Rol en el equipo |
|---|---|
| Mariana Paniagua Porras | Coordinación |
| Paulo Josué Solano Ramírez | Calidad |
| Ian Aarón Mora Espinoza | Soporte |

## Tecnologías

- **Frontend:**
  - HTML, CSS y JavaScript nativo.
  - Bootstrap 5.3 desde su CDN; `public/css/styles.css` se carga después.
  - Servidor Express que entrega la carpeta `public` en el puerto **3000**.
- **API REST:**
  - Node.js y Express 5 en el puerto **4000**, con rutas bajo `/api/v1`.
  - Sesiones con `express-session`.
  - Contraseñas con `bcrypt`.
- **Base de datos:** MongoDB (Atlas o local) con Mongoose.
- **Servicios externos:**
  - API de Gemini para proponer textos.
  - Gmail (Nodemailer) para los correos.
  - Inicio de sesión con Google.
- **Avisos en tiempo real:** Server-Sent Events (`/api/v1/eventos`).
- **Idiomas:** español e inglés, con los archivos `public/i18n/es.json` y `en.json`.

## Instalación y ejecución

Requisitos:

- Node.js 18 o superior.
- Una base de MongoDB: Atlas, o MongoDB instalado en la computadora.
- VS Code con la extensión **MongoDB for VS Code** para correr los scripts de la base de datos.

### 1. Clonar e instalar

```bash
git clone https://github.com/ianmorae/Proyecto-Integrador-Grupo-4.git
cd Proyecto-Integrador-Grupo-4
npm install            # dependencias del frontend
cd api
npm install            # dependencias de la API
```

### 2. Configurar la API (`api/.env`)

Copie `api/.env.example` como `api/.env` y complete los valores. El archivo `.env` **no se sube a
GitHub**.

| Variable | Obligatoria | Para qué sirve |
|---|---|---|
| `PORT` | Sí | Puerto de la API: `4000` |
| `ORIGEN_FRONTEND` | Sí | Dirección del frontend: `http://localhost:3000` |
| `MONGODB_URI` | Sí | Cadena de conexión. Local: `mongodb://127.0.0.1:27017/gestion_curricular`. En Atlas, la base `gestion_curricular` va antes del `?` |
| `SESSION_SECRET` | Sí | Texto con el que se firma la cookie de sesión. Sin él no se puede iniciar sesión |
| `GOOGLE_CLIENT_ID` | No | Inicio de sesión con Google. Si falta, se oculta el botón |
| `GEMINI_API_KEY`, `GEMINI_MODELO` | No | Propuestas de texto con IA. Si faltan, el botón responde «No fue posible obtener la propuesta de IA.» |
| `CORREO_USUARIO`, `CORREO_CONTRASENA` | No | Cuenta de Gmail y contraseña de aplicación para enviar los correos. Si faltan, solo se guardan las notificaciones |
| `CORREO_PRUEBAS` | No | Si tiene un correo, todos los avisos llegan solo a esa dirección (modo de prueba) |
| `DNS_SERVIDORES` | No | Solo si la red no resuelve la dirección de Atlas, por ejemplo `8.8.8.8,1.1.1.1` |

Las claves reales del equipo (Atlas, Google, Gemini y Gmail) se comparten por mensaje privado.
Nunca se publican en el repositorio.

### 3. Preparar la base de datos

Los scripts están en la carpeta `database/`. Se abren en VS Code, se conecta la extensión de
MongoDB a la misma base de `MONGODB_URI` y se ejecutan con el botón ▶ (*Run All*). Se corren en
este orden:

| Orden | Script | Qué hace |
|---|---|---|
| 1 | `crear-colecciones.mongodb.js` | Crea las 13 colecciones, los índices únicos y los 5 roles. Se corre **una sola vez** |
| 2 | `datos-iniciales.mongodb.js` | **Borra** los datos y carga los datos de prueba (ver la tabla de abajo). Sirve también para volver al inicio |
| — | `datos-minimos.mongodb.js` | Opcional. Deja la base **vacía**, solo con los roles y el Administrador, para probar la aplicación sin datos |

Datos que carga `datos-iniciales.mongodb.js`. Cada catálogo tiene al menos 10 registros para probar
búsquedas y filtros:

| Colección | Registros | Colección | Registros |
|---|---|---|---|
| usuarios | 12 | temáticas | 10 |
| roles | 5 | metodologías | 10 |
| escuelas | 10 | niveles de complejidad | 10 |
| carreras | 11 | áreas SFIA | 10 |
| casas certificadoras | 10 | áreas CFIA | 10 |
| certificaciones | 10 | cursos | 19 (de 2024 a 2026, en los 5 estados) |
| notificaciones | 11 | | |

Si la colección `roles` está vacía, la API crea los 5 roles al iniciar.

### 4. Iniciar la aplicación

Se usan dos terminales:

```bash
# Terminal 1: API (carpeta api)
npm run dev
# Muestra «Conectado a MongoDB, base: gestion_curricular» y «API en http://localhost:4000»

# Terminal 2: frontend (carpeta raíz del proyecto)
npm run dev
```

Abra **http://localhost:3000** en el navegador. Para comprobar que la API responde, abra
`http://localhost:4000/api/v1`.

## Usuarios de prueba

Todos tienen la contraseña **`Cenfo2026A`**.

| Correo | Rol | Escuelas |
|---|---|---|
| `admin@ucenfotec.ac.cr` | Administrador | Todas |
| `rectoria@ucenfotec.ac.cr` | Rectoría | Todas (consulta) |
| `vicerrectoria@ucenfotec.ac.cr` | Vicerrectoría | Todas (consulta) |
| `arojas@ucenfotec.ac.cr` | Director de Escuela | ESC-01 Ingeniería del Software y ESC-03 Ciberseguridad |
| `mfernandez@ucenfotec.ac.cr` | Director de Escuela | ESC-07 y ESC-09 |
| `jcastillo@ucenfotec.ac.cr` | Director de Escuela | ESC-08 y ESC-12 |
| `rcampos@ucenfotec.ac.cr` | Director de Escuela | ESC-10 y ESC-13 |
| `vnavarro@ucenfotec.ac.cr` | Director de Escuela | ESC-11 |
| `cvargas@ucenfotec.ac.cr` | Desarrollo Curricular | Todas |
| `lguzman@ucenfotec.ac.cr` | Desarrollo Curricular | Todas |
| `dsalas@ucenfotec.ac.cr` | Desarrollo Curricular | Todas |
| `ljimenez@ucenfotec.ac.cr` | Director de Escuela (ESC-02) | **Inactivo**: no puede ingresar |

## Cómo usar la aplicación

### Inicio de sesión e inicio

1. En `http://localhost:3000`, ingrese el correo institucional y la contraseña, o use **Ingresar
   con Google** si el correo de Google está registrado.
2. La página de inicio muestra:
   - El **resumen de cursos por estado**. El Director solo ve los cursos de sus escuelas.
   - Los **accesos rápidos** que permite su rol.
3. El menú lateral solo muestra las páginas que el rol puede abrir. Si se escribe a mano la
   dirección de una página sin permiso, se vuelve al inicio con un aviso.
4. En el encabezado están:
   - El cambio de idioma **ES / EN**.
   - La campana de **notificaciones**, con la cantidad sin leer.
   - El nombre y el avatar del usuario.

### Flujo de un curso (lo más importante)

1. **Registrar.** Ingrese como Director de Escuela (`arojas`) → **Nuevo curso**.
   - Para **Guardar borrador** basta con la escuela, el nombre oficial y el código. También se
     puede marcar «El código lo asigna Desarrollo Curricular».
   - El total de horas se calcula solo.
   - El botón **Proponer con IA** sugiere la descripción y los objetivos con Gemini.
2. **Enviar a revisión.** Complete los campos obligatorios (*) y adjunte el programa en **Word**
   y en **PDF** (máximo 3 MB cada uno). Presione **Enviar a revisión**.
   - El curso pasa a **En desarrollo**.
   - Desarrollo Curricular recibe la notificación y el correo.
3. **Revisar.** Ingrese como Desarrollo Curricular (`cvargas`) → **Revisión**.
   - La bandeja muestra los cursos enviados y quién los registró.
   - Con **Revisar y editar** se corrige el curso y se asigna el código. No puede repetirse con
     otro curso.
4. **Aprobar.** En el detalle del curso, presione **Aprobar** y confirme en la ventana.
   - El curso pasa a **Aprobado**.
   - Se guardan quién lo aprobó y la fecha.
   - Se avisa al Director y a Vicerrectoría.
5. **Publicar.** En el mismo detalle, presione **Publicar**. El curso pasa a **En producción**.
6. **Inactivar y reactivar.** El Director o el Administrador usan el botón **Cambiar estado** en el
   detalle del curso. Si el curso está activo, pasa a **Inactivo**. Si ya está inactivo, se
   reactiva y vuelve al estado que tenía.

### Cursos

- La página **Cursos** muestra la lista con búsqueda por código, nombre o escuela.
- Tiene filtros por escuela, carrera, estado, temática y modalidad.
- **Ver** abre el detalle completo, donde se descargan los documentos Word y PDF.

### Catálogos (Administrador)

- **Catálogos** tiene una pestaña por catálogo:
  - escuelas y carreras;
  - casas certificadoras y certificaciones;
  - monedas;
  - áreas SFIA y CFIA;
  - temáticas, metodologías y niveles de complejidad.
- En cada catálogo se puede registrar, buscar, editar y eliminar. No se elimina lo que un curso
  usa.
- **Importar desde CSV** carga varios registros de una vez. La primera línea debe ser
  `nombre,descripcion`. Hay un ejemplo en `documentos/csv/tematicas-ejemplo.csv`.

### Usuarios (Administrador)

- Permite registrar y editar usuarios con validaciones. La edad se calcula a partir de la fecha
  de nacimiento.
- Tiene búsqueda por identificación, nombre, apellidos o correo.
- **Cambiar estado** activa o inactiva al usuario. Un usuario inactivo pierde su sesión al
  momento.

### Reportes (Administrador, Director, Rectoría y Vicerrectoría)

- Resumen por estado, por periodo y por escuela, con filtros.
- Lista de los cursos que cumplen los filtros.
- **Reporte histórico:**
  - cursos registrados por año, por mes y por carrera;
  - permite comparar dos años.

### Perfil

- Muestra los datos del usuario.
- Permite cambiar el avatar.

## Pruebas

| Prueba | Dónde | Cómo se ejecuta |
|---|---|---|
| Peticiones a la API (más de 300) | `api/pruebas.http` | Con la extensión **REST Client** de VS Code. Primero se corre `datos-iniciales.mongodb.js` y luego las peticiones **en orden**: la petición 0 inicia la sesión y las siguientes usan la cookie |
| Casos de prueba de la segunda iteración | `documentos/Casos_de_Prueba_Iteracion_2_Grupo_4.docx` | Casos CP-01 a CP-22 del documento de diseño con su resultado, y el resumen de las demás pruebas |
| Aplicación sin datos | `database/datos-minimos.mongodb.js` | Se ingresa como `admin@ucenfotec.ac.cr`. Todas las páginas cargan y muestran mensajes como «Todavía no hay cursos registrados.» |

Los únicos casos de `pruebas.http` que dependen de la configuración son:

- **236 (Gemini):** sin `GEMINI_API_KEY` responde 502 con el mensaje previsto.
- **276 (avisos en tiempo real):** se prueba con `curl -N`, como indica el comentario de la
  petición.

La aplicación no usa `alert`, `confirm` ni `prompt` del navegador. Las confirmaciones se hacen
con ventanas de Bootstrap y los mensajes con alertas de Bootstrap dentro de la página.

## Estructura del repositorio

```
/
├── public/                         Frontend (lo entrega server.js en el puerto 3000)
│   ├── index.html                  Inicio de sesión
│   ├── pages/                      inicio, usuarios, perfil, catalogos, curso-formulario,
│   │                               cursos, curso-detalle, revision y reportes
│   ├── css/styles.css              Colores y ajustes propios sobre Bootstrap
│   ├── i18n/                       es.json y en.json (textos en español e inglés)
│   ├── img/                        Logo y avatares A1 a A10
│   └── js/
│       ├── api.js                  pedirApi(): peticiones a la API con fetch y la cookie de sesión
│       ├── almacenamiento.js       Sesión y permisos del usuario en el navegador
│       ├── idioma.js               Cambio de idioma y función t() para los textos de JavaScript
│       ├── componentes.js          Encabezado, menú y pie de página
│       ├── menu.js                 Acceso a las páginas y botones según los permisos
│       ├── validaciones.js         Validaciones y mensajes compartidos (mostrarMensaje, mostrarEspera…)
│       ├── tablas.js               Funciones compartidas de las tablas de cursos (celdas, badges de estado)
│       ├── listas-fijas.js         Listas que no son colecciones (monedas)
│       ├── notificaciones.js       Campana de notificaciones y avisos en tiempo real
│       ├── importar-csv.js         Importación de catálogos desde CSV
│       ├── sugerencias.js          Botones de propuesta con IA (Gemini)
│       └── un archivo por página   login, inicio, usuarios, perfil, catalogos, curso-formulario,
│                                   cursos, curso-detalle, revision, reportes y reportes-historico
├── api/                            API REST (puerto 4000)
│   ├── src/
│   │   ├── app.js                  Configura Express, la sesión y las rutas, y arranca la API
│   │   ├── db.js                   Conexión con MongoDB y creación de los roles
│   │   ├── config/permisos.js      Matriz de permisos por rol
│   │   ├── routes/                 Una ruta por recurso bajo /api/v1
│   │   ├── controllers/            Lógica de cada recurso
│   │   ├── models/                 Modelos de Mongoose (13 colecciones)
│   │   ├── middlewares/            Sesión y permisos, ruta no encontrada (404) y errores
│   │   └── services/               Correo, Gemini, notificaciones y avisos en tiempo real
│   ├── .env.example                Variables que necesita la API (copiar como .env)
│   └── pruebas.http                Peticiones de prueba con REST Client
├── database/                       Scripts de MongoDB (colecciones, datos iniciales y base vacía)
├── documentos/                     ERS, documentos de diseño, casos de prueba, wireframes y CSV de ejemplo
├── server.js                       Servidor Express del frontend
└── package.json                    Dependencias y scripts del frontend (start y dev)
```

## Cambios respecto al documento de diseño

El documento de diseño de la segunda iteración se entregó antes de programar. Estas son las
diferencias con lo implementado y su justificación:

| Documento de diseño | Implementación | Justificación |
|---|---|---|
| Una sola aplicación con la carpeta `server/` y los modelos en `models/` | Dos proyectos: el frontend (`server.js` y `public/`) y la API (`api/`) | Es la arquitectura de los laboratorios: la API REST queda separada del frontend y se prueba sola con REST Client |
| Los documentos Word y PDF se guardan en la carpeta `uploads/` | Se guardan dentro del curso en MongoDB (máximo 3 MB cada uno) | Así los documentos quedan en la base de datos y no se pierden al clonar el repositorio en otra computadora |
| Campo `contrasena` del usuario | Campo `contrasenaHash` | El nombre deja claro que se guarda el hash de bcrypt y nunca la contraseña |
| 12 colecciones | 13 colecciones: se agregó `areasCfia` | La evaluación de la primera iteración pidió separar el catálogo Área CFIA de Área SFIA |
| `autenticacion.js` en la raíz del servidor | `middlewares/autenticacion.js` y `config/permisos.js` | Se aplicó el Lab 19: los permisos se revisan por acción (`requierePermiso`) y no solo por rol |
| Rutas `routes/ia` y `routes/catalogos` | `routes/sugerencias` y una ruta por catálogo | Cada catálogo tiene su propio CRUD, como en los laboratorios |
| Estados del flujo sin regreso desde Inactivo | Se agregó **Reactivar**, que devuelve el curso al estado que tenía (`estadoAnterior`) | Sin esa opción, un curso inactivado por error no se podía recuperar |
| Sin avisos en tiempo real | `GET /api/v1/eventos` (Server-Sent Events) | Lab 17: la campana se actualiza sin recargar la página |
| Sin reporte histórico | `GET /api/v1/reportes/historico` | El ERS pide reportes históricos por año, mes y carrera (RF-69) |
| Sin importación por CSV | `POST /api/v1/importaciones/:catalogo` | Estaba pendiente de la primera iteración (carga masiva de catálogos) |

## Guía de estilos

La interfaz aplica la identidad institucional de la Universidad CENFOTEC (RF-75). La paleta se
tomó del logo oficial. Los colores son variables al inicio de `public/css/styles.css`.

| Variable | Color | Uso |
|---|---|---|
| `--azul` | #0169E9 | Botones principales, enlaces, pestaña activa y foco |
| `--azul-oscuro` | #01469A | Encabezado, títulos (h1) y hover |
| `--azul-claro` | #EAF2FF | Opción activa del menú y avatar seleccionado |
| `--blanco` | #FFFFFF | Contenido, tarjetas y campos |
| `--fondo` | #F4F6F9 | Fondo general, menú lateral y campos de solo lectura |
| `--borde` | #CCCCCC | Bordes de campos, tablas y separadores |
| `--texto` | #333333 | Texto principal |
| `--texto-secundario` | #666666 | Textos de ayuda |
| `--error` | #C62828 | Campos con error y cerrar sesión |
| `--valido` | #2E7D32 | Campos válidos y mensajes de confirmación |

Estados del curso:

| Estado | Badge |
|---|---|
| Borrador | Gris |
| En desarrollo | Azul |
| Aprobado | Verde |
| En producción | Azul oscuro |
| Inactivo | Gris claro |

Tipografía:

- Familia: Arial, Helvetica, sans-serif.
- Tamaños: 16 px de base, h1 de 28 px, h2 de 22 px y h3 de 18 px.

## Historial de iteraciones

### Primera iteración (12 de octubre al 1 de noviembre)

HTML, CSS y JavaScript con Local Storage:

- inicio de sesión;
- usuarios;
- catálogos;
- formulario y lista de cursos;
- perfil.

### Correcciones de la evaluación de la primera iteración

| Criterio de la rúbrica | Corrección |
|---|---|
| 14, 15 y 16. Áreas CFIA | Catálogo **Área CFIA** separado de Área SFIA, con su CRUD. El curso tiene el campo opcional Área CFIA |
| 11 y 36. Registrar cursos y persistencia | Los documentos Word y PDF se guardan con su contenido y se descargan desde el detalle del curso |
| 12 y 46. Listar cursos y operación integral | `curso-detalle.html` muestra todos los datos del curso y sus documentos |
| 13. Buscar cursos | Campo opcional **Carrera** en el curso y filtro por carrera |
| 32 y 34. Certificaciones y validaciones | Cada certificación pertenece a una casa certificadora; el formulario y la API lo validan |
| 40 y 41. Navegación y código JavaScript | El encabezado y el menú se generan desde `componentes.js` |
| 42 y 44. Casos de prueba y README | Los casos de prueba están en `documentos/` y los enlaces apuntan a archivos del repositorio |

### Segunda iteración

- **Base de datos y API:**
  - API REST con Express y MongoDB.
  - Sesiones y permisos por rol.
  - Contraseñas con hash.
- **Funciones nuevas:**
  - Inicio de sesión con Google.
  - Flujo completo de aprobación.
  - Notificaciones con correo y avisos en tiempo real.
  - Reportes e histórico.
  - Importación por CSV.
  - Propuestas con Gemini.
- **Interfaz:**
  - Diseño con Bootstrap, adaptable a celular.
  - Español e inglés.

## Documentación

- [Especificación de Requerimientos de Software (ERS)](documentos/ERS_Grupo_4.pdf)
- [Documento de diseño — Primera iteración](documentos/Documento_Diseno_Iteracion_1_Grupo_4.docx)
- [Documento de diseño — Segunda iteración](documentos/Documento_Diseno_Iteracion_2_Grupo_4.pdf) (también en [Word](documentos/Documento_Diseno_Iteracion_2_Grupo_4.docx))
- [Casos de prueba — Primera iteración](documentos/Casos_de_Prueba_Iteracion_1_Grupo_4.pdf) (también en [Word](documentos/Casos_de_Prueba_Iteracion_1_Grupo_4.docx))
- [Casos de prueba — Segunda iteración](documentos/Casos_de_Prueba_Iteracion_2_Grupo_4.pdf) (también en [Word](documentos/Casos_de_Prueba_Iteracion_2_Grupo_4.docx))
- [Wireframes](documentos/Wireframes)
- [Peticiones de prueba de la API](api/pruebas.http)

## Convenciones

- **Nombres de archivo:** sin tildes, ñ ni espacios.
- **Documentos:** una versión por documento. El historial de git guarda las anteriores.
- **Commits:**
  - Con prefijo: `feat:`, `fix:`, `docs:`, `refactor:` o `chore:`.
  - Agregar solo los archivos que corresponden (`git add public/js/usuarios.js`, no `git add .`).
  - Hacer `git pull` antes de empezar y antes de subir.
  - No usar `git push --force`.
- **Código:**
  - Todas las peticiones pasan por `pedirApi()` (`api.js`).
  - Los mensajes en pantalla usan `mostrarMensaje()` (`validaciones.js`).
  - Los textos de JavaScript pasan por `t()` para traducirse.
  - Las funciones que comparten varias páginas van en `validaciones.js` o `tablas.js` y no se repiten.
- **CSS:** clases en español, en minúscula y con guiones (por ejemplo, `.mensaje-error`).
