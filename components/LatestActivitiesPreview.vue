<script setup lang="ts">
// What changed lately, as one line of time: articles and garden
// notes together, newest first. The month stands beside the line and stays in
// view while its entries pass, so an entry only has to say its day.
//
// Expand on request so the projects and tools below stay within reach.
const STEP = 5

const { locale, t } = useI18n()
const localePath = useLocalePath()

const { data: source } = await useAsyncData('home-latest', async () => {
  const [articles, columns, concepts, entities] = await Promise.all([
    querySiteContent('articles').order('published', 'DESC').all(),
    querySiteContent('columns').order('updated', 'DESC').all(),
    querySiteContent('concepts')
      .select('slug', 'lang', 'title', 'updated', 'summary')
      .all(),
    querySiteContent('entities')
      .select('slug', 'lang', 'title', 'updated', 'summary')
      .all(),
  ])

  // only what an entry shows travels with the page
  return {
    notes: [
      ...concepts.map((n) => ({ ...n, id: 'concepts/' + n.slug })),
      ...entities.map((n) => ({ ...n, id: 'entities/' + n.slug })),
    ],
    articles: articles.map(
      ({ slug, path, lang, title, description, kind, published }) => ({
        slug,
        path,
        lang,
        title,
        description,
        kind,
        published,
      }),
    ),
    columns: columns.map(({ slug, lang, title, sections }) => ({
      slug,
      lang,
      title,
      chapters: sections.flatMap((section) =>
        section.chapters.map((chapter) => chapter.articleSlug ?? null),
      ),
    })),
  }
})

const localized = <T extends { slug?: string; path?: string; lang?: string }>(
  docs: T[],
) =>
  localizedHomeItems(
    docs,
    normalizeContentLocale(locale.value),
    (doc) => doc.slug ?? doc.path ?? '',
  )

// The kinds of thing that can stand on the line. Each has its own mark and
// tone (see the styles), and the legend lists them in this order; a new kind,
// such as academic activity, is one more entry here, one label and one mark.
const KINDS = ['post', 'log', 'note'] as const

type Kind = (typeof KINDS)[number]

// a feather for a finished piece, a notebook for working notes, and a leaf
// for the knowledge base, which this site draws as a garden
const ICONS: Record<Kind, string> = {
  post: 'i-lucide-feather',
  log: 'i-lucide-notebook-pen',
  note: 'i-lucide-leaf',
}

type Entry = {
  key: string
  kind: Kind
  at: number
  // more than one when several notes were tended on the same day
  items: { title: string; to: string; lang: string }[]
  // the column an article is a chapter of, and its place in it
  series?: { label: string; to: string }
  about?: string
}

const notes = computed(() =>
  localizedHomeItems(
    source.value?.notes ?? [],
    normalizeContentLocale(locale.value),
    (n) => n.id,
  ).toSorted((a, b) => b.updated.localeCompare(a.updated)),
)

const entries = computed<Entry[]>(() => {
  const columns = localized(source.value?.columns ?? [])
  const columnOf = (slug?: string) => {
    for (const column of columns) {
      const index = slug ? column.chapters.indexOf(slug) : -1

      if (index !== -1)
        return {
          label: `${column.title} · ${t('columns.chapterProgress', {
            current: index + 1,
            total: column.chapters.length,
          })}`,
          to: localePath(`/blog/columns/${column.slug}`),
        }
    }

    return undefined
  }

  const articles = localized(source.value?.articles ?? [])
    .filter((article) => article.kind !== 'crap')
    .map((article): Entry => {
      const slug = article.slug ?? (article.path || '').split('/').pop()
      const column = columnOf(article.slug)

      return {
        key: `article:${slug}`,
        kind: article.kind === 'log' ? 'log' : 'post',
        at: new Date(article.published).getTime(),
        items: [
          {
            title: article.title,
            to: localePath(`/blog/${slug}`),
            lang: toHtmlLang(article.lang),
          },
        ],
        series: column,
        about: article.description,
      }
    })

  // notes tended on the same day stand together, so a busy day in the garden
  // does not push the articles off the line
  const days = new Map<string, Entry>()

  for (const note of notes.value) {
    const day = note.updated.slice(0, 10)
    const item = {
      title: note.title,
      to: localePath('/' + note.id),
      lang: toHtmlLang(note.lang),
    }
    const entry = days.get(day)

    if (entry) {
      entry.items.push(item)
      entry.about = undefined
    } else
      days.set(day, {
        key: `note:${day}`,
        kind: 'note',
        at: new Date(note.updated).getTime(),
        items: [item],
        about: note.summary,
      })
  }

  return [...articles, ...days.values()]
    .filter((entry) => Number.isFinite(entry.at) && entry.at > 0)
    .toSorted((a, b) => b.at - a.at)
})

