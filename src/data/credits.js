export const CREDITS = [
  { name: 'Alejandra', photo: 'ale.jpg', handle: 'Alejandrama_', role: 'Diseño' },
  { name: 'Abraham', photo: 'bodo.jpg', handle: 'bazh_', role: 'Diseño' },
  { name: 'Naila', photo: 'naila.jpg', handle: 'nailarogu', role: 'Diseño' },
  { name: 'Pepe', photo: 'pepe.jpg', handle: 'RegresoSrBazan', role: 'Redes Sociales' },
  { name: 'JC', photo: 'jc.jpg', handle: 'juancr_', role: 'Desarrollo' },
  { name: 'Ro', photo: 'ro.jpg', handle: 'rogeliobazh', role: 'Desarrollo' },
]

export const SITE_URL = 'https://roscavirtual.com/'

export const SOCIAL = {
  facebook: 'https://www.facebook.com/LaRoscaVirtual',
  x: 'https://x.com/RoscaVirtual',
  instagram: 'https://www.instagram.com/roscavirtual/',
}

const link = (href, text) => `<a href="${href}" class="text-yellow-500" target="_blank" rel="noopener">${text}</a>`
export const SOCIAL_LINKS = `${link(SOCIAL.facebook, 'facebook')}, ${link(SOCIAL.x, 'X')} o ${link(SOCIAL.instagram, 'instagram!')}`
