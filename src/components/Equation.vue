<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Equation, operationSymbols } from '../util/equation'

const props = defineProps<{
  equation: Equation
}>()

const { t } = useI18n()
const isValidated = ref(false)

const emit = defineEmits<{
  'update:user-input': [value: number | null]
  validated: [isCorrect: boolean]
}>()

const equationParts = computed(() => [
  props.equation.x1,
  props.equation.x2,
  props.equation.result,
])

const isCorrect = computed(() => props.equation.validateUserInput(props.equation.user_input))

const onInput = (event: Event) => {
  const value = (event.target as HTMLInputElement).value
  emit('update:user-input', value === '' ? null : Number(value))
}

const validateAnswer = (): boolean => {
  if (props.equation.user_input === null || isValidated.value) return false
  isValidated.value = true
  emit('validated', isCorrect.value)
  return true
}

const onAnswerEnter = async (event: KeyboardEvent) => {
  if (!validateAnswer()) return
  await nextTick()

  const currentInput = event.currentTarget as HTMLInputElement
  let nextEquation = currentInput.closest('.equation')?.nextElementSibling

  while (nextEquation) {
    const nextInput = nextEquation.querySelector<HTMLInputElement>('.answer-input:not(:disabled)')
    if (nextInput) {
      nextInput.focus()
      return
    }
    nextEquation = nextEquation.nextElementSibling
  }
}
</script>

<template>
  <article class="equation">
    <div class="equation-expression">
      <template v-for="(part, index) in equationParts" :key="index">
        <span v-if="index > 0" class="operator">
          {{ index === 1 ? operationSymbols[equation.operation] : '=' }}
        </span>
        <input
          v-if="equation.hidden_index === index"
          class="answer-input"
          :class="{ 'is-incorrect': isValidated && !isCorrect }"
          type="number"
          inputmode="numeric"
          step="1"
          :value="equation.user_input ?? ''"
          :aria-label="t('answer_input')"
          :aria-invalid="isValidated && !isCorrect"
          :disabled="isValidated"
          @input="onInput"
          @keydown.enter.prevent="onAnswerEnter"
        >
        <span v-else>{{ part }}</span>
      </template>
    </div>
    <div class="equation-actions">
      <button
        v-if="!isValidated"
        class="validate-button"
        type="button"
        :disabled="equation.user_input === null"
        :aria-label="t('validate_answer')"
        :title="t('validate_answer')"
        @click="validateAnswer"
      >
        {{ t('validate_answer') }}
      </button>
      <span
        v-else
        class="validation-feedback"
        :class="isCorrect ? 'is-correct' : 'is-incorrect'"
        role="status"
        :aria-label="t(isCorrect ? 'answer_correct' : 'answer_incorrect')"
        :title="t(isCorrect ? 'answer_correct' : 'answer_incorrect')"
      >{{ isCorrect ? '✓' : '✕' }}</span>
    </div>
  </article>
</template>

<style scoped>
.equation {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 92px;
  padding: 18px 16px;
  color: #15232c;
  background: rgba(244, 250, 247, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 16px;
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.16);
}

.equation-expression {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(5px, 1.2vw, 9px);
  flex: 1;
  min-width: 0;
  font-family: var(--font-ui);
  font-size: clamp(1rem, 1.8vw, 1.25rem);
  font-variant-numeric: tabular-nums;
}

.operator {
  color: #147f75;
}

.answer-input {
  appearance: textfield;
  -moz-appearance: textfield;
  width: 76px;
  min-width: 0;
  padding: 5px 7px;
  border: 1px solid rgba(15, 40, 48, 0.2);
  border-radius: 8px;
  color: inherit;
  background: #fff;
  font: inherit;
  text-align: center;
}

.answer-input::-webkit-inner-spin-button,
.answer-input::-webkit-outer-spin-button {
  margin: 0;
  -webkit-appearance: none;
}

.answer-input:focus-visible {
  outline: 2px solid #5b6b78;
  outline-offset: 2px;
}

.answer-input:disabled {
  opacity: 1;
}

.equation-actions {
  position: absolute;
  top: -14px;
  right: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  min-width: 36px;
  min-height: 36px;
}

.validate-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 34px;
  padding: 0 10px;
  border: 1px solid rgba(15, 40, 48, 0.2);
  border-radius: 7px;
  color: #fff;
  background: var(--teal-deep);
  font: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.validate-button:hover:not(:disabled) {
  background: #1aa294;
}

.validate-button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.validate-button:focus-visible {
  outline: 2px solid #1fa89a;
  outline-offset: 2px;
}

.validation-feedback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  min-height: 34px;
  padding: 0 8px;
  border: 1px solid rgba(15, 40, 48, 0.2);
  border-radius: 7px;
  background: #fff;
  font-size: 1.6rem;
  font-weight: 700;
  line-height: 1;
}

.validation-feedback.is-correct {
  color: #168653;
}

.validation-feedback.is-incorrect {
  color: #c0392b;
}

.answer-input.is-incorrect {
  border-color: #c0392b;
  background: #fff1ef;
}
</style>
