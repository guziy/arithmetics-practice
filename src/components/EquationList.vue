<script setup lang="ts">
import Equation from './Equation.vue'

defineProps<{
  count: number
}>()
</script>

<template>
  <section class="equation-list" aria-label="Equations">
    <Equation v-for="number in count" :key="number" :number="number" />
  </section>
</template>

<style scoped>
.equation-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
  gap: 14px;
  width: min(900px, 100%);
  margin: 28px auto 0;
}
</style>
