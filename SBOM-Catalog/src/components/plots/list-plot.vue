<script lang="ts" setup>
import {computed, ref, watch} from "vue";
import {FilterMatchMode} from "@primevue/core/api";
import type {Tool} from "../../types/tool";
import { logoUrl, onLogoError } from "../../global/logos";
import { useMainStore } from "../../stores/mainStore";

const store = useMainStore();

const selected = ref<Tool | null>(null)
const metaKey = ref(true)

watch(selected, (newSelection) => {
  // Ctrl/Cmd-clicking the selected row deselects it (null); keep the current selection then.
  if (newSelection) {
    store.activeSelection = newSelection.Name
  }
})

// Columns follow the enabled filters (and their drag & drop order) in the sidebar.
const activeFilters = computed(() => store.filters.filter(filter => filter.enabled))

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
});
</script>

<template>
  <div class="w-12 scrollable-div">
    <PDataTable v-model:selection="selected" v-model:filters="filters" :value="store.rawData" selection-mode="single" data-key="Name" :meta-key-selection="metaKey">
      <template #header>
        <div class="flex justify-content-between align-items-center">
          <h2>List of all SBOM related Tools:</h2>
          <PIconField>
            <PInputIcon class="pi pi-search"/>
            <PInputText v-model="filters['global'].value" placeholder="Search"/>
          </PIconField>
        </div>
      </template>

      <PColumn v-for="col of activeFilters" :key="col.name" :field="col.name" :header="col.name">
        <template #body="slotProps">
          <div class="flex">
            <div v-if="typeof slotProps.data[col.name] === 'string'">
              <div class="flex align-items-center">
                <img
                  :src="logoUrl(slotProps.data[col.name])"
                  class="responsive-image p-1"
                  alt=""
                  @error="(e) => onLogoError(e, slotProps.data[col.name])"
                >
                <div class="m-2">{{ slotProps.data[col.name] }}</div>
              </div>
            </div>
            <div v-else-if="Array.isArray(slotProps.data[col.name])">
              <div class="flex flex-wrap">
                <div v-for="item in slotProps.data[col.name]" :key="item">
                  <PChip :label="item" class="m-1"/>
                </div>
              </div>
            </div>
          </div>
        </template>
      </PColumn>
    </PDataTable>
  </div>

</template>

<style scoped>

</style>