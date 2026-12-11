import { createRouter, createWebHashHistory, type RouteRecordRaw } from "vue-router";

// The app has a single screen (App.vue is the root component); the route only
// carries the view state in the URL, so the matched route renders nothing.
const routes: Array<RouteRecordRaw> = [
    {
        path: '/',
        redirect: '/Circle/Normalize/HowTo'
    },
    {
        path: '/:view/:aggregation/:selection',
        name: 'SBOM Catalog',
        component: { render: () => null }
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes
})

export default router