// The legend is also the filter: every kind starts switched on, and the last
// one cannot be switched off, since an empty line says nothing.
const active = ref<Kind[]>([...KINDS])

const legend = computed(() =>
  KINDS.map((kind) => ({
    kind,
    label: t(`home.timeline.kinds.${kind}`),
    count:
      kind === 'note'
        ? notes.value.length
        : entries.value.filter((entry) => entry.kind === kind).length,
    on: active.value.includes(kind),
  })).filter((item) => item.count),
)

const toggle = (kind: Kind) => {
  const next = active.value.includes(kind)
    ? active.value.filter((item) => item !== kind)
    : [...active.value, kind]

  active.value = next.length ? next : [...KINDS]
}

const visible = computed(() =>
  entries.value.filter((entry) => active.value.includes(entry.kind)),
)

const shown = ref(STEP)
const done = computed(() => shown.value >= visible.value.length)

const months = computed(() => {
  const name = new Intl.DateTimeFormat(locale.value, { month: 'short' })
  const dayOf = new Intl.DateTimeFormat(locale.value, { day: 'numeric' })
  const groups: {
    key: string
    name: string
    year: number
    // true for the first month shown of its year
    turns: boolean
    entries: (Entry & { day: string; iso: string })[]
  }[] = []

  for (const entry of visible.value.slice(0, shown.value)) {
    const date = new Date(entry.at)
    const key = `${date.getFullYear()}-${date.getMonth()}`
    const row = { ...entry, day: dayOf.format(date), iso: date.toISOString() }
    const last = groups.at(-1)

    if (last?.key === key) last.entries.push(row)
    else
      groups.push({
        key,
        name: name.format(date),
        year: date.getFullYear(),
        turns: last?.year !== date.getFullYear(),
        entries: [row],
      })
  }

  return groups
})

watch(active, () => {
  shown.value = STEP
})
</script>

<template>
  <section class="timeline-scope">
    <div class="timeline__header">
      <h2 class="font-serif text-2xl font-semibold text-highlighted">
        {{ t('home.latestActivities') }}
      </h2>
      <div
        class="timeline__legend"
        role="group"
        :aria-label="t('home.timeline.legend')"
      >
        <button
          v-for="item in legend"
          :key="item.kind"
          type="button"
          class="timeline__switch"
          :data-kind="item.kind"
          :aria-pressed="item.on"
          @click="toggle(item.kind)"
        >
          <UIcon :name="ICONS[item.kind]" class="timeline__mark" />
          <span class="timeline__label">{{ item.label }}</span>
          <span class="timeline__count">{{ item.count }}</span>
        </button>
      </div>
    </div>
    <div class="timeline">
      <!-- the part of the line already read, with a point at its tip -->
      <span class="timeline__walked" aria-hidden="true" />

      <template v-for="month in months" :key="month.key">
        <!-- the year is said once, where the line crosses into it -->
        <p v-if="month.turns" class="timeline__year">{{ month.year }}</p>

        <section class="timeline__month">
          <h3 class="timeline__when">
            <span class="timeline__name">{{ month.name }}</span>
          </h3>

          <ol class="timeline__entries">
            <li
              v-for="entry in month.entries"
              :key="entry.key"
              class="timeline__entry"
              :data-kind="entry.kind"
            >
              <span class="timeline__pin" aria-hidden="true">
                <UIcon :name="ICONS[entry.kind]" class="timeline__mark" />
              </span>
              <time class="timeline__day" :datetime="entry.iso">
                {{ entry.day }}
              </time>
              <div class="timeline__body">
                <p class="timeline__title">
                  <template v-for="(item, index) in entry.items" :key="item.to">
                    <span
                      v-if="index"
                      class="timeline__gap hidden sm:inline"
                      aria-hidden="true"
                    >
                      ·
                    </span>
                    <NuxtLink :to="item.to" :lang="item.lang">
                      {{ item.title }}
                    </NuxtLink>
                  </template>
                </p>
                <p
                  class="timeline__about"
                  :class="{ 'sr-only': !entry.about && !entry.series }"
                >
                  <span class="timeline__kind">
                    {{ t(`home.timeline.kinds.${entry.kind}`) }}
                  </span>
                  <template v-if="entry.series">
                    <span class="timeline__gap" aria-hidden="true">·</span>
                    <NuxtLink :to="entry.series.to" class="timeline__series">
                      {{ entry.series.label }}
                    </NuxtLink>
                  </template>
                  <template v-if="entry.about">
                    <span class="timeline__gap" aria-hidden="true">—</span>
                    <span :lang="entry.items[0]!.lang">{{ entry.about }}</span>
                  </template>
                </p>
              </div>
            </li>
          </ol>
        </section>
      </template>

      <div class="timeline__foot">
        <button
          v-if="!done"
          type="button"
          class="inline-flex cursor-pointer items-center gap-2 hover:text-highlighted"
          @click="shown += STEP"
        >
          {{ t('home.timeline.showMore') }}<UIcon name="i-lucide-arrow-down" />
        </button>
        <template v-if="done">
          <span class="timeline__knot" aria-hidden="true" />
          {{ t('home.timeline.start') }}
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* The line stands a month's width in from the left; on a phone it stands at
   the edge and the month sits above its entries instead of beside them. */
