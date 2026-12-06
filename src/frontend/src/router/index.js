import { createRouter, createWebHistory } from 'vue-router';
import UebersichtView from '../views/UebersichtView.vue';
import PersonenView from '../views/PersonenView.vue';
import VerpflegungView from '../views/VerpflegungView.vue';
import TransportView from '../views/TransportView.vue';

const routes = [
  {
    path: '/',
    name: 'uebersicht',
    component: UebersichtView,
  },
  {
    path: '/betreuung',
    name: 'betreuung',
    component: PersonenView,
  },
  {
    path: '/verpflegung',
    name: 'verpflegung',
    component: VerpflegungView,
  },
  {
    path: '/transport',
    name: 'transport',
    component: TransportView,
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;