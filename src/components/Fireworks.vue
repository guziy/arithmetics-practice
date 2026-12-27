<template>
  <div class="fireworks" aria-hidden="true">
    <img class="fireworks-gif" src="../../assets/fireworks1.gif" alt="" />
  </div>
</template>

<style scoped>
.fireworks {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.fireworks-gif {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.72;
  mix-blend-mode: screen;
}
</style>
