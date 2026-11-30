# BackOffice · Eco

Aplicación web ligera desarrollada con **HTML5, CSS3 y JavaScript modular (ES Modules)** para gestionar proyectos personales de portafolio mediante autenticación con JWT y operaciones CRUD completas.

Diseño minimalista en **tonos tierra y eco**, bordes redondeados y diseño responsivo.

---

## Características principales

- **Registro de usuarios** (`POST /auth/register`) con validación de nombre (mínimo 6 caracteres), correo electrónico, ID ITSON (6 dígitos numéricos) y contraseña.
- **Inicio de sesión** (`POST /auth/login`) con almacenamiento seguro de sesión (`authToken` y `authUser`) en `localStorage`.
- **Protección de rutas**:
  - `home.html` verifica la existencia y vigencia del token en `localStorage` antes de renderizar y valida respuestas `401`/`403` del servidor.
  - Si no hay sesión activa, redirige automáticamente a `login.html`.
- **CRUD completo de proyectos en Home** (rutas protegidas con header `auth-token`):
  - **Listar proyectos**: `GET /projects`
  - **Consultar proyecto por ID al editar**: `GET /projects/:projectId`
  - **Crear proyecto**: `POST /projects`
  - **Actualizar proyecto**: `PUT /projects/:projectId`
  - **Eliminar proyecto**: `DELETE /projects/:projectId`
- **Cerrar sesión**: limpia `localStorage` y redirige a `login.html`.

---

## Estructura del proyecto

```text
BackOffice/
├── index.html          # Redirección inicial según estado de sesión
├── login.html          # Vista de inicio de sesión
├── register.html       # Vista de registro de nuevos usuarios
├── home.html           # Panel protegido con CRUD de proyectos y cierre de sesión
├── styles.css          # Hoja de estilos compartida (paleta tierra/eco y diseño responsivo)
└── js/
    ├── api.js          # Cliente Fetch, manejo de token en localStorage y llamadas a la API
    ├── login.js        # Lógica del formulario de inicio de sesión
    ├── register.js     # Lógica del formulario de registro
    └── home.js         # Guardia de autenticación, cierre de sesión y CRUD de proyectos
```

---

## Uso local

Como el proyecto utiliza módulos ES (`<script type="module">`), ábrelo mediante un servidor local (por ejemplo, **Live Server** en VS Code, servidor integrado de WebStorm o `npx serve`):

```bash
npx serve .
```

Luego visita `http://localhost:3000` en tu navegador.

---

## Despliegue en GitHub Pages

1. Sube los cambios a la rama `main` del repositorio: https://github.com/Josuesitoio/backoffice
2. En GitHub, entra a **Settings → Pages**.
3. En **Source / Build and deployment**, selecciona **Deploy from a branch**, rama **`main`** y carpeta **`/ (root)`**.
4. Guarda los cambios para publicar el sitio en:

https://josuesitoio.github.io/backoffice/
