import Swal from 'sweetalert2'

// Shows the dialog for a cut piece. `baby` is null when the slice was empty,
// otherwise { text, type }. `by` is the name of whoever cut it, for rooms.
export function showCutResult({ baby, babyType, by = null, piece = null }) {
  const who = by ? `<b>${escapeHtml(by)}</b> partió la pieza ${piece + 1}` : ''
  if (!baby) {
    return Swal.fire({
      icon: 'info',
      title: 'UFFFFF',
      html: who ? `${who}<br>De la que se salvó` : 'De la que te salvaste',
    })
  }
  const name = babyType === 'grogu' ? 'Grogu' : 'Bebe'
  const punished = baby.type === 'castigo'
  return Swal.fire({
    imageUrl: `/assets/img/${punished ? 'Sad' : 'Happy'}${name}.png`,
    imageHeight: 300,
    imageAlt: name,
    title: punished ? '¡OH-UH!' : '¡YAY!',
    html: who ? `${who}<br>${escapeHtml(baby.text)}` : escapeHtml(baby.text),
    confirmButtonText: 'Seguir jugando',
  })
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}
