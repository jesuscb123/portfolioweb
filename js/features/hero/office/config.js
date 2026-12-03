/* =====================================================================
   OFICINA DEL HERO · CONFIGURACIÓN
   Dónde va cada sala, sus colores y las paletas de los muñequitos.
   Las medidas de las salas son fracciones del ancho / alto del hero.
   ===================================================================== */
;(function () {
  /**
   * Las cuatro salas miden lo mismo y forman una cuadrícula simétrica de 2 × 2 alrededor
   * del pasillo, en el sentido de las agujas del reloj: ideas → proyectos → test → producción.
   */
  const grid = ({ x0, x1, y0, y1, w, h }) => ({
    ideas: { x: x0, y: y0, w, h },
    proj: { x: x1, y: y0, w, h },
    test: { x: x1, y: y1, w, h },
    prod: { x: x0, y: y1, w, h }
  })

  /**
   * En escritorio las salas empiezan en x0, justo a la derecha de donde acaba el texto,
   * y las dos columnas se reparten el ancho que queda hasta el borde.
   */
  const wideRooms = x0 => {
    const gap = 0.04
    const w = (0.985 - x0 - gap) / 2
    return grid({ x0, x1: x0 + w + gap, y0: 0.03, y1: 0.57, w, h: 0.4 })
  }

  /* hall = altura del pasillo por el que se cruzan los muñecos de una sala a otra
     open = el "open space" de mesas que queda detrás del texto */
  const LAYOUT = {
    wide: {
      hall: 0.5,
      open: { x: -0.02, y: -0.02, w: 0.46, h: 1.04 },
      rooms: wideRooms(0.465)
    },
    // En móvil el texto va arriba y el móvil debajo: la oficina queda en la mitad inferior
    narrow: {
      hall: 0.77,
      open: { x: -0.02, y: -0.02, w: 1.04, h: 0.52 },
      rooms: grid({ x0: 0.02, x1: 0.52, y0: 0.55, y1: 0.79, w: 0.46, h: 0.2 })
    }
  }

  const NARROW_BELOW_PX = 960 // por debajo de este ancho se usa la disposición de móvil
  const MIN_ROOMS_X = 0.465 // las salas nunca empiezan antes de esta fracción del ancho
  const TEXT_GAP_PX = 28 // separación mínima entre el texto y las salas
  const OVERFLOW_PX = 160 // lo que toca el borde inferior se alarga por si la barra del navegador móvil estira el panel

  // Suelo de cada sala: color + textura (patrón del SVG)
  const FLOOR = {
    ideas: ['var(--floor-ideas)', 'o-dots'],
    prod: ['var(--floor-prod)', 'o-tiles'],
    test: ['var(--floor-test)', 'o-tiles'],
    proj: ['var(--floor-proj)', 'o-planks']
  }

  // Color de los bocadillos de cada sala
  const TINT = { ideas: '#F6B51E', prod: '#2E86AB', test: '#5BAA6E', proj: '#E86A92' }

  // Lo que dice la tester al pillar el bug
  const CATCH = ['bug fixed ✓', '¡pillado!', 'issue cerrada']

  // Paletas de los muñequitos y de los post-its
  const SHIRTS = ['#F6B51E', '#2E86AB', '#E86A92', '#5BAA6E', '#7A5CC2', '#3D4A5C', '#E5734B', '#14161B', '#4FB3BF']
  const SKINS = ['#F2C9A0', '#E0A97E', '#C68863', '#8D5A3B', '#F5D6BA']
  const HAIRS = ['#2B1E16', '#5A3A22', '#14161B', '#A8642A', '#D9B26A', '#8A8F98', '#3A2A1E']
  const STICKY = ['#F6B51E', '#F7D774', '#E86A92', '#7CC4E4', '#9ED39A']

  PF.define('features.office.config', {
    LAYOUT,
    wideRooms,
    NARROW_BELOW_PX,
    MIN_ROOMS_X,
    TEXT_GAP_PX,
    OVERFLOW_PX,
    FLOOR,
    TINT,
    CATCH,
    SHIRTS,
    SKINS,
    HAIRS,
    STICKY
  })
})()
