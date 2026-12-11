import { defineStore } from 'pinia'
import { computed, ref, shallowRef, watch } from 'vue'
import type { Tool } from '../types/tool'
import type { Filter } from '../types/filter'
import type { Tree } from '../types/tree'
import axios from 'axios'
import { load } from 'js-yaml'
import { generateTreeObject } from '../global/global'
import { AggregationModes, ViewMode } from '../types/view'
import { useRouter } from 'vue-router'

export const useMainStore = defineStore('main', () => {
  const router = useRouter()

  // State
  // The catalog data is only ever replaced, never changed in place, so it doesn't need deep reactivity.
  const rawData = shallowRef<Tool[]>([])
  // Deeply reactive: the sidebar reorders the filters (drag & drop) and toggles their `enabled` flag.
  const filters = ref<Filter[]>([])
  const activeViewMode = ref<ViewMode>(ViewMode.Circle)
  const activeAggregationMode = ref<AggregationModes>(AggregationModes.Normalize)
  const activeSelection = ref<string>("HowTo")

  // Derived from the data instead of being set by a watcher, so deep links to a tool
  // (e.g. #/Circle/Normalize/Syft) resolve once the data has finished loading.
  const selectedObject = computed<Tool | null>(() =>
    rawData.value.find(x => x.Name === activeSelection.value) ?? null
  )

  // The plot tree is rebuilt whenever the data, the aggregation mode or the enabled filters
  // (including their order) change. A computed value is not made deeply reactive, so the plots
  // receive a plain object they can hand to D3 without cloning it. `undefined` until the data
  // has loaded, so nothing is plotted (e.g. the aggregation mode is restored from the URL first).
  const filteredTreeData = computed<Tree | undefined>(() => {
    if (rawData.value.length === 0) return undefined
    return generateTreeObject(filters.value, rawData.value, activeAggregationMode.value)
  })

  // Actions
  function syncFromRoute() {
    const params = router.currentRoute.value.params

    if (typeof params.view === 'string' && params.view in ViewMode) {
      activeViewMode.value = ViewMode[params.view as keyof typeof ViewMode]
    }

    if (typeof params.aggregation === 'string' && params.aggregation in AggregationModes) {
      activeAggregationMode.value = AggregationModes[params.aggregation as keyof typeof AggregationModes]
    }

    if (typeof params.selection === 'string' && params.selection) {
      activeSelection.value = params.selection
    }
  }

  async function loadInitialData() {
    await router.isReady()
    syncFromRoute()

    try {
      const [filtersResponse, dataResponse] = await Promise.all([
        axios.get('filters.yaml'),
        axios.get('data.yaml')
      ])

      filters.value = load(filtersResponse.data) as Filter[]
      rawData.value = load(dataResponse.data) as Tool[]
    } catch (error) {
      console.error('Error loading data:', error)
    }
  }

  // Keep the URL in sync with the UI state so views can be shared as links.
  watch([activeViewMode, activeAggregationMode, activeSelection], ([view, aggregation, selection]) => {
    router.replace({
      params: { ...router.currentRoute.value.params, view, aggregation, selection }
    })
  })

  return {
    // State
    rawData,
    filters,
    filteredTreeData,
    activeViewMode,
    activeAggregationMode,
    activeSelection,
    selectedObject,
    // Actions
    loadInitialData
  }
})
