# Portfolio — Jesús Conde Barba

Landing page personal hecha solo con HTML, CSS y JavaScript vanilla. Abre `index.html` en el navegador: no necesita instalar nada ni compilar.

## Editar el contenido

Todo el texto sale de [`js/data.js`](js/data.js): perfil, frases del hero, stack, proyectos, redes y fondo del móvil.

- **Foto de perfil:** guarda tu imagen en `assets/` y cambia `photo` en `profile`.
- **Proyectos:** cada proyecto es una app en el escritorio Android del móvil y una fila en la sección Proyectos. Los que tienen `example: true` son de ejemplo y aparecen marcados como tales; sustitúyelos por los tuyos.
- **TFG (Acompáñame):** se abre en el móvil como una app interactiva reconstruida en [`js/tfg-app.js`](js/tfg-app.js) y [`css/tfg-app.css`](css/tfg-app.css), con las capturas reales en `assets/tfg/`. Sus datos (citas, notas, chat…) son de demostración y se reinician al recargar la página.
- **Experiencia (opcional):** añade `years` y `level` a cada tecnología del stack, o `years` en `profile`, si quieres mostrarlos.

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

## Publicar con GitHub Pages

En el repositorio: **Settings → Pages → Deploy from branch → `main` / root**. La web quedará en `https://jesuscb123.github.io/portfolioweb/`.
