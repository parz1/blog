<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()

const gsiiUrl = 'https://www.iii.u-tokyo.ac.jp/'
</script>

<template>
  <section class="w-full">
    <div>
      <div class="flex flex-wrap items-end gap-3">
        <h1
          class="text-3xl font-semibold font-serif leading-tight text-gray-900 dark:text-gray-50"
        >
          {{ t('home.profile.heading') }}
        </h1>

        <UButton
          :to="localePath('/about')"
          color="neutral"
          icon="i-lucide-arrow-right"
          size="sm"
          trailing
          variant="ghost"
          class="shrink-0"
        >
          {{ t('home.profile.actions.about') }}
        </UButton>
      </div>

      <div
        class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-6 text-gray-500 dark:text-gray-400"
      >
        <span>
          {{ t('home.profile.education.school') }}
          <ULink
            :to="gsiiUrl"
            target="_blank"
            class="font-medium text-gray-700 underline decoration-gray-300 underline-offset-4 transition-colors hover:text-primary-600 dark:text-gray-300 dark:decoration-gray-600"
          >
            {{ t('home.profile.education.program') }}
          </ULink>
          · {{ t('home.profile.education.role') }}
        </span>
        <span class="inline-flex items-center gap-1">
          <UIcon name="i-lucide-map-pin" class="size-4" />
          {{ t('home.profile.location') }}
        </span>
      </div>

      <p class="mt-3 text-base leading-7 text-gray-700 dark:text-gray-300">
        {{ t('home.profile.summary') }}
      </p>
      <p class="mt-1 text-sm leading-6 text-toned">
        {{ t('home.profile.note') }}
      </p>
    </div>
  </section>
</template>
