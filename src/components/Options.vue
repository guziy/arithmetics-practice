<script setup lang="ts">
    import { reactive, computed, onBeforeUnmount, ref, watch } from 'vue'
    import { useI18n } from 'vue-i18n'
    import { required, minValue, maxValue, integer, helpers } from '@vuelidate/validators'
    import useVuelidate from '@vuelidate/core'
    import {
        DEFAULT_NUM_EQUATIONS,
        initially_selected_operations,
        MAX_NUM_EQUATIONS,
        MIN_NUM_EQUATIONS,
        num_upper_limit_list
    } from '../util/constants'
    import { get_operations } from '../util/operations'
    import EquationList from './EquationList.vue'
    import PrintPreview from './PrintPreview.vue'
    import { generateListOfEquations, type Operation, type Equation } from '../util/equation'

    const { t, locale } = useI18n()

    const defaultNames = ['Guest', 'Invité', 'Гість']

    const equation_options = reactive({
        numberOfEquations: DEFAULT_NUM_EQUATIONS,
        operations: get_operations(),
        active_operation_ids: initially_selected_operations,
        current_num_max: 100,
        displayAllEquations: true,
        user: {
            name: t('guest')
        }
    })

    const selectedOperations = computed(() => equation_options.active_operation_ids as Operation[])

    const isDefaultName = computed(() => {
        return defaultNames.includes(equation_options.user.name) || equation_options.user.name === t('guest')
    })

    const nameInputStyle = computed(() => ({
        fontFamily: 'var(--font-ui)',
        color: isDefaultName.value ? 'var(--el-text-color-secondary, #909399)' : undefined
    }))

    const onNameFocus = () => {
        if (isDefaultName.value) equation_options.user.name = ''
    }

    watch(locale, () => {
        if (isDefaultName.value) {
            equation_options.user.name = t('guest')
        }
    })

    const exerciseCountMessage = () =>
        `${t('number_of_exercises_should_be')} ${MIN_NUM_EQUATIONS} ${t('and')} ${MAX_NUM_EQUATIONS}`

    const validations = computed(() => ({
        numberOfEquations: {
            required,
            integer: helpers.withMessage(() => t('integer_is_required'), integer),
            min: helpers.withMessage(exerciseCountMessage, minValue(MIN_NUM_EQUATIONS)),
            max: helpers.withMessage(exerciseCountMessage, maxValue(MAX_NUM_EQUATIONS))
        },
        active_operation_ids: {
            required: helpers.withMessage(
                () => t('you_need_to_select_at_least_one_operation'),
                required
            )
        }
    }))

    const v$ = useVuelidate(validations, equation_options)
    const isRunning = ref(false)
    const isPrintPreviewOpen = ref(false)
    const showOperationError = ref(false)
    const equations = ref<Equation[]>([])
    const settingsExpanded = ref(true)
    const elapsedTimeSeconds = ref(0)
    const correctAnswers = ref(0)
    const incorrectAnswers = ref(0)
    const sessionComplete = ref(false)
    const hasIncorrectAnswer = ref(false)
    let timerHandle: ReturnType<typeof setInterval> | undefined
    let timerStartedAt: number | null = null

    const formattedElapsed = computed(() => {
        const minutes = Math.floor(elapsedTimeSeconds.value / 60).toString().padStart(2, '0')
        const seconds = (elapsedTimeSeconds.value % 60).toString().padStart(2, '0')
        return `${minutes}:${seconds}`
    })

    const isComplete = computed(() => sessionComplete.value)

    const isPerfect = computed(() => isComplete.value && !hasIncorrectAnswer.value)

    const correctProgress = computed(() => {
        if (equations.value.length === 0) return '0%'
        return `${(correctAnswers.value / equations.value.length) * 100}%`
    })

    const incorrectProgress = computed(() => {
        if (equations.value.length === 0) return '0%'
        return `${(incorrectAnswers.value / equations.value.length) * 100}%`
    })

    const onAnswerValidated = (isCorrect: boolean) => {
        if (isCorrect) correctAnswers.value += 1
        else {
            incorrectAnswers.value += 1
            hasIncorrectAnswer.value = true
        }
    }

    const stopTimer = () => {
        if (timerHandle !== undefined) {
            clearInterval(timerHandle)
            timerHandle = undefined
        }
        if (timerStartedAt !== null) {
            elapsedTimeSeconds.value = Math.floor((Date.now() - timerStartedAt) / 1000)
            timerStartedAt = null
        }
    }

    const onSessionComplete = () => {
        sessionComplete.value = true
        stopTimer()
    }

    const startTimer = () => {
        stopTimer()
        elapsedTimeSeconds.value = 0
        timerStartedAt = Date.now()
        timerHandle = setInterval(() => {
            if (timerStartedAt !== null) {
                elapsedTimeSeconds.value = Math.floor((Date.now() - timerStartedAt) / 1000)
            }
        }, 250)
    }

    onBeforeUnmount(stopTimer)

    const openPrintPreview = () => {
        isPrintPreviewOpen.value = true
    }

    defineExpose({ openPrintPreview })

    const onSettingsToggle = (event: Event) => {
        settingsExpanded.value = (event.currentTarget as HTMLDetailsElement).open
    }

    const fieldMessage = (field: { $error: boolean; $errors: { $message: unknown }[] }) => {
        if (!field.$error || field.$errors.length === 0) return ''
        return String(field.$errors[0].$message ?? '')
    }

    const onOperationsChange = (operations: string[]) => {
        v$.value.active_operation_ids.$touch()
        showOperationError.value = operations.length === 0
    }

    const onStart = async () => {
        if (isRunning.value) {
            isRunning.value = false
            sessionComplete.value = false
            hasIncorrectAnswer.value = false
            stopTimer()
            equations.value = []
            settingsExpanded.value = true
            return
        }

        if (equation_options.active_operation_ids.length === 0) {
            showOperationError.value = true
            v$.value.active_operation_ids.$touch()
            return
        }

        const valid = await v$.value.$validate()
        if (!valid) return

        equations.value = generateListOfEquations(
            equation_options.numberOfEquations,
            equation_options.active_operation_ids as Operation[],
            equation_options.current_num_max,
        )
        correctAnswers.value = 0
        incorrectAnswers.value = 0
        sessionComplete.value = false
        hasIncorrectAnswer.value = false
        settingsExpanded.value = false
        isRunning.value = true
        startTimer()
    }
