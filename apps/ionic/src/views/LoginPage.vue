<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Login</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <ion-list inset>
        <ion-item>
          <ion-label position="stacked">Email</ion-label>
          <ion-input
            v-model="form.email"
            type="email"
            autocomplete="email"
            placeholder="nama@contoh.com"
          />
        </ion-item>

        <ion-item>
          <ion-label position="stacked">Password</ion-label>
          <ion-input
            v-model="form.password"
            type="password"
            autocomplete="current-password"
            placeholder="••••••••"
          />
        </ion-item>
      </ion-list>

      <ion-text v-if="error" color="danger" class="ion-padding-start">
        <p>{{ error }}</p>
      </ion-text>

      <div class="ion-padding">
        <ion-button expand="block" :disabled="loading" @click="onSubmit">
          {{ loading ? 'Memproses…' : 'Masuk' }}
        </ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  IonButton, IonContent, IonHeader, IonInput, IonItem,
  IonLabel, IonList, IonPage, IonText, IonTitle, IonToolbar,
} from '@ionic/vue';
import { authService } from '@/services/auth/auth.service';

const router = useRouter();
const route = useRoute();

const form = reactive({ email: '', password: '' });
const error = ref('');
const loading = ref(false);

async function onSubmit() {
  error.value = '';
  loading.value = true;
  try {
    await authService.login(form);
    const redirect =
      typeof route.query.redirect === 'string'
        ? route.query.redirect
        : '/tabs/tab1';
    router.replace(redirect);
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Login gagal';
  } finally {
    loading.value = false;
  }
}
</script>
