<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { usePrevisaoStore } from '@/stores/previsaoStore';
import { useContaPagarStore } from '@/stores/contaPagarStore';
import { formatarMoeda } from '@/util/formatUtil';
import type { ContaPagar } from '@/types/contaPagar';
import type { Previsao } from '@/types/previsao';
import { DescricaoTipoCategoria, TipoCategoria } from '@/types/categoria';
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

const listaPrevisoes = computed(() => {
  return previsaoStore.previsoes.reduce((acc, item) => {
    const contas = listaContasPagar.value[item.categoria.id!] ?? [];
    const soma = contas.reduce((totalContas, conta) => totalContas += conta.valor, 0);

    acc[item.categoria.tipo].total += item.valor + soma;
    acc[item.categoria.tipo].previsoes.push(item);

    return acc;
  }, {
    [TipoCategoria.RECEITAS]: { previsoes: [], total: 0 },
    [TipoCategoria.ESSENCIAIS]: { previsoes: [], total: 0 },
    [TipoCategoria.DIVERSAO]: { previsoes: [], total: 0 },
    [TipoCategoria.IMPREVISTOS]: { previsoes: [], total: 0 },
    [TipoCategoria.OUTROS]: { previsoes: [], total: 0 }
  } as Record<TipoCategoria, { previsoes: Previsao[]; total: number }>)
});

const totalPrevisoes = computed(() => {
  return Object.values(listaPrevisoes.value).reduce((total, item) => total + item.total, 0);
});

const corTotal = (valor: number) => {
  if (valor > 0) return 'text-success';
  if (valor < 0) return 'text-error';
  return 'text-grey-darken-1';
};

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

    <v-row class="text-headline-medium mt-4 ml-3 mr-3">
      <v-col class="font-weight-bold text-truncate">Total</v-col>
      <v-col class="text-right font-weight-bold text-no-wrap" :class="corTotal(totalPrevisoes)">
        {{ formatarMoeda(totalPrevisoes) }}
      </v-col>
    </v-row>

    <v-expansion-panels>
      <template v-for="(item, tipo) in listaPrevisoes" :key="tipo">
        <v-row class="mt-4 ml-3 mr-3">
          <v-col class="text-subtitle-1 font-weight-bold text-truncate">{{ DescricaoTipoCategoria[tipo] }}</v-col>
          <v-col class="text-right text-subtitle-1 font-weight-bold" :class="corTotal(item.total)">{{
            formatarMoeda(item.total) }}</v-col>
        </v-row>
        <item-previsao v-for="previsao in item.previsoes" :key="previsao.categoria.id" :previsao="previsao"
          :contas-pagar="listaContasPagar[previsao.categoria.id!]" />
      </template>
    </v-expansion-panels>
  </v-container>
</template>
