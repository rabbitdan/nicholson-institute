<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
// Astro imports images as { src, width, height }, so the templates use `.src`.
import logo from '../assets/images/nicholson-logo.svg'
import chevron from '../assets/images/chevron-down.svg'
import type { HEADER_NAVIGATION_QUERY_RESULT } from '../../sanity.types'

// One link in the navigation, from the generated query result.
type NavLink = NonNullable<HEADER_NAVIGATION_QUERY_RESULT>[number]

// The data is fetched in the Astro layout and passed in as a prop.
const props = defineProps<{
  navigation: HEADER_NAVIGATION_QUERY_RESULT
  language: string
  pathname: string
}>()

// Same page in another language: the language is the first segment and slugs are not translated.
function switchTo(id: string) {
  return props.pathname.replace(/^\/[^/]+/, `/${id}`)
}

const languages = [
  { id: 'en', title: 'English' },
  { id: 'de', title: 'Deutsch' },
  { id: 'ja', title: '日本語' }
]

function linkTo(link: NavLink) {
  return link.linkType === 'external' ? link.url ?? '' : `/${props.language}/${link.slug}`
}

const pickerOpen = ref(false)
const picker = ref<HTMLElement | null>(null)

function closePicker() {
  pickerOpen.value = false
}

// Close on Escape and return focus to the button, as the page rules require.
function onPickerKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !pickerOpen.value) return
  closePicker()
  picker.value?.querySelector('button')?.focus()
}

// Close when focus leaves the picker.
function onPickerFocusout(event: FocusEvent) {
  if (!picker.value?.contains(event.relatedTarget as Node | null)) closePicker()
}

// The condensed "On this page" box. It copies the links of the page's full bar, and shows once
// that bar has scrolled away under the header.
const jumpLinks = ref<{ href: string; title: string }[]>([])
const jumpOpen = ref(false)
const jump = ref<HTMLElement | null>(null)

function updateJumpLinks() {
  const bar = document.querySelector('.on-this-page')
  const passed = bar && bar.getBoundingClientRect().bottom < header.value!.getBoundingClientRect().bottom
  jumpLinks.value = passed
    ? [...bar.querySelectorAll('a')].map((a) => ({
        href: a.getAttribute('href')!,
        title: a.querySelector('.title')!.textContent!,
      }))
    : []
  if (!passed) jumpOpen.value = false
}

function onJumpKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !jumpOpen.value) return
  jumpOpen.value = false
  jump.value?.querySelector('button')?.focus()
}

function onJumpFocusout(event: FocusEvent) {
  if (!jump.value?.contains(event.relatedTarget as Node | null)) jumpOpen.value = false
}

// Shrink once the page is scrolled past 200px. The margin makes up the lost height, so
// the page does not jump (which could scroll back under 200px and flicker).
const header = ref<HTMLElement | null>(null)
const shrunk = ref(false)
let fullHeight = 0

const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => {
  const element = header.value!
  element.style.marginBottom = `${Math.max(0, fullHeight - element.getBoundingClientRect().height)}px`
})

function onScroll() {
  const next = window.scrollY > 200
  if (next && !shrunk.value && !parseFloat(header.value!.style.marginBottom)) {
    fullHeight = header.value!.getBoundingClientRect().height
  }
  shrunk.value = next
  updateJumpLinks()
}

// Drop any leftover margin, e.g. if the window was resized while shrunk.
function onTransitionEnd() {
  if (!shrunk.value) fullHeight = 0
  if (!shrunk.value) header.value!.style.marginBottom = ''
}

onMounted(() => {
  onScroll()
  resizeObserver?.observe(header.value!)
  window.addEventListener('scroll', onScroll, { passive: true })
})

onUnmounted(() => {
  resizeObserver?.disconnect()
  window.removeEventListener('scroll', onScroll)
})
</script>

<template>
  <header
    ref="header"
    class="site-header"
    :class="{ 'is-shrunk': shrunk }"
    @transitionend="onTransitionEnd"
  >
    <a
      :href="`/${language}`"
      class="logo"
    >
      <span class="logo-window">
        <img
          :src="logo.src"
          alt="The Nicholson Institute: Library, Museum, Art Gallery. Home"
          width="987"
          height="339"
        >
      </span>
    </a>

    <nav
      v-if="jumpLinks.length"
      ref="jump"
      class="jump surface surface--blue-sky"
      aria-label="On this page"
      @keydown="onJumpKeydown"
      @focusout="onJumpFocusout"
    >
      <button
        type="button"
        class="jump-button"
        :aria-expanded="jumpOpen"
        aria-controls="jump-list"
        @click="jumpOpen = !jumpOpen"
      >
        On this page <span aria-hidden="true">↓</span>
      </button>

      <ul
        v-show="jumpOpen"
        id="jump-list"
        class="jump-list surface surface--blue-sky"
      >
        <li
          v-for="link in jumpLinks"
          :key="link.href"
        >
          <a
            :href="link.href"
            @click="jumpOpen = false"
          >{{ link.title }}</a>
        </li>
      </ul>
    </nav>

    <div class="header-right">
      <nav aria-label="Main">
        <ul class="nav-list">
          <li
            v-for="link in navigation"
            :key="link.label"
          >
            <a
              :href="linkTo(link)"
              class="nav-link"
            >{{ link.label }}</a>
          </li>
        </ul>
      </nav>

      <div
        ref="picker"
        class="picker"
        @keydown="onPickerKeydown"
        @focusout="onPickerFocusout"
      >
        <button
          type="button"
          class="picker-button"
          aria-haspopup="true"
          :aria-expanded="pickerOpen"
          aria-controls="language-list"
          @click="pickerOpen = !pickerOpen"
        >
          <span aria-hidden="true">{{ language.toUpperCase() }}</span>
          <span class="visually-hidden">Language: {{ languages.find((item) => item.id === language)?.title }}. Change language</span>
          <img
            :src="chevron.src"
            alt=""
            width="25"
            height="14"
            class="chevron"
          >
        </button>

        <ul
          v-show="pickerOpen"
          id="language-list"
          class="picker-list"
        >
          <li
            v-for="item in languages"
            :key="item.id"
          >
            <a
              :href="switchTo(item.id)"
              :lang="item.id"
              :aria-current="item.id === language ? 'true' : undefined"
              class="nav-link"
            >
              {{ item.title }}
            </a>
          </li>
        </ul>
      </div>

      <!-- <SiteColorModeSwitch /> -->
    </div>
  </header>
