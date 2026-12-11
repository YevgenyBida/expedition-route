<script setup>
import { computed, ref } from 'vue'
import { findRoute } from './data/algorithms/findRoute.js'
import {
  locations as defaultLocations,
  transitions as defaultTransitions,
  startId,
  finishId,
} from './data/expedition.js'
import { locationTypes } from './data/locationTypes.js'

const maxEnergy = 100
const energy = ref(5)
const comparisonEnergy = ref(7)
const result = ref(null)
const comparison = ref(null)

// Створюємо копії, щоб редагування не змінювало вихідний приклад
const locations = ref(defaultLocations.map((location) => ({ ...location })))
const transitions = ref(defaultTransitions.map((transition) => ({ ...transition })))

const locationsById = computed(() => {
  return new Map(locations.value.map((location) => [location.id, location]))
})

const iconsByType = new Map(locationTypes.map((type) => [type.id, type.icon]))

// Готуємо координати ліній і підписів витрат енергії
const mapTrails = computed(() => {
  return transitions.value.map((transition) => {
    const from = locationsById.value.get(transition.from)
    const to = locationsById.value.get(transition.to)

    return {
      from,
      to,
      cost: transition.cost,
      labelX: (from.x + to.x) / 2,
      labelY: (from.y + to.y) / 2,
    }
  })
})

// Перевіряємо напрямок переходу за послідовністю локацій
function isTrailOnRoute(fromId, toId) {
  const route = result.value?.route ?? []

  return route.some((id, index) => {
    return id === fromId && route[index + 1] === toId
  })
}

function getLocationName(id) {
  return locationsById.value.get(id).name
}

function clearResults() {
  result.value = null
  comparison.value = null
}

// Обчислюємо маршрут, підписуємо його та підсумовуємо витрати енергії
function calculate(initialEnergy) {
  const calculated = findRoute(locations.value, transitions.value, startId, finishId, initialEnergy)

  let spentEnergy = 0
  let remainingEnergy = initialEnergy

  for (const id of calculated.route.slice(0, -1)) {
    const transition = calculated.next.get(id)[remainingEnergy]
    spentEnergy += transition.cost
    remainingEnergy -= transition.cost
  }

  return {
    ...calculated,
    initialEnergy,
    spentEnergy,
    remainingEnergy,
    routeText: calculated.route.map(getLocationName).join(' → '),
  }
}

function calculateRoute() {
  result.value = calculate(energy.value)
  comparison.value = null
}

function compareRoutes() {
  comparison.value = calculate(comparisonEnergy.value)
}

function resetExample() {
  locations.value = defaultLocations.map((location) => ({ ...location }))
  transitions.value = defaultTransitions.map((transition) => ({ ...transition }))
  energy.value = 5
  comparisonEnergy.value = 7
  clearResults()
}

// Показуємо бали та наступну локацію в клітинці таблиці
function formatCell(id, remainingEnergy) {
  const score = result.value.scores.get(id)[remainingEnergy]

  if (score === -Infinity) {
    return '—'
  }

  const transition = result.value.next.get(id)[remainingEnergy]
  return transition ? `${score} (${transition.to})` : String(score)
}
</script>

