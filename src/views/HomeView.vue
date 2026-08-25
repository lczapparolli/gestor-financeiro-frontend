<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useDashboardStore } from '@/stores/dashboardStore';
import ListaContas from '@/components/ListaContas.vue';
import ListaPrevisoes from '@/components/home/ListaPrevisoes.vue';
import ListaContasPagar from '@/components/ListaContasPagar.vue';
import SeletorMes from '@/components/SeletorMes.vue';

const dashboardStore = useDashboardStore();

const periodo = ref(new Date());
const loading = ref(false);

const periodoFiltro = computed(() => `${periodo.value.getFullYear()}-${periodo.value.getMonth() + 1}`);

const carregarDadosComLoading = async () => {
  loading.value = true;
  try {
    await dashboardStore.carregarDados(periodo.value);
  } catch (error) {
    console.error('Erro ao carregar dados:', error);
  } finally {
    loading.value = false;
  }
};

onMounted(async () => {
  await carregarDadosComLoading();
});
</script>

<template>
  <v-container fluid class="py-6">
    <!-- Seletor de Período Global -->
    <v-row justify="center" class="mb-6">
      <v-col cols="12" md="6" lg="4" class="d-flex justify-center">
        <SeletorMes v-model="periodo" subtitulo="Período de Análise" @change="carregarDadosComLoading" />
      </v-col>
    </v-row>
    <v-row class="mb-6">
      <v-col cols="12">
        <ListaPrevisoes :periodo="periodo" :loading="loading" />
      </v-col>
    </v-row>

    <v-expansion-panels>
      <v-expansion-panel title="Contas">
        <v-expansion-panel-text>
          <v-row class="mb-6">
            <v-col cols="12">
              <ListaContas :periodoFiltro="periodoFiltro" :loading="loading" />
            </v-col>
          </v-row>
        </v-expansion-panel-text>
      </v-expansion-panel>

      <v-expansion-panel title="Previsões">
        <v-expansion-panel-text>
        </v-expansion-panel-text>
      </v-expansion-panel>

      <v-expansion-panel title="Contas a pagar">
        <v-expansion-panel-text>
          <v-row>
            <v-col cols="12">
              <ListaContasPagar :periodoFiltro="periodoFiltro" :loading="loading" />
            </v-col>
          </v-row>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>

  </v-container>
</template>

<style scoped>
.gap-4 {
  gap: 16px;
}
</style>
