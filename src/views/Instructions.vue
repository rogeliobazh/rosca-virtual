<template>
  <div class="step-container bg-white shadow-md max-w-5xl mx-auto">
    <div class="header" style="background-color: #F5F3DE;">
      <div class="flex flex-col md:flex-row justify-between items-center py-14 px-9">
        <div class="max-w-xl">
          <template v-if="!mobile">
            <h1 class="text-3xl mb-4 font-bold">¡Bienvenidos!</h1>
            <p class="text-2xl leading-relaxed mb-8">Con <b>Rosca Virtual</b> comparte con tu familia y amigos la tradición de la Rosca de Reyes ¡Sin salir de casa!</p>
            <button class="btn-primary mb-4 md:mb-0" @click="start">¡Crear Rosca Virtual!</button>
            <div class="mt-6">
              <p class="text-sm mb-2">¿Te invitaron a una rosca? Escribe el código de la sala:</p>
              <JoinRoom />
            </div>
          </template>
          <template v-else>
            <h1 class="text-3xl mb-4 font-bold">¡Lo sentimos mucho!</h1>
            <p class="text-base leading-relaxed my-2">En este momento las roscas se parten en bandejas más grandes que tu celular. <b>Utiliza tu computadora</b> e invita a tu familia y amigos para disfrutarla al máximo!</p>
            <div class="my-4">
              <p class="text-sm mb-2">¿Te invitaron a una rosca? Escribe el código de la sala:</p>
              <JoinRoom />
            </div>
            <p class="text-xs leading-relaxed my-2">Pst, pst, visítanos en nuestra página de <a :href="SOCIAL.facebook" class="font-bold" target="_blank" rel="noopener">Facebook</a> y ve por un chocolatito para acompañar tu rosca.</p>
          </template>
        </div>
        <div>
          <img :src="mobile ? '/assets/img/SadGrogu.png' : '/assets/img/header.png'" alt="Rosca Virtual" style="max-width: 250px;">
        </div>
      </div>
    </div>
    <div class="px-9 py-9">
      <section class="mb-8">
        <h3 class="section-title">¿Cómo empezar?</h3>
        <div class="flex flex-col md:flex-row justify-between">
          <div class="max-w-xl">
            <p class="text-base leading-relaxed">Hay dos formas de jugar:</p>
            <p class="text-base leading-relaxed mt-2"><b>Sala con invitados:</b> creas la rosca, compartes un link o QR, y cada quien parte su pieza desde su propio celular o computadora. Todos ven en vivo lo que sale.</p>
            <p class="text-base leading-relaxed mt-2"><b>En tu pantalla:</b> tú partes las piezas mientras compartes pantalla por videollamada.</p>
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
        <div v-if="!mobile" class="text-center py-4">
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
import { isMobile } from '../composables/useMobile'
import { SOCIAL } from '../data/credits'

const router = useRouter()
const mobile = isMobile()
const start = () => router.push({ name: 'settings' })
</script>