.timeline-scope {
  --rail: 0.25rem;
  --ink: var(--ui-text-highlighted);
  --quiet: var(--ui-text-muted);
  --faint: var(--ui-text-dimmed);
  --line: var(--ui-border);
  --ground: var(--ui-bg);
}

.timeline {
  --foot-height: 2.5rem;
  position: relative;
  view-timeline: --timeline-reading block;
}

/* the line itself, unbroken from the first month to the foot */
.timeline::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: calc(var(--foot-height) / 2);
  left: var(--rail);
  width: 1px;
  background: var(--line);
}

.timeline__when {
  position: sticky;
  top: 4rem;
  z-index: 2;
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin-left: 1.5rem;
  padding: 0.5rem 0;
  background: var(--ground);
}

.timeline__name {
  font-family: var(--font-serif);
  font-size: 1.125rem;
  font-weight: 500;
  color: var(--ink);
}

.timeline__year {
  position: relative;
  z-index: 2;
  margin-bottom: 0.75rem;
  padding-left: 1.5rem;
  letter-spacing: 0.08em;
}

.timeline__year:not(:first-of-type) {
  margin-top: 0.25rem;
}

/* a knot on the line where a year begins */
.timeline__year::after {
  content: '';
  position: absolute;
  top: 50%;
  left: calc(var(--rail) - 4px);
  width: 9px;
  height: 9px;
  border: 1px solid var(--faint);
  border-radius: 50%;
  background: var(--ground);
  transform: translateY(-50%);
}

.timeline__entries {
  display: flex;
  flex-direction: column;
  gap: 1.625rem;
  margin: 0 0 0 var(--rail);
  padding: 0.25rem 0 2.25rem 1.5rem;
  list-style: none;
}

.timeline__entry {
  position: relative;
  /* above the read part of the line, so its icon's disc interrupts that too */
  z-index: 2;
  display: grid;
  grid-template-columns: 2.625rem minmax(0, 1fr);
  align-items: baseline;
}

/* Each kind has a tone, and an icon of its own (see ICONS), so that it can be
   told apart without relying on colour. */
[data-kind='post'] {
  --tone: var(--ui-primary);
}

[data-kind='log'] {
  --tone: var(--color-violet-500);
}

[data-kind='note'] {
  --tone: var(--color-emerald-600);
}

/* The mark is the kind's icon in its tone. On the line it sits in a small
   disc of the page's ground, so the line stops short of it on either side. */
.timeline__mark {
  flex: none;
  width: 0.875rem;
  height: 0.875rem;
  color: var(--tone);
}

.timeline__pin {
  position: absolute;
  top: 0.125rem;
  left: calc(-1.5rem - 0.6875rem);
  display: grid;
  place-items: center;
  width: 1.375rem;
  height: 1.375rem;
  border-radius: 50%;
  background: var(--ground);
  transition: transform 0.2s ease;
}

.timeline__entry:hover > .timeline__pin {
  transform: scale(1.2);
}

.timeline__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  padding-bottom: 0.625rem;
  border-bottom: 1px solid var(--line);
  margin-bottom: 1.5rem;
}

.timeline__legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.5rem;
}

.timeline__switch {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  min-height: 2.5rem;
  font-size: 0.875rem;
  color: var(--ui-text-toned);
  cursor: pointer;
  transition: color 0.18s ease;
}

.timeline__switch:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 3px;
  border-radius: 0.125rem;
}

.timeline__switch[aria-pressed='false'],
.timeline__switch[aria-pressed='false'] .timeline__mark {
  color: var(--quiet);
}

.timeline__switch[aria-pressed='false'] .timeline__label {
  text-decoration: line-through;
}

.timeline__switch:hover {
  color: var(--ink);
}

