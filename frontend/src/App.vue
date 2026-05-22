<template>
  <v-app class="app-container">
    <router-view />
  </v-app>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useAuthStore } from './store/auth';

const authStore = useAuthStore();

onMounted(() => {
  // Sync the JWT authentication status immediately when the app boots/reloads
  authStore.initAuth();
});
</script>

<style>
.app-container {
  background: transparent !important;
  min-height: 100vh;
}
</style>
