<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { usePrevisaoStore } from '@/stores/previsaoStore';
import { useContaPagarStore } from '@/stores/contaPagarStore';
import type { ContaPagar } from '@/types/contaPagar';
import ItemPrevisao from '@/components/previsao/ItemPrevisao.vue';

const previsaoStore = usePrevisaoStore();
const contaPagarStore = useContaPagarStore();


/* Controle de período */
const periodo = ref(new Date());
const nomeMesAtual = computed(() => periodo.value.toLocaleString('pt-BR', { month: 'long' }));
const anoAtual = computed(() => periodo.value.getFullYear());

const alterarMes = (delta: number) => {
  const novoPeriodo = new Date(periodo.value);
  novoPeriodo.setMonth(novoPeriodo.getMonth() + delta);
  periodo.value = novoPeriodo;
  carregarDados();
}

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
}

onMounted(() => {
  carregarDados();
});

</script>

<template>
  <v-card>
    <v-row align="center" justify="center" class="mb-6">
      <v-col cols="auto">
        <v-btn icon="mdi-chevron-left" variant="text" @click="alterarMes(-1)"></v-btn>
      </v-col>

      <v-col cols="auto" class="text-center">
        <div class="text-overline">Mês</div>
        <div class="text-h5 font-weight-bold text-capitalize">{{ nomeMesAtual }}/{{ anoAtual }}</div>
      </v-col>

      <v-col cols="auto">
        <v-btn icon="mdi-chevron-right" variant="text" @click="alterarMes(1)"></v-btn>
      </v-col>
    </v-row>
    <v-table>
      <thead>
        <tr>
          <th></th>
          <th colspan="2">Categoria</th>
          <th>Valor</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
        <template v-for="previsao in previsaoStore.previsoes" :key="previsao.categoria.id">
          <item-previsao :previsao="previsao" :contas-pagar="listaContasPagar[previsao.categoria.id!]" />
        </template>
      </tbody>
    </v-table>
  </v-card>
</template>

<style scoped></style>
