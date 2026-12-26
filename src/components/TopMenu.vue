<script setup lang="ts">
  import { supportedLocales } from "../config/supported-locales"
  import { useI18n } from 'vue-i18n'
  import { ElDropdown, ElDropdownMenu, ElDropdownItem } from 'element-plus'
  import 'element-plus/es/components/dropdown/style/css'
  import 'element-plus/es/components/dropdown-menu/style/css'
  import 'element-plus/es/components/dropdown-item/style/css'

  const { t, locale } = useI18n()

  const emit = defineEmits<{
    'print-request': []
  }>()

  const onChangeLanguage = (locale_key: string) => {
    if (locale.value === locale_key) {
      return
    }
    locale.value = locale_key
  }
</script>

<template>
  <header class="topbar">
    <a
      class="nav-link"
      href="https://guziy.blogspot.com/2020/02/arithmetics-practice-app-for-my-son-in.html"
      target="_blank"
      rel="noopener noreferrer"
    >
      {{ t('about') }}
    </a>

    <div class="actions">
      <a
        class="icon-link"
        href="https://github.com/guziy/arithmetics-practice"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub"
      >
        <font-awesome-icon :icon="['fab', 'github']" />
      </a>

      <button
        type="button"
        class="icon-link print-link"
        :aria-label="t('print_equations')"
        :title="t('print_equations')"
        @click="emit('print-request')"
      >
        <font-awesome-icon icon="print" />
      </button>

      <el-dropdown trigger="click" @command="onChangeLanguage">
        <button type="button" class="lang-btn" aria-label="Language">
          <font-awesome-icon icon="globe" />
          <span class="lang-code">{{ locale }}</span>
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              v-for="(locale_display, locale_key) in supportedLocales"
              :key="locale_key"
              :command="locale_key"
              :class="{ active: locale === locale_key }"
            >
              {{ locale_display }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid rgba(215, 235, 228, 0.08);
  background: rgba(7, 19, 31, 0.35);
  backdrop-filter: blur(12px);
}

.nav-link,
.icon-link,
.lang-btn {
  color: rgba(244, 250, 247, 0.78);
  text-decoration: none;
  font-size: 0.92rem;
  font-weight: 500;
  letter-spacing: 0.01em;
  transition: color 160ms ease, transform 160ms ease;
}

.nav-link:hover,
.icon-link:hover,
.lang-btn:hover {
  color: #fff;
}

.actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.icon-link,
.lang-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 40px;
  min-height: 40px;
  padding: 0 10px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  cursor: pointer;
}

.icon-link:hover,
.lang-btn:hover {
  background: rgba(255, 255, 255, 0.06);
}

.lang-code {
  text-transform: uppercase;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.06em;
}

:deep(.el-dropdown-menu__item.active) {
  color: var(--teal-deep, #147f75);
  font-weight: 600;
}
</style>
