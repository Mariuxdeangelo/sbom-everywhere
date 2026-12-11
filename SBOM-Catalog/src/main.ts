import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

import '@fontsource-variable/inter'
import 'primeicons/primeicons.css'
import 'primeflex/primeflex.css'
import './global/global.css'

import PrimeVue from 'primevue/config'
import { definePreset } from '@primeuix/themes'
import Lara from '@primeuix/themes/lara'
import Button from 'primevue/button'
import ButtonGroup from 'primevue/buttongroup'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Chip from 'primevue/chip'
import ToggleSwitch from 'primevue/toggleswitch'
import Divider from 'primevue/divider'
import InputText from 'primevue/inputtext'
import InputIcon from 'primevue/inputicon'
import IconField from 'primevue/iconfield'
import Tooltip from 'primevue/tooltip'
import router from './router'

// Lara with a teal primary color, matching the former "lara-light-teal" theme.
const CatalogTheme = definePreset(Lara, {
  semantic: {
    primary: {
      50: '{teal.50}', 100: '{teal.100}', 200: '{teal.200}', 300: '{teal.300}', 400: '{teal.400}',
      500: '{teal.500}', 600: '{teal.600}', 700: '{teal.700}', 800: '{teal.800}', 900: '{teal.900}',
      950: '{teal.950}'
    }
  }
})

const app = createApp(App)
app.use(createPinia())

app.use(PrimeVue, {
  theme: {
    preset: CatalogTheme,
    // The layout is light-only; never switch components to dark mode based on the OS setting.
    options: { darkModeSelector: '.app-dark' }
  }
})
app.use(router)

app.component('PButton', Button)
app.component('PButtonGroup', ButtonGroup)
app.component('PDataTable', DataTable)
app.component('PColumn', Column)
app.component('PChip', Chip)
app.component('PToggleSwitch', ToggleSwitch)
app.component('PDivider', Divider)
app.component('PInputText', InputText)
app.component('PIconField', IconField)
app.component('PInputIcon', InputIcon)

app.directive('tooltip', Tooltip)

app.mount('#app')