</template>

<style scoped>
.site-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem 2rem;
  background: var(--page-bg);
  color: var(--page-text);
  padding: 0;
}

/* Not on phones: the wrapped navigation would cover too much of the screen. */
@media (min-width: 48em) {
  .site-header {
    position: sticky;
    top: 0;
    z-index: 20;
  }
}

.logo {
  display: block;
  --art-width: clamp(10rem, 30vw, 22rem);
  /* Equal to the gutter, so the space around the artwork matches the screen edge on the left. */
  padding: var(--site-gutter);
  margin-inline-start: calc(-1 * var(--site-gutter));
}

.logo:focus-visible,
.nav-link:focus-visible,
.picker-button:focus-visible,
.picker-list a:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 3px;
}

.dark .logo {
  background: var(--white);
}

/* After the dark rule, so hover wins in both modes. */
.logo:hover {
  background-color: var(--greenscape-hover);
}

/* White logo on green. */
.logo:hover img {
  filter: brightness(0) invert(1);
}

/* Clips the words off the right of the artwork when shrunk. */
.logo-window {
  display: block;
  width: var(--art-width);
  overflow: hidden;
}

.logo img {
  display: block;
  width: var(--art-width);
  max-width: none;
  height: auto;
}

/* Only the tower (the first 330 of the SVG's 987 x 339 units): 60px tall, to match the language switcher. */
.is-shrunk .logo {
  --shrunk-width: calc(3.75rem * 987 / 339);
  padding: var(--space-4);
  margin-inline-start: calc(-1 * var(--space-4));
}

.is-shrunk .logo-window {
  width: calc(var(--shrunk-width) * 330 / 987);
}

.is-shrunk .logo img {
  width: var(--shrunk-width);
}

.jump {
  position: relative;
  display: none;
  width: 15rem; /* shared by the box and its list */
}

/* Only where the header is sticky. */
@media (min-width: 48em) {
  .jump {
    display: flex;
  }
}

.jump-button {
  flex: 1;
  min-height: 3.75rem; /* the height of the tower */
  padding: 0 var(--space-4);
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.11em;
  text-align: left;
  text-transform: uppercase;
  cursor: pointer;
}

.jump-list {
  position: absolute;
  inset-block-start: 100%;
  inset-inline: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

.jump-list a {
  display: block;
  padding: 0.75rem var(--space-4);
  text-decoration: none;
}

.header-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4) var(--space-6);
  margin-inline-start: auto;
}

.nav-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3) var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.nav-link {
  display: inline-block;
  padding: var(--space-3);
  font-size: var(--text-lg);
  font-weight: 700;
  color: inherit;
  text-decoration: none;
  text-transform: uppercase;
}

.nav-link:hover {
  background-color: var(--greenscape-hover);
  color: var(--white);
}

.picker {
  position: relative;
  align-self: stretch;
  display: flex;
}

.picker-button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-6);
  min-height: 3rem;
  min-width: 10.5rem;
  padding: 0 var(--space-6);
  border: 0;
  background: var(--blue-sky);
  color: var(--black);
  font: inherit;
  font-size: var(--text-lg);
  font-weight: 700;
  cursor: pointer;
}

.picker-button:hover {
  text-decoration: none;
}

.chevron {
  width: 1.5rem;
  height: auto;
}

.picker-button[aria-expanded="true"] .chevron {
  transform: rotate(180deg);
}

.picker-list {
  position: absolute;
  inset-block-start: 100%;
  inset-inline-end: 0;
  z-index: 10;
  min-width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
  background: var(--blue-sky);
}

.picker-list a {
  display: block;
  padding: 0.75rem 1.25rem;
  color: #000;
  font-size: var(--text-lg);
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
}

.picker-list a:hover {
  background-color: var(--black);
  color: var(--white);
}

.picker-list a[aria-current] {
  background-color: var(--black);
  color: var(--blue-sky);
}


.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (prefers-reduced-motion: no-preference) {
  .nav-link,
  .picker-button {
    transition: background-color 0.15s;
  }

  /* Starts across the free width of the header, then condenses. */
  .jump {
    animation: condense 0.333s ease;
  }

  @keyframes condense {
    from {
      flex-grow: 1;
    }
  }

  .logo {
    transition: padding 0.333s ease, margin 0.333s ease;
  }

  .logo-window,
  .logo img {
    transition: width 0.333s ease;
  }
}
</style>
