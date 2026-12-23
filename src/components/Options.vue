<script setup lang="ts">
    import { reactive, computed, ref, watch } from 'vue'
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

    const { t, locale } = useI18n()

    const defaultNames = ['Guest', 'Invité', 'Гість']

    const equation_options = reactive({
        numberOfEquations: DEFAULT_NUM_EQUATIONS,
        operations: get_operations(),
        active_operation_ids: initially_selected_operations,
        current_num_max: num_upper_limit_list[0],
        user: {
            name: t('guest')
        }
    })

    const isDefaultName = computed(() => {
        return defaultNames.includes(equation_options.user.name) || equation_options.user.name === t('guest')
    })

    const nameInputStyle = computed(() => ({
        fontFamily: 'var(--font-ui)',
        color: isDefaultName.value ? 'var(--el-text-color-secondary, #909399)' : undefined
    }))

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
    const showOperationError = ref(false)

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
            return
        }

        if (equation_options.active_operation_ids.length === 0) {
            showOperationError.value = true
            v$.value.active_operation_ids.$touch()
            return
        }

        const valid = await v$.value.$validate()
        if (!valid) return
        isRunning.value = true
    }
</script>

<template>
  <section class="setup-wrap">
    <header class="brand">
      <h1 class="brand-name">{{ t('app_name') }}</h1>
      <p class="brand-tagline">{{ t('app_tagline') }}</p>
    </header>

    <section class="setup">
      <el-form label-position="top" class="setup-form" :disabled="isRunning" @submit.prevent="onStart">
        <el-form-item :label="t('pls_enter_your_name')">
          <el-input
            id="user-name-input"
            class="user-name-input"
            v-model="equation_options.user.name"
            :class="{ 'is-default-name': isDefaultName }"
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

      </el-form>
      <el-button
        :type="isRunning ? 'danger' : 'primary'"
        :disabled="!isRunning && equation_options.active_operation_ids.length === 0"
        class="start-button"
        :class="{ 'is-running': isRunning }"
        @click="onStart"
      >
        {{ isRunning ? t('stop') : t('yes_lets_start') }}
      </el-button>
    </section>
    <EquationList v-if="isRunning" :count="equation_options.numberOfEquations" />
  </section>
</template>

<style scoped>
.setup-wrap {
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
    transform: translateY(0);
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
  .start-button {
    animation: none;
    transition: none;
  }
}
</style>
