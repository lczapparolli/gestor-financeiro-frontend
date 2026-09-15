<script setup lang="ts">
import { computed } from 'vue';
import { useDashboardStore } from '@/stores/dashboardStore';
import type { ContaComSaldo } from '@/types/conta';
import { formatarMoeda } from '@/util/formatUtil';

const dashboardStore = useDashboardStore();

const contasPeriodo = computed<ContaComSaldo[]>(() => {
  return dashboardStore.contas || [];
});

const configColunas = {
  descricao: {
    cols: 6, sm: 4, lg: 8
  },
  saldoInicial: {
    sm: 4, lg: 2, class: "d-none d-sm-inline text-right"
  },
  saldoFinal: {
    cols: 6, sm: 4, lg: 2, class: "text-right"
  }
}

const totalSaldoInicial = computed(() => {
  return contasPeriodo.value.reduce((soma, conta) => soma + conta.saldoInicial, 0);
});

const totalSaldoFinal = computed(() => {
  return contasPeriodo.value.reduce((soma, conta) => soma + conta.saldoFinal, 0);
});

const obterDiferenca = (conta: ContaComSaldo): number => {
  return conta.saldoFinal - conta.saldoInicial;
};

const obterClasseLinha = (conta: ContaComSaldo): string => {
  const dif = obterDiferenca(conta);
  if (dif > 0) {
    return 'bg-green-lighten-5';
  } else if (dif < 0) {
    return 'bg-red-lighten-5';
  }
  return '';
};

</script>

<template>
  <v-card>
    <v-card-item class="bg-indigo-darken-2 text-white py-4">
      <v-card-title class="text-h6 font-weight-bold d-flex align-center">
        <v-icon start icon="mdi-bank-transfer" class="mr-2"></v-icon>
        Saldos
      </v-card-title>
    </v-card-item>

    <v-divider></v-divider>

    <v-card-text class="pa-0">
      <v-container class="pa-0">
        <v-row class="pl-4 pr-4 pt-4">
          <v-col v-bind="configColunas.descricao" class="text-subtitle-1 font-weight-bold">Conta</v-col>
          <v-col v-bind="configColunas.saldoInicial" class="text-subtitle-1 font-weight-bold">Saldo Inicial</v-col>
          <v-col v-bind="configColunas.saldoFinal" class="text-subtitle-1 font-weight-bold">Saldo Final</v-col>
        </v-row>
        <v-row class="pl-4 pr-4">
          <v-col v-bind="configColunas.descricao" class="text-subtitle-1 font-weight-bold">Total</v-col>
          <v-col v-bind="configColunas.saldoInicial" class="text-subtitle-1 font-weight-bold">
            {{ formatarMoeda(totalSaldoInicial) }}
          </v-col>
          <v-col v-bind="configColunas.saldoFinal" class="text-subtitle-1 font-weight-bold">
            {{ formatarMoeda(totalSaldoFinal) }}
          </v-col>
        </v-row>
        <v-row density="comfortable">
          <v-col>
            <v-divider />
          </v-col>
        </v-row>
        <template v-for="conta in contasPeriodo" :key="conta.id">
          <v-row density="comfortable" :class="obterClasseLinha(conta)" class="border-b pt-3 pb-3 pl-4 pr-4" no-gutters>
            <v-col v-bind="configColunas.descricao"> {{ conta.descricao }} </v-col>
            <v-col v-bind="configColunas.saldoInicial"> {{ formatarMoeda(conta.saldoInicial) }} </v-col>
            <v-col v-bind="configColunas.saldoFinal"> {{ formatarMoeda(conta.saldoFinal) }} </v-col>
          </v-row>
        </template>
      </v-container>
    </v-card-text>
  </v-card>
</template>
