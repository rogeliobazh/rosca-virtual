<template>
  <div class="step-container bg-white shadow-md max-w-5xl mx-auto">
    <div class="header" style="background-color: #F5F3DE;">
      <div class="flex flex-col md:flex-row justify-between items-center py-10 md:py-14 px-6 md:px-9">
        <div class="max-w-xl">
          <h1 class="text-3xl mb-4 font-bold">¡Bienvenidos!</h1>
          <p class="text-xl md:text-2xl leading-relaxed mb-8">Con <b>Rosca Virtual</b> comparte con tu familia y amigos la tradición de la Rosca de Reyes ¡Sin salir de casa!</p>
          <button class="btn-primary" @click="start">¡Crear Rosca Virtual!</button>
        </div>
        <div class="mt-8 md:mt-0">
          <img src="/assets/img/header.png" alt="Rosca Virtual" style="max-width: 250px;">
        </div>
      </div>
    </div>
    <div class="new-banner">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6 px-6 md:px-9 py-8">
        <div class="max-w-2xl">
          <span class="new-pill">¡Nuevo!</span>
          <h2 class="text-2xl md:text-3xl font-bold mt-3 mb-2">Ahora cada quien parte desde su celular</h2>
          <p class="text-base md:text-lg leading-relaxed">Crea una sala, comparte el link o el QR, y tu familia entra desde donde esté. Se parte por turnos y todos ven en vivo a quién le tocó el bebé.</p>
          <p class="text-sm mt-3 opacity-90">¿Prefieres partirla tú compartiendo pantalla? Tranqui, eso sigue funcionando igual que siempre.</p>
        </div>
        <div class="join-card">
          <p class="font-bold mb-1">¿Te invitaron a una rosca?</p>
          <p class="text-sm mb-3">Escribe el código de la sala:</p>
          <JoinRoom />
        </div>
      </div>
    </div>
    <div class="px-6 md:px-9 py-9">
      <section class="mb-8">
        <h3 class="section-title">¿Cómo empezar?</h3>
        <div class="flex flex-col md:flex-row justify-between">
          <div class="max-w-xl">
            <p class="text-base leading-relaxed">Hay dos formas de jugar:</p>
            <p class="text-base leading-relaxed mt-2"><b>Sala con invitados:</b> creas la rosca, compartes un link o QR, y cada quien parte su pieza desde su propio celular o computadora. Todos ven en vivo lo que sale.</p>
            <p class="text-base leading-relaxed mt-2"><b>En tu pantalla:</b> tú partes las piezas mientras compartes pantalla por videollamada. Esta forma necesita una computadora.</p>
            <p class="text-base leading-relaxed mt-2 md:mt-6"><b>Pro Tip:</b> ¡No compartas tu pantalla hasta que tengas lista tu rosca!</p>
          </div>
          <div class="flex flex-row justify-center md:justify-between items-center my-4 md:my-0">
            <a href="https://zoom.us/" target="_blank" rel="noopener"><img src="/assets/img/zoom.png" alt="Zoom" class="mx-4" style="max-height: 60px"></a>
            <a href="https://meet.google.com/" target="_blank" rel="noopener"><img src="/assets/img/meet.png" alt="Google Meet" class="mx-4" style="max-height: 60px"></a>
          </div>
        </div>
      </section>

      <section class="mb-8">
        <h3 class="section-title">Paso 1: Selecciona el tamaño de tu rosca</h3>
        <p class="text-base leading-relaxed max-w-xl">Tenemos variedad para los paladares más distinguidos.</p>
        <SizePicker />
      </section>

      <section class="mb-8">
        <h3 class="section-title">Paso 2: Selecciona a tu bebé</h3>
        <div class="flex flex-col md:flex-row">
          <div class="max-w-xl">
            <p class="text-base leading-relaxed mb-4">Si ya estamos innovando con la Rosca Virtual ¿Por qué no seleccionar otro bebé?</p>
            <p class="text-base leading-relaxed">Puedes escoger entre usar al bebé tradicional o una figurita del bebé más famoso del momento.</p>
          </div>
          <div class="mx-auto flex flex-row justify-start my-4">
            <img src="/assets/img/HappyBebe.png" style="max-width: 200px; max-height: 200px;" alt="Bebé" class="mx-4">
            <img src="/assets/img/HappyGrogu.png" style="max-width: 200px; max-height: 200px;" alt="Grogu" class="mx-4">
          </div>
        </div>
      </section>

      <section class="mb-8">
        <h3 class="section-title">Paso 3: ¿Cuántos bebés habrá en tu rosca?</h3>
        <div class="max-w-xl">
          <p class="text-base leading-relaxed mb-4">Selecciona cuántos bebés quieres que haya escondidos en tu rosca.</p>
          <p class="text-base leading-relaxed">¿Quieres una rosca llena de bebés? ¡Tus deseos son órdenes!</p>
        </div>
      </section>

      <section class="mb-8">
        <h3 class="section-title">Paso 4: Personaliza los castigos ¡o cámbialos a premios!</h3>
        <div class="max-w-xl">
          <p class="text-base leading-relaxed mb-4">Por default los castigos de los bebés son los clásicos tamales, pero para hacerlo más divertido... ¡Puedes personalizarlos!</p>
          <p class="text-base leading-relaxed">Crea castigos únicos o ¿por qué no? que los bebés sean premios. <br> ¡Tú decides!</p>
          <p class="text-base leading-relaxed mt-2 md:mt-6"><b>Pro Tip:</b> Combina castigos con premios para hacer el juego más entretenido</p>
        </div>
      </section>

      <section class="mb-8">
        <h3 class="section-title">Paso 5: Tu rosca está lista ¡INVITA A TU GENTE!</h3>
        <p class="text-base leading-relaxed max-w-xl">Elige <b>Crear sala con invitados</b> para repartir el link, o <b>Jugar en mi pantalla</b> y comparte tu pantalla. ¡A disfrutar la Rosca Virtual con tus seres queridos!</p>
        <div class="text-center py-4">
          <button class="btn-primary" @click="start">¡Crear Rosca Virtual!</button>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import SizePicker from '../components/SizePicker.vue'
import JoinRoom from '../components/JoinRoom.vue'

const router = useRouter()
const start = () => router.push({ name: 'settings' })
</script>
