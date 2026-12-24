<script setup lang="ts">
import { useClipboard } from '@vueuse/core'

const localePath = useLocalePath()
const { t } = useI18n()

const panelId = useId()
const mobilePanels = [
  { key: 'places', icon: 'i-lucide-compass', label: 'home.places.heading' },
  { key: 'contact', icon: 'i-lucide-mail', label: 'introCard.contact' },
] as const
const openPanel = ref<(typeof mobilePanels)[number]['key'] | null>(null)

const pageLinks = [
  {
    icon: 'i-lucide-user-round',
    labelKey: 'introCard.pageLinks.aboutMe',
    to: '/about',
  },
  {
    icon: 'i-lucide-waypoints',
    labelKey: 'introCard.pageLinks.aboutSite',
    to: '/about-this-site',
  },
]

// The four places this site is made of, each with the icon and tone it has
// elsewhere on the home page (the feather and the leaf mark the timeline too).
const places = [
  {
    icon: 'i-lucide-feather',
    tone: 'text-primary-600 dark:text-primary-400',
    labelKey: 'menu.blog',
    to: '/blog',
  },
  {
    icon: 'i-lucide-leaf',
    tone: 'text-emerald-600 dark:text-emerald-400',
    labelKey: 'garden.title',
    to: '/garden',
  },
  {
    icon: 'i-lucide-flask-conical',
    tone: 'text-amber-600 dark:text-amber-400',
    labelKey: 'menu.lab',
    to: '/demo',
  },
  {
    icon: 'i-lucide-package',
    tone: 'text-violet-600 dark:text-violet-400',
    labelKey: 'home.places.products',
    to: '/projects',
  },
]

// 第一个邮箱（仕事メール）
const source1 = ref('parz1zhou@gmail.com')
const {
  text: text1,
  copy: copy1,
  copied: copied1,
  isSupported: isSupported1,
} = useClipboard({ source: source1 })

// 第二个邮箱（アカデミックメール）
const source2 = ref('zhoulei@g.ecc.u-tokyo.ac.jp')
const {
  text: text2,
  copy: copy2,
  copied: copied2,
  isSupported: isSupported2,
} = useClipboard({ source: source2 })

const handleCopyEmailToClipboard1 = () => copy1()
const handleCopyEmailToClipboard2 = () => copy2()
</script>