<template>
  <main class="expedition">
    <h1>Маршрут ігрової експедиції</h1>

    <form class="route-form" @submit.prevent="calculateRoute">
      <label for="energy">Початковий запас енергії</label>
      <input
        id="energy"
        v-model.number="energy"
        type="number"
        min="0"
        :max="maxEnergy"
        step="1"
        required
      />
      <button type="submit">Знайти маршрут</button>
    </form>

    <div class="expedition-map">
      <svg class="map-trails" width="100%" height="100%" aria-hidden="true">
        <line
          v-for="trail in mapTrails"
          :key="`${trail.from.id}-${trail.to.id}`"
          :class="{ 'is-active': isTrailOnRoute(trail.from.id, trail.to.id) }"
          :x1="trail.from.x + '%'"
          :y1="trail.from.y + '%'"
          :x2="trail.to.x + '%'"
          :y2="trail.to.y + '%'"
        />

        <text
          v-for="trail in mapTrails"
          :key="`cost-${trail.from.id}-${trail.to.id}`"
          :x="trail.labelX + '%'"
          :y="trail.labelY + '%'"
          dy="-8"
          text-anchor="middle"
          class="trail-cost"
        >
          {{ trail.cost }}
        </text>
      </svg>

      <div
        v-for="location in locations"
        :key="location.id"
        class="map-location"
        :style="{ left: location.x + '%', top: location.y + '%' }"
      >
        <img
          v-if="iconsByType.has(location.typeId)"
          :src="iconsByType.get(location.typeId)"
          class="map-icon"
          width="32"
          height="32"
          alt=""
        />
        <span>{{ location.name }}</span>
        <small v-if="location.reward > 0">+{{ location.reward }} б.</small>
      </div>
    </div>

    <section v-if="result" class="panel" aria-live="polite">
      <h2>Результат за запасу {{ result.initialEnergy }} од.</h2>

      <template v-if="result.route.length">
        <p>Маршрут: {{ result.routeText }}</p>
        <p>
          Набрано балів: <strong>{{ result.totalScore }}</strong>
        </p>
        <p>Витрачено енергії: {{ result.spentEnergy }} од.</p>
        <p>Залишок енергії: {{ result.remainingEnergy }} од.</p>
      </template>
      <p v-else>За цього запасу енергії дістатися до фінішу неможливо.</p>
    </section>

    <details v-if="result" class="panel">
      <summary>Таблиця розрахунку</summary>
      <p>У клітинці вказано додаткові бали, а в дужках — наступну локацію.</p>

      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Локація</th>
              <th v-for="column in result.initialEnergy + 1" :key="column" scope="col">
                {{ column - 1 }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="location in locations" :key="location.id">
              <th scope="row">{{ location.id }} — {{ location.name }}</th>
              <td v-for="column in result.initialEnergy + 1" :key="column">
                {{ formatCell(location.id, column - 1) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </details>

    <details v-if="result" class="panel">
      <summary>Порівняння запасів енергії</summary>

      <form class="route-form" @submit.prevent="compareRoutes">
        <label for="comparison-energy">Другий запас енергії</label>
        <input
          id="comparison-energy"
          v-model.number="comparisonEnergy"
          type="number"
          min="0"
          :max="maxEnergy"
          step="1"
          required
        />
        <button type="submit">Порівняти</button>
      </form>

      <div v-if="comparison" class="table-scroll" aria-live="polite">
        <table>
          <thead>
            <tr>
              <th scope="col">Запас, од.</th>
              <th scope="col">Маршрут</th>
              <th scope="col">Бали</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in [result, comparison]" :key="index">
              <td>{{ item.initialEnergy }}</td>
              <td>{{ item.routeText || 'Фініш недосяжний' }}</td>
              <td>{{ item.route.length ? item.totalScore : '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </details>

    <details class="panel">
      <summary>Редагувати карту</summary>

      <form class="map-editor" @submit.prevent="calculateRoute">
        <fieldset>
          <legend>Бали за прибуття</legend>
          <template v-for="location in locations" :key="location.id">
            <label v-if="location.id !== startId" class="editor-row">
              <span>{{ location.name }}</span>
              <input
                v-model.number="location.reward"
                type="number"
                min="0"
                step="1"
                required
                @input="clearResults"
              />
            </label>
          </template>
        </fieldset>

        <fieldset>
          <legend>Витрати енергії на переходи</legend>
          <label
            v-for="transition in transitions"
            :key="`${transition.from}-${transition.to}`"
            class="editor-row"
          >
            <span>
              {{ getLocationName(transition.from) }} →
              {{ getLocationName(transition.to) }}
            </span>
            <input
              v-model.number="transition.cost"
              type="number"
              min="1"
              step="1"
              required
              @input="clearResults"
            />
          </label>
        </fieldset>

        <button type="button" class="secondary" @click="resetExample">Скинути до прикладу</button>
      </form>
    </details>
  </main>
</template>

<style scoped src="./assets/expedition.css"></style>
