/* =====================================================================
   APPS NATIVAS · REGISTRO
   Las apps reconstruidas e interactivas (como el TFG) se registran aquí con un
   nombre. Un proyecto de js/data.js con `app: 'ese-nombre'` se abre en el móvil
   como esa app. Para añadir otra no hace falta tocar el móvil: basta con
   registrarla con un objeto { mount(host, ctx) }.

   ctx que recibe mount:
     project                → el proyecto de js/data.js
     toast(msg)             → aviso dentro del móvil
     setLight(light, bg)    → color de la barra de estado y fondo de la ventana
     registerBack(fn)       → el botón Atrás de Android llama primero a fn();
                              si devuelve true, la app ya ha gestionado el "atrás"
   ===================================================================== */
;(function () {
  const apps = {}

  const register = (name, app) => {
    apps[name] = app
  }

  const get = name => apps[name]

  const has = name => Boolean(apps[name])

  PF.define('features.nativeApps', { register, get, has })
})()
