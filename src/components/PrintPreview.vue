<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { generateListOfEquations, operationSymbols, type Equation, type Operation } from '../util/equation'

const props = defineProps<{
  count: number
  operations: Operation[]
  maxValue: number
}>()

const emit = defineEmits<{
  close: []
}>()

const { t } = useI18n()
const printEquations = ref<Equation[]>([])

const generateNewSet = () => {
  if (props.operations.length === 0) {
    printEquations.value = []
    return
  }
  printEquations.value = generateListOfEquations(
    Math.max(1, Math.floor(props.count)),
    props.operations,
    props.maxValue,
  )
}

const printWorksheet = () => {
  if (printEquations.value.length > 0) window.print()
}

onMounted(generateNewSet)
</script>

<template>
  <div class="print-preview" role="dialog" aria-modal="true" :aria-label="t('print_preview')">
    <div class="preview-toolbar">
      <h2>{{ t('print_preview') }}</h2>
      <div class="preview-actions">
        <button
          type="button"
          class="preview-button secondary"
          :disabled="operations.length === 0"
          @click="generateNewSet"
        >
          {{ t('new_set') }}
        </button>
        <button
          type="button"
          class="preview-button primary"
          :disabled="printEquations.length === 0"
          @click="printWorksheet"
        >
          <font-awesome-icon icon="print" aria-hidden="true" />
          {{ t('print') }}
        </button>
        <button
          type="button"
          class="close-button"
          :aria-label="t('close_print_preview')"
          :title="t('close_print_preview')"
          @click="emit('close')"
        >×</button>
      </div>
    </div>

    <section class="print-page">
      <header class="paper-header">
        <h1>{{ t('worksheet_title') }}</h1>
      </header>

      <p v-if="printEquations.length === 0" class="empty-preview">
        {{ t('you_need_to_select_at_least_one_operation') }}
      </p>
      <ol v-else class="print-equations">
        <li v-for="equation in printEquations" :key="equation.eq_id">
          <span class="print-expression">
            <span v-if="equation.hidden_index === 0" class="print-blank" />
            <span v-else>{{ equation.x1 }}</span>
            <span class="print-operator">{{ operationSymbols[equation.operation] }}</span>
            <span v-if="equation.hidden_index === 1" class="print-blank" />
            <span v-else>{{ equation.x2 }}</span>
            <span class="print-operator">=</span>
            <span v-if="equation.hidden_index === 2" class="print-blank" />
            <span v-else>{{ equation.result }}</span>
          </span>
        </li>
      </ol>
    </section>
  </div>
</template>

<style scoped>
.print-preview {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  overflow: auto;
  padding: 18px;
  background: rgba(4, 13, 20, 0.84);
  backdrop-filter: blur(8px);
}

.preview-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: min(850px, 100%);
  color: #f4faf7;
}

.preview-toolbar h2 {
  margin: 0;
  font-family: var(--font-ui);
  font-size: 1.1rem;
}

.preview-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.preview-button,
.close-button {
  min-height: 40px;
  border: 0;
  border-radius: 10px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.preview-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 14px;
}

.preview-button.primary {
  color: #fff;
  background: var(--teal-deep);
}

.preview-button.primary:hover:not(:disabled) {
  background: #1aa294;
}

.preview-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.preview-button.secondary {
  color: #15232c;
  background: #e5eeeb;
}

.close-button {
  width: 40px;
  padding: 0;
  color: #f4faf7;
  background: rgba(255, 255, 255, 0.1);
  font-size: 1.5rem;
}

.print-page {
  width: min(850px, 100%);
  min-height: min(1050px, calc(100vh - 100px));
  padding: 44px 52px;
  color: #17232b;
  background: #fff;
  border-radius: 5px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.35);
}

.paper-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 20px;
  padding-bottom: 14px;
  border-bottom: 1px solid #d5ddda;
}

.paper-header h1 {
  margin: 0;
  font-family: var(--font-ui);
  font-size: 1.5rem;
}

.print-equations {
  columns: 2;
  column-gap: 48px;
  margin: 24px 0 0;
  padding: 0;
  list-style: none;
}

.print-equations li {
  break-inside: avoid;
  padding: 8px 0 10px;
  border-bottom: 1px solid #edf0ef;
  font-size: 1.1rem;
  font-variant-numeric: tabular-nums;
}

.print-expression {
  display: inline-flex;
  align-items: baseline;
  min-width: 0;
}

.print-operator {
  display: inline-block;
  margin: 0 8px;
  color: #4b5b63;
}

.print-blank {
  display: inline-block;
  width: 48px;
  height: 1em;
  vertical-align: baseline;
  border-bottom: 1px solid #26343a;
}

.empty-preview {
  margin-top: 24px;
  color: #56656c;
}

@media (max-width: 560px) {
  .preview-toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .preview-actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .print-page {
    min-height: 0;
    padding: 28px 20px;
  }


  .print-equations {
    columns: 1;
  }
}

@media print {
  @page {
    margin: 12mm;
  }

  :global(html),
  :global(body) {
    min-height: 0 !important;
    margin: 0 !important;
    background: #fff !important;
  }

  :global(body *) {
    visibility: hidden !important;
  }

  .print-preview,
  .print-preview * {
    visibility: visible !important;
  }

  .print-preview {
    position: fixed !important;
    inset: 0 !important;
    display: block !important;
    overflow: visible !important;
    padding: 0 !important;
    background: #fff !important;
    backdrop-filter: none !important;
  }

  .preview-toolbar {
    display: none !important;
  }

  .print-page {
    width: auto !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    border-radius: 0 !important;
    box-shadow: none !important;
  }

  .paper-header {
    margin-bottom: 8mm;
  }

  .print-equations {
    columns: 2;
    column-gap: 16mm;
    margin-top: 0;
  }

  .print-equations li {
    padding: 3mm 0;
    font-size: 12pt;
  }
}
</style>
