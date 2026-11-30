/* Iconos SVG inline (trazo = currentColor) */
;(function () {
  const s = (body, extra = '') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${body}</svg>`
  const f = body => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${body}</svg>`

  window.ICONS = {
    arrowUpRight: s('<path d="M7 17 17 7M8 7h9v9"/>'),
    arrowRight: s('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    arrowLeft: s('<path d="M19 12H5M11 18l-6-6 6-6"/>'),
    arrowUp: s('<path d="M12 19V5M6 11l6-6 6 6"/>'),
    heart: s('<path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 0 1 12 6a5 5 0 0 1 7.5 6.6Z"/>'),
    heartFill: f('<path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 0 1 12 6a5 5 0 0 1 7.5 6.6Z"/>'),
    comment: s('<path d="M20.5 11.5a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5l1.4-4.4A8.5 8.5 0 1 1 20.5 11.5Z"/>'),
    send: s('<path d="M21.5 3 10.8 13.7M21.5 3l-6.8 18.5-3.9-7.8L3 9.8 21.5 3Z"/>'),
    bookmark: s('<path d="M19 21l-7-5-7 5V4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5V21Z"/>'),
    bookmarkFill: f('<path d="M19 21l-7-5-7 5V4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5V21Z"/>'),
    grid: s('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>'),
    reels: s('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 8h18M8.5 3l3 5M14 3l3 5"/><path d="m10 11.5 4.5 2.5-4.5 2.5v-5Z" fill="currentColor"/>'),
    tagged: s('<path d="M4 4h16v13h-5l-3 3-3-3H4V4Z"/><circle cx="12" cy="9.5" r="2.5"/><path d="M8 15c.8-1.5 2.2-2.3 4-2.3s3.2.8 4 2.3"/>'),
    plusSquare: s('<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>'),
    menu: s('<path d="M4 6h16M4 12h16M4 18h16"/>'),
    lock: s('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    chevronDown: s('<path d="m6 9 6 6 6-6"/>'),
    home: s('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z"/>'),
    search: s('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    link: s('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    close: s('<path d="M18 6 6 18M6 6l12 12"/>'),
    more: f('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'),
    userPlus: s('<circle cx="9" cy="8" r="4"/><path d="M2 21c.8-3.5 3.6-5.5 7-5.5s6.2 2 7 5.5M19 8v6M16 11h6"/>'),
    user: s('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'),
    terminal: s('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3M13 15h4"/>'),
    rocket: s('<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2"/><path d="M9 15 6.5 12.5C8 8 11.5 4 19.5 4.5 20 12.5 16 16 11.5 17.5L9 15Z"/><circle cx="15" cy="9" r="1.6"/><path d="M6.5 12.5H3.8l2.7-3.3h3M11.5 17.5v2.7l3.3-2.7v-3"/>'),
    mail: s('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>'),
    copy: s('<rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M16 8V5.5A2.5 2.5 0 0 0 13.5 3h-8A2.5 2.5 0 0 0 3 5.5v8A2.5 2.5 0 0 0 5.5 16H8"/>'),
    check: s('<path d="M5 12.5 10 17.5 19 7"/>'),
    mapPin: s('<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    code: s('<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>'),
    signal: f('<rect x="2" y="15" width="3.4" height="6" rx="1"/><rect x="7.4" y="11" width="3.4" height="10" rx="1"/><rect x="12.8" y="7" width="3.4" height="14" rx="1"/><rect x="18.2" y="3" width="3.4" height="18" rx="1"/>'),
    wifi: s('<path d="M2.5 9a14 14 0 0 1 19 0M5.8 12.5a9 9 0 0 1 12.4 0M9.2 16a4 4 0 0 1 5.6 0"/><circle cx="12" cy="19.3" r="1" fill="currentColor"/>', 'stroke-width="2.4"'),
    battery: '<svg viewBox="0 0 28 14" aria-hidden="true"><rect x="0.75" y="0.75" width="23.5" height="12.5" rx="3.6" fill="none" stroke="currentColor" stroke-opacity=".4" stroke-width="1.3"/><rect x="2.6" y="2.6" width="19.8" height="8.8" rx="2.2" fill="currentColor"/><path d="M25.6 4.8v4.4c.9-.3 1.5-1.2 1.5-2.2s-.6-1.9-1.5-2.2Z" fill="currentColor" fill-opacity=".45"/></svg>',
    github: f('<path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/>'),
    linkedin: f('<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1v5.46h-4v-4.84c0-1.16-.02-2.64-1.61-2.64-1.61 0-1.86 1.26-1.86 2.56v4.92h-3.93v-11Z"/>'),
    x: f('<path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.72H5.58l11.09 14.48Z"/>')
  }
})()
