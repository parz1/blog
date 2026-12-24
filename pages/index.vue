<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { data: projects } = await useAsyncData('home-projects', () =>
  querySiteContent('projects')
    .order('updated', 'DESC')
    .select('slug', 'lang', 'title', 'summary')
    .all(),
)
const visibleProjects = computed(() =>
  localizedHomeItems(
    projects.value ?? [],
    normalizeContentLocale(locale.value),
    (p) => p.slug,
  ),
)
</script>

<template>
  <div
    class="home mx-auto grid items-start gap-y-5 px-5 pt-5 pb-16 sm:px-8 lg:pt-8"
  >
    <aside class="home__profile">
      <BaseIntroCard />
    </aside>
    <div class="min-w-0 lg:-mt-2">
      <HomeProfileIntro />
      <LatestActivitiesPreview class="mt-10" />
      <section v-if="visibleProjects.length" class="mt-10">
        <h2 class="mb-4 font-serif text-2xl font-semibold text-highlighted">
          {{ t('home.project') }}
        </h2>
        <div class="grid gap-6 sm:grid-cols-2">
          <NuxtLink
            v-for="project in visibleProjects"
            :key="project.slug"
            :to="localePath('/projects/' + project.slug)"
            class="group border-t border-default pt-4"
          >
            <h3
              class="flex items-center gap-2 font-serif text-xl font-medium text-highlighted group-hover:text-emerald-600"
            >
              {{ project.title
              }}<UIcon class="size-4" name="i-lucide-arrow-up-right" />
            </h3>
            <p class="mt-1 text-sm leading-6 text-muted">
              {{ project.summary }}
            </p>
          </NuxtLink>
        </div>
      </section>
      <LazyHomeTools hydrate-on-visible />
    </div>
  </div>
</template>

<style scoped>
.home {
  max-width: 46rem;
}
@media (min-width: 64rem) {
  .home {
    /* Keep both columns in the same centred frame, including the gutters. */
    max-width: calc(15rem + 5.75rem + 48rem + 4rem);
    grid-template-columns: 15rem minmax(0, 48rem);
    column-gap: 3rem;
    justify-content: space-between;
  }
  .home__profile {
    position: sticky;
    top: calc(var(--ui-header-height) + 2rem);
  }
}
</style>