.timeline__switch[aria-pressed='true']:hover .timeline__label {
  text-decoration: underline;
  text-decoration-color: var(--tone);
  text-underline-offset: 0.35rem;
}

.timeline__count,
.timeline__day,
.timeline__year {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  color: var(--quiet);
}

.timeline__day {
  white-space: nowrap;
}

.timeline__body {
  min-width: 0;
}

.timeline__title {
  font-family: var(--font-serif);
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1.55;
  overflow-wrap: anywhere;
  color: var(--ink);
  text-wrap: pretty;
}

.timeline__title a {
  transition: color 0.2s ease;
}

.timeline__title a:only-child {
  display: block;
  width: fit-content;
}

.timeline__title a:hover,
.timeline__series:hover {
  color: var(--ui-primary);
}

/* devlogs are set lighter than articles, and the knowledge base's notes in
   the plain face, a size down: they are entries in a reference, not pieces */
[data-kind='log'] .timeline__title {
  font-size: 1.0625rem;
  font-weight: 500;
}

[data-kind='note'] .timeline__title {
  font-family: var(--font-sans);
  font-size: 0.9375rem;
  font-weight: 500;
  line-height: 1.65;
}

.timeline__gap {
  margin-inline: 0.4em;
  color: var(--faint);
}

.timeline__about {
  margin-top: 0.3rem;
  overflow: hidden;
  font-size: 0.84375rem;
  line-height: 1.7;
  color: var(--quiet);
  text-overflow: ellipsis;
  white-space: nowrap;
}

[data-kind='post'] .timeline__about {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  white-space: normal;
  overflow-wrap: anywhere;
}

.timeline__kind {
  font-weight: 500;
  color: var(--tone);
}

.timeline__series {
  color: var(--ui-text-toned);
  transition: color 0.2s ease;
}

.timeline__foot {
  position: relative;
  display: flex;
  align-items: center;
  min-height: var(--foot-height);
  margin-left: var(--rail);
  padding-left: 1.5rem;
  font-size: 0.8125rem;
  color: var(--quiet);
}

.timeline__foot button {
  min-height: var(--foot-height);
}

.timeline__knot {
  position: absolute;
  left: -4px;
  width: 9px;
  height: 9px;
  border: 1px solid var(--faint);
  border-radius: 50%;
  background: var(--ground);
}

.timeline__walked {
  display: none;
}

@media (width < 40rem) {
  .timeline__header {
    flex-direction: column;
    align-items: flex-start;
    margin-bottom: 1rem;
  }
  .timeline__legend {
    column-gap: 1rem;
  }
  .timeline__entries {
    padding-bottom: 1.5rem;
  }
  .timeline__title {
    display: grid;
    justify-items: start;
    gap: 0.375rem;
  }
}

@media (min-width: 40rem) {
  .timeline-scope {
    --rail: 5.5rem;
  }

  .timeline__month {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }

  /* the month stands in the margin left of the line and waits there while
     its entries go by */
  .timeline__when {
    top: 5.5rem;
    grid-area: 1 / 1;
    align-self: start;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.25rem;
    width: var(--rail);
    margin-left: 0;
    padding: 0 1.25rem 0 0;
    background: none;
  }

  .timeline__name {
    font-size: 1.75rem;
    line-height: 1.1;
  }

  /* the year stands in the margin too, level with its knot */
  .timeline__year {
    width: var(--rail);
    padding: 0 1.25rem 0 0;
    text-align: right;
  }

  .timeline__entries {
    grid-area: 1 / 1;
  }
}

/* Where the browser can tie an animation to scrolling, the read part of the
   line darkens with a point travelling at its tip, and entries settle into
   place as they arrive. Elsewhere, and for readers who asked for less motion,
   nothing moves. */
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .timeline__walked {
      position: absolute;
      top: 0;
      left: var(--rail);
      z-index: 1;
      display: block;
      width: 1px;
      background: var(--ink);
      animation: timeline-walk linear both;
      animation-timeline: --timeline-reading;
      animation-range: cover 20vh cover calc(100% - 80vh);
    }

    .timeline__walked::after {
      content: '';
      position: absolute;
      bottom: -4px;
      left: -4px;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: var(--ink);
      box-shadow: 0 0 0 5px
        color-mix(in oklab, var(--ui-primary) 22%, transparent);
    }

    .timeline__entry {
      animation: timeline-arrive linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 70%;
    }
  }
}

@keyframes timeline-walk {
  from {
    height: 0;
  }

  to {
    height: calc(100% - var(--foot-height) / 2);
  }
}

@keyframes timeline-arrive {
  from {
    opacity: 0;
    transform: translateY(12px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}
</style>
