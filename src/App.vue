<script setup lang="ts">
import { ref } from 'vue'
import TopMenu from './components/TopMenu.vue';
import Options from './components/Options.vue';

const optionsRef = ref<{ openPrintPreview: () => void } | null>(null)
const openPrintPreview = () => optionsRef.value?.openPrintPreview()
</script>

<template>
  <div class="app">
    <div class="atmosphere" aria-hidden="true" />
    <TopMenu @print-request="openPrintPreview" />
    <main>
      <Options ref="optionsRef" />
    </main>
  </div>
</template>

<style>
:root {
  --ink: #07131f;
  --ink-soft: #0d1f2d;
  --mist: #d7ebe4;
  --foam: #f4faf7;
  --teal: #1fa89a;
  --teal-deep: #147f75;
  --slate: #5b6b78;
  --line: rgba(15, 40, 48, 0.1);
  --font-ui: 'Outfit', system-ui, sans-serif;
  --font-display: 'Fraunces', Georgia, serif;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  min-height: 100%;
  background: var(--ink);
}

html,
body,
input,
button,
select,
textarea {
  font-family: var(--font-ui);
}
</style>

<style scoped>
.app {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  color: var(--foam);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow-x: clip;
}

.atmosphere {
  position: fixed;
  inset: 0;
  z-index: -1;
  background:
    radial-gradient(ellipse 80% 55% at 12% -10%, rgba(31, 168, 154, 0.28), transparent 55%),
    radial-gradient(ellipse 70% 50% at 100% 8%, rgba(56, 120, 180, 0.22), transparent 50%),
    radial-gradient(ellipse 60% 40% at 50% 100%, rgba(20, 90, 80, 0.35), transparent 55%),
    linear-gradient(165deg, var(--ink) 0%, var(--ink-soft) 55%, #0a1824 100%);
  animation: atmosphere-drift 18s ease-in-out infinite alternate;
}

@keyframes atmosphere-drift {
  from {
    filter: hue-rotate(0deg) saturate(1);
    transform: scale(1);
  }
  to {
    filter: hue-rotate(12deg) saturate(1.08);
    transform: scale(1.03);
  }
}

:deep(input),
:deep(button),
:deep(select),
:deep(textarea) {
  font-family: inherit;
}

main {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 28px 16px 20px;
}

@media (min-width: 640px) {
  main {
    padding: 48px 24px 20px;
  }
}
</style>