</script>

<template>
  <section class="setup-wrap">
    <header v-if="!isRunning" class="brand">
      <p class="brand-tagline">{{ t('app_tagline') }}</p>
    </header>

    <section class="setup" :class="{ 'is-running': isRunning }">
      <el-form label-position="top" class="setup-form" :disabled="isRunning" @submit.prevent="onStart">
        <details
          class="settings-disclosure"
          :open="settingsExpanded"
          @toggle="onSettingsToggle"
        >
          <summary>{{ t('exercise_settings') }}</summary>
          <div class="settings-fields">
            <el-form-item :label="t('pls_enter_your_name')">
              <el-input
                id="user-name-input"
                class="user-name-input"
                v-model="equation_options.user.name"
                :class="{ 'is-default-name': isDefaultName }"
                @focus="onNameFocus"
                :input-style="nameInputStyle"
              />
            </el-form-item>

            <el-form-item
              :label="t('lets_do_few_exercises')"
              :error="fieldMessage(v$.numberOfEquations)"
            >
              <el-input-number
                id="input-num-exercises"
                v-model="equation_options.numberOfEquations"
                :min="MIN_NUM_EQUATIONS"
                :max="MAX_NUM_EQUATIONS"
                @change="v$.numberOfEquations.$touch()"
              />
            </el-form-item>

            <el-form-item
              :label="t('choose_operations')"
              :error="showOperationError ? t('you_need_to_select_at_least_one_operation') : fieldMessage(v$.active_operation_ids)"
            >
              <el-checkbox-group
                v-model="equation_options.active_operation_ids"
                class="operations"
                @change="onOperationsChange"
              >
                <el-checkbox
                  v-for="op in equation_options.operations"
                  :key="op.id"
                  :value="op.id"
                  class="op-chip"
                >
                  <span class="op-label">{{ t(op.label) }}</span>
                  <span class="op-symbol">{{ op.symbol }}</span>
                </el-checkbox>
              </el-checkbox-group>
            </el-form-item>

            <el-form-item :label="t('choose_maximum_number')">
              <el-select v-model="equation_options.current_num_max" class="limit-select">
                <el-option
                  v-for="alimit in num_upper_limit_list"
                  :key="alimit"
                  :label="alimit"
                  :value="alimit"
                />
              </el-select>
            </el-form-item>

            <el-form-item>
              <el-checkbox v-model="equation_options.displayAllEquations">
                {{ t('show_all_equations') }}
              </el-checkbox>
            </el-form-item>
          </div>
        </details>
      </el-form>
      <el-button
        :type="isRunning ? 'danger' : 'primary'"
        :disabled="!isRunning && equation_options.active_operation_ids.length === 0"
        class="start-button"
        :class="{ 'is-running': isRunning }"
        @click="onStart"
      >
        {{ isRunning ? t('new_session') : t('yes_lets_start') }}
      </el-button>
      <section v-if="isRunning" class="session-status">
        <div
          class="timer-status"
          role="timer"
          :aria-label="`${equation_options.user.name}: ${t('elapsed_time')} ${formattedElapsed}`"
        >
          <span>{{ equation_options.user.name }}:</span>
          <span class="timer-reading">
            <span>{{ t('elapsed_time') }}</span>
            <font-awesome-icon icon="stopwatch" aria-hidden="true" />
            <span>{{ formattedElapsed }}</span>
          </span>
        </div>
        <div class="answer-progress-summary">
          <span class="correct-count">
            <font-awesome-icon icon="check" aria-hidden="true" />
            {{ t('correct') }}: {{ correctAnswers }}
          </span>
          <span class="incorrect-count">
            <font-awesome-icon icon="times" aria-hidden="true" />
            {{ t('incorrect') }}: {{ incorrectAnswers }}
          </span>
        </div>
        <div
          class="answer-progress"
          role="progressbar"
          :aria-label="t('answer_progress')"
          :aria-valuemin="0"
          :aria-valuemax="equations.length"
          :aria-valuenow="correctAnswers + incorrectAnswers"
        >
          <span class="progress-correct" :style="{ width: correctProgress }" />
          <span class="progress-incorrect" :style="{ width: incorrectProgress }" />
        </div>
        <h1 v-if="isComplete && hasIncorrectAnswer" class="completion-message">{{ t('all_done_try_again') }}</h1>
        <h1 v-else-if="isPerfect" class="completion-message">{{ t('great_job') }}</h1>
        <div v-if="isPerfect" class="completion-applause" aria-hidden="true">
          <span class="applause-hand-left">🫱</span><span class="applause-hand-right">🫲</span>
        </div>
      </section>
    </section>
    <EquationList v-if="isRunning" :equations="equations" :display-all="equation_options.displayAllEquations" @answer-validated="onAnswerValidated" @complete="onSessionComplete" />
    <PrintPreview
      v-if="isPrintPreviewOpen"
      :count="equation_options.numberOfEquations"
      :operations="selectedOperations"
      :max-value="equation_options.current_num_max"
      @close="isPrintPreviewOpen = false"
    />
  </section>
