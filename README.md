# Portfolio — Jesús Conde Barba

Landing page personal hecha solo con HTML, CSS y JavaScript vanilla. Abre `index.html` en el navegador: no necesita instalar nada ni compilar.

## Editar el contenido

Todo el texto sale de [`js/data.js`](js/data.js): perfil, frases del hero, stack, proyectos, redes y fondo del móvil.

- **Foto de perfil:** guarda tu imagen en `assets/` y cambia `photo` en `profile`.
- **Proyectos:** cada proyecto es una app en el escritorio Android del móvil y una fila en la sección Proyectos. Para añadir uno, copia un bloque de `projects` y cambia sus datos.
- **TFG (Acompáñame):** se abre en el móvil como una app interactiva reconstruida en [`js/features/tfg-app/`](js/features/tfg-app/) y [`css/tfg-app.css`](css/tfg-app.css), con las capturas reales en `assets/tfg/`. Sus datos (citas, notas, chat…) son de demostración y se reinician al recargar la página.
- **Experiencia (opcional):** añade `years` y `level` a cada tecnología del stack, o `years` en `profile`, si quieres mostrarlos.

## Formularios de contacto (Formspree)

El formulario de la sección Contacto y la app Correo del móvil envían el mensaje directamente con [Formspree](https://formspree.io), sin abrir ninguna app de correo, y avisan de si se ha enviado o ha fallado.

1. Crea una cuenta en Formspree y un formulario nuevo (*New form*) con el correo donde quieres recibir los mensajes.
2. Copia su endpoint, del tipo `https://formspree.io/f/abcdwxyz`.
3. Pégalo en `formspree` dentro de [`js/data.js`](js/data.js).
4. Envía un primer mensaje de prueba desde la web publicada y confirma el correo de verificación que te manda Formspree.

Los campos de email solo aceptan direcciones con formato válido (`nombre@dominio.com`). La comprobación está en `PF.services.validation.EMAIL_RE`, en [`js/services/validation.js`](js/services/validation.js). Mientras `formspree` esté vacío, los formularios avisan de que todavía no están activos.

## Ver una web en vivo dentro del móvil

Si un proyecto tiene `url`, su app se abre como un navegador dentro del móvil. Hay dos modos:

- `embed: false` (por defecto): muestra una **captura** de la web (`screenshot`) que se desplaza como la página real, con un botón para abrir la web de verdad.
- `embed: true`: carga la **web en vivo** con un `iframe`.

Para que `embed: true` funcione, el servidor de esa web tiene que permitir que la cargue tu portfolio. Ahora mismo `educacionvirtualactiva.com` lo prohíbe con estas cabeceras:

```
X-Frame-Options: DENY
Content-Security-Policy: ... frame-ancestors 'none'; ...
```

Para permitirlo **solo** desde tu portfolio (y seguir protegida frente al resto), en la configuración de nginx de esa web:

1. Quita la línea `add_header X-Frame-Options DENY;`.
2. En la cabecera `Content-Security-Policy`, cambia `frame-ancestors 'none'` por el dominio donde publiques el portfolio, por ejemplo:

   ```
   frame-ancestors 'self' https://jesuscb123.github.io;
   ```

3. Recarga nginx (`sudo nginx -t && sudo systemctl reload nginx`) y pon `embed: true` en el proyecto.

Nota: abriendo `index.html` directamente desde el disco (`file://`) el iframe seguirá bloqueado, porque esa dirección no coincide con el dominio permitido. Pruébalo una vez publicado.

## Cómo está organizado el código

Sin frameworks ni compilación: scripts normales cargados con `defer` en `index.html` (así también funciona abriendo el archivo desde el disco). Todo cuelga de un único objeto global, `window.PF`, repartido en capas. Cada capa solo usa las que tiene por encima:

| Carpeta | Qué contiene |
| --- | --- |
| `js/data.js` | El contenido editable (`PF.data`). |
| `js/core/` | Utilidades genéricas sin conocimiento de la web: DOM, entorno, matemáticas, formato, temporizadores, eventos. |
| `js/services/` | Acceso al exterior: envío con Formspree, portapapeles, sonido, tema guardado, validación. |
| `js/domain/` | Consultas sobre los datos del portfolio (tecnologías, proyectos, redes). |
| `js/ui/` | Piezas visuales reutilizables: iconos, avisos, scroll, revelado… |
| `js/features/` | Cada sección de la página (hero, proyectos, stack, contacto, móvil, app del TFG), con un `init` o `mount`. |
| `js/main.js` | Arranque: llama a los `init` en orden. |

Para añadir un tipo de app nuevo al móvil basta con registrarlo en `PF.features.phone.kinds`; para una app nativa propia, en `PF.features.nativeApps.register(...)`. No hace falta tocar el gestor de ventanas.

## Publicar con GitHub Pages

En el repositorio: **Settings → Pages → Deploy from branch → `main` / root**. La web quedará en `https://jesuscb123.github.io/portfolioweb/`.
