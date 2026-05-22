<template>
  <v-container class="fill-height d-flex align-center justify-center" fluid>
    <v-card class="glass-card pa-8" width="100%" max-width="460">
      <div class="text-center mb-6">
        <v-avatar color="primary" size="64" class="mb-4">
          <v-icon size="36" color="white">mdi-account-tie</v-icon>
        </v-avatar>
        <h1 class="text-h4 font-weight-bold text-white mb-1">Career Portal</h1>
        <p class="text-subtitle-2 text-grey-darken-1">Sign in to complete your candidate profile</p>
      </div>

      <!-- Error Alerts -->
      <v-alert
        v-if="authStore.error"
        type="error"
        variant="tonal"
        closable
        density="compact"
        class="mb-4 rounded-lg"
      >
        {{ authStore.error }}
      </v-alert>

      <v-form @submit.prevent="handleLogin" ref="form">
        <v-text-field
          v-model="email"
          label="Email Address"
          type="email"
          prepend-inner-icon="mdi-email-outline"
          variant="outlined"
          color="primary"
          class="glass-input mb-3"
          :rules="[rules.required, rules.email]"
          required
        ></v-text-field>

        <v-text-field
          v-model="password"
          label="Password"
          type="password"
          prepend-inner-icon="mdi-lock-outline"
          variant="outlined"
          color="primary"
          class="glass-input mb-6"
          :rules="[rules.required, rules.minLength]"
          required
        ></v-text-field>

        <v-btn
          type="submit"
          color="primary"
          size="large"
          block
          class="rounded-lg font-weight-bold"
          height="54"
          :loading="authStore.loading"
        >
          Sign In
        </v-btn>
      </v-form>

    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('candidate@example.com');
const password = ref('password123');
const form = ref<any>(null);

const rules = {
  required: (value: any) => !!value || 'Field is required.',
  email: (value: any) => {
    const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return pattern.test(value) || 'Invalid email format.';
  },
  minLength: (value: any) => (value && value.length >= 6) || 'Password must be at least 6 characters.',
};

async function handleLogin() {
  const { valid } = await form.value.validate();
  if (!valid) return;

  const success = await authStore.login(email.value, password.value);
  if (success) {
    router.push({ name: 'dashboard' });
  }
}
</script>

<style scoped>
/* Scoped styles simplified */
</style>
