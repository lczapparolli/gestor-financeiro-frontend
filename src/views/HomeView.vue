<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useDashboardStore } from '@/stores/dashboardStore';
import ListaContas from '@/components/ListaContas.vue';
import ListaPrevisoes from '@/components/ListaPrevisoes.vue';
import ListaContasPagar from '@/components/ListaContasPagar.vue';

const dashboardStore = useDashboardStore();

const periodo = ref(new Date());
const loading = ref(false);

const nomeMesAtual = computed(() => periodo.value.toLocaleString('pt-BR', { month: 'long' }));
const anoAtual = computed(() => periodo.value.getFullYear());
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

const alterarMes = async (delta: number) => {
  const novaData = new Date(periodo.value);
  novaData.setMonth(novaData.getMonth() + delta);
  periodo.value = novaData;
  await carregarDadosComLoading();
};

onMounted(async () => {
  await carregarDadosComLoading();
});
</script>

<template>
  <v-container fluid class="py-6">
    <!-- Seletor de Período Global -->
    <v-card class="mb-6 rounded-xl shadow-lg border" elevation="2">
      <v-card-text class="py-4">
        <v-row align="center" justify="center">
          <v-col cols="auto">
            <v-btn icon="mdi-chevron-left" variant="tonal" color="primary" @click="alterarMes(-1)"></v-btn>
          </v-col>

          <v-col cols="auto" class="text-center" style="min-width: 250px;">
            <div class="text-overline text-grey-darken-1">Período de Análise</div>
            <div class="text-h5 font-weight-bold text-capitalize text-primary">
              {{ nomeMesAtual }} / {{ anoAtual }}
            </div>
          </v-col>

          <v-col cols="auto">
            <v-btn icon="mdi-chevron-right" variant="tonal" color="primary" @click="alterarMes(1)"></v-btn>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Exibição das Tabelas -->
    <v-row class="mb-6">
      <v-col cols="12" lg="5">
        <ListaContas :periodoFiltro="periodoFiltro" :loading="loading" />
      </v-col>

      <v-col cols="12" lg="7">
        <ListaPrevisoes :periodoFiltro="periodoFiltro" :loading="loading" />
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12">
        <ListaContasPagar :periodoFiltro="periodoFiltro" :loading="loading" />
      </v-col>
    </v-row>
  </v-container>
</template>
