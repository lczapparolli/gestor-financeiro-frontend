<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { usePrevisaoStore } from '@/stores/previsaoStore';
import { useContaPagarStore } from '@/stores/contaPagarStore';
import type { ContaPagar } from '@/types/contaPagar';
import ItemPrevisao from '@/components/previsao/ItemPrevisao.vue';
import SeletorMes from '@/components/SeletorMes.vue';

const previsaoStore = usePrevisaoStore();
const contaPagarStore = useContaPagarStore();

/* Controle de período */
const periodo = ref(new Date());

/* Controle edição contas a pagar */
const listaContasPagar = computed(() => {
  return contaPagarStore.contasPagar.reduce((acc, item) => {
    const idCategoria = item.categoria.id!;
    if (!acc[idCategoria]) {
      acc[idCategoria] = [];
    }

    acc[idCategoria].push(item);

    return acc;
  }, {} as Record<number, ContaPagar[]>);
});

const carregarDados = () => {
  previsaoStore.carregarPrevisoes(periodo.value);
  contaPagarStore.carregarContasPagar(periodo.value);
};

const clonarPeriodoAnterior = async () => {
  const anterior = new Date(periodo.value);
  anterior.setMonth(anterior.getMonth() - 1);
  await previsaoStore.clonarPeriodo(anterior, periodo.value);
  await contaPagarStore.clonarPeriodo(anterior, periodo.value);
};

onMounted(() => {
  carregarDados();
});
</script>

<template>
  <v-container fluid>
    <v-row align="center" justify="space-between" class="mb-4">
      <v-col cols="12" md="4" class="d-none d-md-flex"></v-col>
      <v-col cols="12" md="4" class="d-flex justify-center">
        <seletor-mes v-model="periodo" subtitulo="Previsão e Contas a Pagar" @change="carregarDados" />
      </v-col>
      <v-col cols="12" md="4" class="d-flex justify-center justify-md-end">
        <v-btn prepend-icon="mdi-content-copy" variant="tonal" @click="clonarPeriodoAnterior">
          Copiar período anterior
        </v-btn>
      </v-col>
    </v-row>

    <v-expansion-panels>
      <template v-for="previsao in previsaoStore.previsoes" :key="previsao.categoria.id">
        <item-previsao :previsao="previsao" :contas-pagar="listaContasPagar[previsao.categoria.id!]" />
      </template>
    </v-expansion-panels>
  </v-container>
</template>
