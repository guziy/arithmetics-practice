<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import EquationView from './Equation.vue'
import type { Equation } from '../util/equation'

const props = defineProps<{
  equations: Equation[]
  displayAll: boolean
}>()

const emit = defineEmits<{
  complete: []
  'answer-validated': [isCorrect: boolean]
}>()

const validatedEquationIds = new Set<number>()
const listRef = ref<HTMLElement | null>(null)
const visibleCount = ref(1)
const visibleEquations = computed(() => (
  props.displayAll ? props.equations : props.equations.slice(0, visibleCount.value)
))

onMounted(async () => {
  await nextTick()
  const firstEquation = listRef.value?.querySelector<HTMLElement>('.equation')
  firstEquation?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  listRef.value?.querySelector<HTMLInputElement>('.answer-input:not(:disabled)')?.focus({ preventScroll: true })
})

const onEquationValidated = (eqId: number, isCorrect: boolean) => {
  if (validatedEquationIds.has(eqId)) return
  validatedEquationIds.add(eqId)
  emit('answer-validated', isCorrect)
  if (!props.displayAll && visibleCount.value < props.equations.length) {
    const nextIndex = visibleCount.value
    visibleCount.value += 1
    nextTick(() => {
      requestAnimationFrame(() => {
        const nextEquation = listRef.value?.children.item(nextIndex)
        if (nextEquation instanceof HTMLElement) {
          nextEquation.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      })
    })
  }
  if (validatedEquationIds.size === props.equations.length) {
    emit('complete')
  }
}
</script>

<template>
  <section ref="listRef" class="equation-list" :class="{ 'is-sequential': !displayAll }" aria-label="Equations">
    <EquationView
      v-for="equation in visibleEquations"
      :key="equation.eq_id"
      :equation="equation"
      @update:user-input="equation.user_input = $event"
      @validated="onEquationValidated(equation.eq_id, $event)"
    />
  </section>
</template>

<style scoped>
.equation-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
  gap: 14px;
  width: min(900px, 100%);
  margin: 28px auto 18px;
}

.equation-list.is-sequential {
  justify-items: center;
}

.equation-list.is-sequential :deep(.equation) {
  width: min(380px, 100%);
}
</style>
