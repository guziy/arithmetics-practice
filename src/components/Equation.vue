<script setup lang="ts">
defineProps<{
  number: number
}>()
</script>

<template>
  <article class="equation">
    <span>Equation {{ number }} — coming soon</span>
  </article>
</template>

<style scoped>
.equation {
  padding: 18px 20px;
  color: #15232c;
  background: rgba(244, 250, 247, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 16px;
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.16);
}
</style>
