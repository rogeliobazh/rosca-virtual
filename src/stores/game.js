import { defineStore } from 'pinia'
import { SIZES, maxBabies } from '../data/sizes'

export const DEFAULT_CASTIGO = 'Te toca traer tamales!'
export const DEFAULT_PREMIO = 'Te ganaste un premio!'

const defaultBaby = () => ({ text: DEFAULT_CASTIGO, type: 'castigo' })

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

export const useGameStore = defineStore('game', {
  state: () => ({
    size: 0,
    babyType: '',
    babies: 0,
    edit: false,
    customBabies: [],
    // Set once the host presses "Estamos listos": survives a page reload so an
    // accidental refresh mid-game keeps the same hidden babies and cut slices.
    game: null,
  }),
  getters: {
    layout: (state) => SIZES[state.size] || null,
    maxBabies: (state) => (state.size ? maxBabies(state.size) : 0),
    babiesLeft() {
      return this.maxBabies - this.babies
    },
    piecesLeft: (state) => (state.game ? state.size - state.game.used.length : 0),
  },
  actions: {
    setSize(size) {
      if (this.size === size) return
      this.size = size
      this.babies = 0
      this.customBabies = []
      this.edit = false
    },
    increment() {
      if (this.babies >= this.maxBabies) return
      this.babies++
      this.customBabies.push(defaultBaby())
    },
    decrement() {
      if (this.babies <= 0) return
      this.babies--
      this.customBabies.pop()
    },
    setBabyDefault(index, type) {
      const baby = this.customBabies[index]
      baby.type = type
      baby.text = type === 'premio' ? DEFAULT_PREMIO : DEFAULT_CASTIGO
    },
    // The babies to hide, with defaults filled in when editing is off or a text is blank.
    prizeList() {
      return this.edit
        ? this.customBabies.map((b) => ({ text: b.text.trim() || (b.type === 'premio' ? DEFAULT_PREMIO : DEFAULT_CASTIGO), type: b.type }))
        : Array.from({ length: this.babies }, defaultBaby)
    },
    startGame() {
      const prizes = this.prizeList()
      const slots = shuffle(Array.from({ length: this.size }, (_, i) => i)).slice(0, this.babies)
      this.game = {
        hidden: slots.map((piece, i) => ({ piece, ...prizes[i] })),
        used: [],
        crumbs: {},
      }
    },
    // Cuts a slice. Returns the hidden baby for that slice, or null.
    cutPiece(index) {
      if (!this.game || this.game.used.includes(index)) return undefined
      this.game.used.push(index)
      this.game.crumbs[index] = 1 + Math.floor(Math.random() * 3)
      return this.game.hidden.find((h) => h.piece === index) || null
    },
    endGame() {
      this.game = null
    },
  },
  persist: true,
})