</template>

<style scoped>
.setup-wrap {
  position: relative;
  isolation: isolate;
  display: flex;
  flex: 1;
  flex-direction: column;
  width: min(900px, 100%);
  margin: 0 auto;
  animation: rise-in 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.brand {
  text-align: center;
  margin-bottom: 22px;
}

.brand-name {
  margin: 0;
  font-family: var(--font-display);
  font-size: clamp(2.35rem, 8vw, 3.1rem);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.02em;
  color: var(--foam);
  text-wrap: balance;
}


.brand-tagline {
  margin: 10px 0 0;
  font-size: 1rem;
  font-weight: 400;
  color: rgba(215, 235, 228, 0.72);
}

.setup {
  width: min(440px, 100%);
  margin: 0 auto;
  padding: 26px 24px 22px;
  background: linear-gradient(180deg, rgba(244, 250, 247, 0.97), rgba(244, 250, 247, 0.94));
  color: #15232c;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 22px;
  text-align: left;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.5) inset,
    0 24px 50px rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(8px);
}

.setup-wrap > :not(.print-preview) {
  position: relative;
  z-index: 1;
}

.setup.is-running {
  position: sticky;
  top: 12px;
  z-index: 5;
}

.timer-status {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 5px 8px;
  padding-bottom: 14px;
  color: var(--ink-soft);
  font-size: 0.9rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.timer-reading {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.timer-reading :deep(svg) {
  color: var(--teal-deep);
}

.session-status {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}

.answer-progress-summary {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 12px;
  color: var(--slate);
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
}

.correct-count,
.incorrect-count {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.correct-count {
  color: #168653;
}

.incorrect-count {
  color: #c0392b;
}

.answer-progress {
  display: flex;
  width: 100%;
  height: 4px;
  margin-top: 7px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(15, 40, 48, 0.12);
}

.progress-correct {
  height: 100%;
  background: #168653;
  transition: width 180ms ease;
}

.progress-incorrect {
  height: 100%;
  background: #c0392b;
  transition: width 180ms ease;
}

.completion-message {
  margin: 22px 0 0;
  color: var(--teal-deep);
  font-family: var(--font-ui);
  font-size: clamp(1.8rem, 6vw, 2.6rem);
  font-weight: 700;
  line-height: 1.1;
  text-align: center;
}

.completion-applause {
  display: flex;
  justify-content: center;
  gap: 0.08em;
  margin-top: 10px;
  font-size: clamp(1.8rem, 6vw, 2.4rem);
  line-height: 1;
}

.completion-applause span {
  display: inline-block;
  animation-duration: 520ms;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

.applause-hand-left {
  animation-name: clap-left;
}

.applause-hand-right {
  animation-name: clap-right;
}

@keyframes clap-left {
  0%, 100% { transform: translateX(-0.16em); }
  45%, 60% { transform: translateX(0.1em) scale(0.94); }
}

@keyframes clap-right {
  0%, 100% { transform: translateX(0.16em); }
  45%, 60% { transform: translateX(-0.1em) scale(0.94); }
}

.settings-disclosure {
  margin-top: 14px;
  border-top: 1px solid var(--line);
}

.settings-disclosure summary {
  padding: 14px 0 10px;
  color: var(--teal-deep);
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  user-select: none;
}

.settings-disclosure summary::marker {
  color: var(--teal);
}

.settings-fields {
  padding-top: 8px;
}

.setup-form :deep(.el-form-item__label) {
  color: var(--slate);
  font-weight: 500;
  font-size: 0.9rem;
  margin-bottom: 4px !important;
}

.setup-form :deep(.el-input__wrapper),
.setup-form :deep(.el-select__wrapper) {
  border-radius: 12px;
  box-shadow: 0 0 0 1px var(--line) inset;
  background: #fff;
  transition: box-shadow 160ms ease;
}

.setup-form :deep(.el-input__wrapper:hover),
.setup-form :deep(.el-select__wrapper:hover),
.setup-form :deep(.el-input__wrapper.is-focus),
.setup-form :deep(.el-select__wrapper.is-focused) {
  box-shadow: 0 0 0 1px rgba(31, 168, 154, 0.55) inset;
}

.setup-form :deep(.el-input-number) {
  width: 160px;
}

.setup-form :deep(.el-input-number .el-input__wrapper) {
  padding-left: 8px;
  padding-right: 8px;
}

.operations {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  width: 100%;
}

.operations :deep(.el-checkbox) {
  margin-right: 0;
  height: auto;
  width: 100%;
}

.operations :deep(.el-checkbox__label) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: #fff;
  color: #15232c;
  font-weight: 500;
  transition: border-color 160ms ease, background 160ms ease, transform 160ms ease;
}

.operations :deep(.el-checkbox__input) {
  display: none;
}

.operations :deep(.el-checkbox.is-checked .el-checkbox__label) {
  border-color: rgba(31, 168, 154, 0.55);
  background: rgba(31, 168, 154, 0.1);
  color: var(--teal-deep);
}

.operations :deep(.el-checkbox__label:hover) {
  transform: translateY(-1px);
}

.op-symbol {
  font-family: var(--font-display);
  font-size: 1.05rem;
  opacity: 0.75;
}

.limit-select {
  width: 140px;
}

.start-button {
  --el-button-bg-color: var(--teal-deep);
  --el-button-border-color: var(--teal-deep);
  --el-button-hover-bg-color: #1aa294;
  --el-button-hover-border-color: #1aa294;
  --el-button-active-bg-color: #11685f;
  --el-button-active-border-color: #11685f;
  width: 100%;
  height: 46px;
  margin-top: 10px;
  border: 0 !important;
  border-radius: 14px !important;
  background: linear-gradient(180deg, #2bb9aa, var(--teal-deep)) !important;
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  box-shadow: 0 10px 24px rgba(20, 127, 117, 0.28);
  transition: transform 160ms ease, box-shadow 160ms ease, filter 160ms ease;
}

.start-button:hover {
  filter: brightness(1.04);
  transform: translateY(-1px);
  box-shadow: 0 14px 28px rgba(20, 127, 117, 0.34);
  background: linear-gradient(180deg, #34c4b4, #1aa294) !important;
}

.start-button.is-disabled {
  color: #eef1f2 !important;
  background: #89949a !important;
  box-shadow: none;
  cursor: not-allowed;
  filter: none;
  transform: none;
}

.start-button.is-running {
  --el-button-bg-color: #c0392b;
  --el-button-border-color: #c0392b;
  --el-button-hover-bg-color: #d64536;
  --el-button-hover-border-color: #d64536;
  background: linear-gradient(180deg, #e74c3c, #c0392b) !important;
  box-shadow: 0 10px 24px rgba(192, 57, 43, 0.28);
}

.start-button.is-running:hover {
  background: linear-gradient(180deg, #f05a4a, #d64536) !important;
  box-shadow: 0 14px 28px rgba(192, 57, 43, 0.34);
}

.start-button:active {
  transform: translateY(0);
}

.user-name-input :deep(.el-input__inner),
#user-name-input {
  font-family: var(--font-ui);
}

.user-name-input.is-default-name :deep(.el-input__inner),
#user-name-input.is-default-name {
  color: var(--el-text-color-secondary, #909399);
}

@keyframes rise-in {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (max-width: 480px) {
  .setup {
    padding: 22px 16px 18px;
    border-radius: 18px;
  }

  .operations {
    grid-template-columns: 1fr;
  }

  .brand {
    margin-bottom: 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .setup-wrap,
  .operations :deep(.el-checkbox__label),
  .start-button,
  .completion-applause span {
    animation: none;
    transition: none;
  }
}
</style>