<template>
  <div class="flex flex-col justify-center items-center lg:items-start">
    <div class="lg:-ml-2">
      <img
        class="rounded-full size-28 lg:size-50 bg-black object-cover transition-shadow shadow-xl hover:shadow-2xl"
        src="~/assets/avatar.jpg"
        :alt="t('introCard.avatarAlt')"
      />
    </div>
    <div
      class="mt-4 mb-0 flex items-center justify-center gap-3 font-serif lg:justify-start"
    >
      <ruby class="ruby-name">
        <span class="text-2xl font-medium">{{
          t('introCard.name.family')
        }}</span>
        <rt class="text-sm font-light">
          {{ t('introCard.name.phoneticFamily') }}
        </rt>
      </ruby>
      <ruby class="">
        <span class="text-2xl font-medium">{{
          t('introCard.name.given')
        }}</span>
        <rt class="text-sm font-light">
          {{ t('introCard.name.phoneticGiven') }}
        </rt>
      </ruby>
    </div>

    <div
      class="mt-2 mb-1 whitespace-pre-line text-center font-serif text-base leading-relaxed lg:mb-4 lg:text-left lg:text-lg"
    >
      {{ t('introCard.motto') }}
    </div>

    <div class="flex items-center justify-center gap-6 lg:hidden">
      <button
        v-for="panel in mobilePanels"
        :key="panel.key"
        type="button"
        class="inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-sm text-muted hover:text-highlighted aria-expanded:text-highlighted"
        :aria-expanded="openPanel === panel.key"
        :aria-controls="panelId + '-' + panel.key"
        @click="openPanel = openPanel === panel.key ? null : panel.key"
      >
        <UIcon :name="panel.icon" class="size-4 shrink-0" />
        {{ t(panel.label) }}
        <UIcon
          name="i-lucide-chevron-down"
          class="size-3.5 shrink-0"
          :class="{ 'rotate-180': openPanel === panel.key }"
        />
      </button>
    </div>

    <div
      :id="panelId + '-places'"
      class="w-full max-w-sm grid-cols-2 gap-x-4 border-t border-default pt-2 lg:contents"
      :class="openPanel === 'places' ? 'grid' : 'hidden'"
    >
      <div
        class="contents lg:mb-4 lg:flex lg:flex-col lg:items-start lg:gap-y-1.5"
      >
        <NuxtLink
          v-for="link in pageLinks"
          :key="link.to"
          :to="localePath(link.to)"
          class="group inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-highlighted max-lg:min-h-11 max-lg:justify-center"
        >
          <UIcon :name="link.icon" class="size-4 shrink-0" />
          {{ t(link.labelKey) }}
          <UIcon
            name="i-lucide-arrow-right"
            class="hidden size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 lg:block"
          />
        </NuxtLink>
      </div>

      <!-- where to go from here -->
      <div class="hidden text-sm text-secondary lg:block">
        {{ t('home.places.heading') }}
      </div>
      <div
        class="contents lg:mt-1 lg:mb-4 lg:flex lg:flex-col lg:items-start lg:gap-y-1.5"
      >
        <NuxtLink
          v-for="place in places"
          :key="place.to"
          :to="localePath(place.to)"
          class="group inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-highlighted max-lg:min-h-11 max-lg:justify-center"
        >
          <UIcon
            :name="place.icon"
            class="size-4 shrink-0"
            :class="place.tone"
          />
          {{ t(place.labelKey) }}
          <UIcon
            name="i-lucide-arrow-right"
            class="hidden size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 lg:block"
          />
        </NuxtLink>
      </div>
    </div>

    <div
      :id="panelId + '-contact'"
      class="w-full max-w-sm flex-col items-center border-t border-default pt-4 lg:contents"
      :class="openPanel === 'contact' ? 'flex' : 'hidden'"
    >
      <!-- 仕事メール -->
      <div class="text-sm text-secondary">
        {{ t('introCard.workEmailLabel') }}
      </div>
      <div class="flex items-center -mt-1">
        <div class="underline font-serif">
          <a href="mailto:parz1zhou@gmail.com" @click.stop>
            parz1zhou@gmail.com
          </a>
        </div>
        <UButton
          :icon="copied1 ? 'i-carbon-checkmark' : 'i-carbon-copy'"
          size="xs"
          color="neutral"
          variant="ghost"
          :aria-label="t('introCard.copyEmailAria')"
          @click="handleCopyEmailToClipboard1"
        />
      </div>

      <!-- アカデミックメール -->
      <div class="mt-1 text-sm text-secondary">
        {{ t('introCard.academicEmailLabel') }}
      </div>
      <div class="flex items-center -mt-1">
        <div class="underline font-serif">
          <a href="mailto:zhoulei@g.ecc.u-tokyo.ac.jp" @click.stop>
            zhoulei@g.ecc.u-tokyo.ac.jp
          </a>
        </div>
        <UButton
          :icon="copied2 ? 'i-carbon-checkmark' : 'i-carbon-copy'"
          size="xs"
          color="neutral"
          variant="ghost"
          :aria-label="t('introCard.copyEmailAria')"
          @click="handleCopyEmailToClipboard2"
        />
      </div>

      <div class="text-sm text-secondary mt-4">
        {{ t('introCard.linksTitle') }}
      </div>
      <div class="flex">
        <UPopover mode="hover" :popper="{ placement: 'bottom' }">
          <a href="https://github.com/parz1" target="_blank" @click.stop>
            <UButton
              icon="i-carbon-logo-github"
              color="neutral"
              variant="ghost"
              :aria-label="t('introCard.links.github.ariaLabel')"
            >
              <template #fallback>
                {{ t('introCard.links.github.fallback') }}
              </template>
            </UButton>
          </a>

          <template #content>
            <div class="p-2 text-sm">
              @parz1
              <div class="text-xs mt-1 font-light">
                {{ t('introCard.links.github.tooltip') }}
              </div>
            </div>
          </template>
        </UPopover>
        <UPopover mode="hover" :popper="{ placement: 'bottom' }">
          <a href="https://twitter.com/parz1zhou" target="_blank" @click.stop>
            <UButton
              icon="i-carbon-logo-x"
              color="neutral"
              variant="ghost"
              :aria-label="t('introCard.links.x.ariaLabel')"
            >
              <template #fallback>{{
                t('introCard.links.x.fallback')
              }}</template>
            </UButton>
          </a>

          <template #content>
            <div class="p-2 text-sm">
              @parz1zhou
              <div class="text-xs mt-1 font-light">
                {{ t('introCard.links.x.tooltip') }}
              </div>
            </div>
          </template>
        </UPopover>

        <!-- instgram -->
        <UPopover mode="hover" :popper="{ placement: 'bottom' }">
          <a
            href="https://www.instagram.com/_parz1/"
            target="_blank"
            @click.stop
          >
            <UButton
              icon="i-carbon-logo-instagram"
              color="neutral"
              variant="ghost"
              :aria-label="t('introCard.links.instagram.ariaLabel')"
            >
              <template #fallback>
                {{ t('introCard.links.instagram.fallback') }}
              </template>
            </UButton>
          </a>

          <template #content>
            <div class="p-2 text-sm">
              @_parz1
              <div class="text-xs mt-1 font-light">
                {{ t('introCard.links.instagram.tooltip') }}
              </div>
            </div>
          </template>
        </UPopover>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@media (min-width: 1024px) {
  .ruby-name {
    ruby-position: over;
    ruby-align: start;
  }
  .ruby-name rt {
    // 使其不能被选中
    user-select: none;
  }
}
</style>
