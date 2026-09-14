<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useDashboardStore } from '@/stores/dashboardStore';
import type { ContaPagarComSaldo } from '@/types/contaPagar';
import { formatarData, formatarMoeda } from '@/util/formatUtil';
import { TipoCategoria } from '@/types/categoria';

interface GrupoContasPagar {
  contasPagar: ContaPagarComSaldo[];
  descricao: string;
  corFundo: string;
  somaValor: number;
  somaSaldo: number;
};

interface GruposContaPagar {
  vencidas: GrupoContasPagar,
  aVencer: GrupoContasPagar,
  pagas: GrupoContasPagar
};

const props = defineProps<{
  periodo: Date;
}>();

const dashboardStore = useDashboardStore();
const distantFuture = new Date(8640000000000000);

const configColunas = {
  descricao: {
    cols: 6, sm: 3, lg: 4
  },
  vencimento: {
    sm: 3, lg: 2, class: "d-none d-sm-inline"
  },
  valor: {
    cols: 6, sm: 2, lg: 2, class: "text-right"
  },
  saldo: {
    sm: 2, lg: 2, class: "d-none d-sm-inline text-right"
  },
  restante: {
    sm: 2, lg: 2, class: "d-none d-sm-inline text-right"
  }
}

onMounted(() => {
  dashboardStore.carregarContasPagar(props.periodo);
})

const hoje = computed<Date>(() => new Date());

const contasPagarAgrupadas = computed<GruposContaPagar>(() => {
  return Array.from(dashboardStore.contasPagar || [])
    .filter(contaPagar => contaPagar.categoria.tipo !== TipoCategoria.RECEITAS && !!contaPagar.vencimento)
    .sort((cp1, cp2) => (cp1.vencimento ?? distantFuture).getTime() - (cp2.vencimento ?? distantFuture).getTime())
    .reduce<GruposContaPagar>((acc, contaPagar) => {
      if (contaPagar.saldo === 0 && contaPagar.vencimento! < hoje.value) {
        acc.vencidas.contasPagar.push(contaPagar);
        acc.vencidas.somaValor += contaPagar.valor;
        acc.vencidas.somaSaldo += contaPagar.saldo;
      } else if (contaPagar.saldo === 0 && contaPagar.vencimento! >= hoje.value) {
        acc.aVencer.contasPagar.push(contaPagar);
        acc.aVencer.somaValor += contaPagar.valor;
        acc.aVencer.somaSaldo += contaPagar.saldo;
      } else {
        acc.pagas.contasPagar.push(contaPagar);
        acc.pagas.somaValor += contaPagar.valor;
        acc.pagas.somaSaldo += contaPagar.saldo;
      }
      return acc;
    }, {
      vencidas: { descricao: 'Vencidas', corFundo: 'bg-red-lighten-5', contasPagar: [], somaValor: 0, somaSaldo: 0 },
      aVencer: { descricao: 'A Vencer', corFundo: 'bg-yellow-lighten-5', contasPagar: [], somaValor: 0, somaSaldo: 0 },
      pagas: { descricao: 'Pagas', corFundo: 'bg-green-lighten-5', contasPagar: [], somaValor: 0, somaSaldo: 0 }
    });
});

const totalValor = computed(() => {
  return contasPagarAgrupadas.value.vencidas.somaValor +
    contasPagarAgrupadas.value.aVencer.somaValor +
    contasPagarAgrupadas.value.pagas.somaValor;
});

const totalSaldo = computed(() => {
  return contasPagarAgrupadas.value.vencidas.somaSaldo +
    contasPagarAgrupadas.value.aVencer.somaSaldo +
    contasPagarAgrupadas.value.pagas.somaSaldo;
});

</script>

<template>
  <v-card>
    <v-card-item class="bg-amber-darken-3 text-white">
      <v-card-title class="font-weight-bold">
        <v-icon start icon="mdi-file-document-edit-outline" class="mr-2"></v-icon>
        Contas a Pagar
      </v-card-title>
    </v-card-item>

    <v-divider></v-divider>

    <v-card-text class="pa-0">

      <v-container class="pl-0 pr-0">
        <v-row class="align-center mt-4 ml-6 mr-12">
          <v-col v-bind="configColunas.descricao" class="text-subtitle-1 font-weight-bold">Conta / Categoria</v-col>
          <v-col v-bind="configColunas.vencimento" class="text-subtitle-1 font-weight-bold">Vencimento</v-col>
          <v-col v-bind="configColunas.valor" class="text-subtitle-1 font-weight-bold">Valor</v-col>
          <v-col v-bind="configColunas.saldo" class="text-subtitle-1 font-weight-bold">Pago</v-col>
          <v-col v-bind="configColunas.restante" class="text-subtitle-1 font-weight-bold">Restante</v-col>
        </v-row>
        <v-row class="align-center mt-4 ml-6 mr-12">
          <v-col v-bind="configColunas.descricao" class="text-subtitle-1 font-weight-bold">Total</v-col>
          <v-col v-bind="configColunas.vencimento" class="text-subtitle-1 font-weight-bold"></v-col>
          <v-col v-bind="configColunas.valor" class="text-subtitle-1 font-weight-bold">
            {{ formatarMoeda(totalValor) }}
          </v-col>
          <v-col v-bind="configColunas.saldo" class="text-subtitle-1 font-weight-bold">
            {{ formatarMoeda(totalSaldo) }}
          </v-col>
          <v-col v-bind="configColunas.restante" class="text-subtitle-1 font-weight-bold">
            {{ formatarMoeda(totalValor - totalSaldo) }}
          </v-col>
        </v-row>
      </v-container>

      <v-expansion-panels>
        <template v-for="(grupo, chave) in contasPagarAgrupadas" :key="chave">
          <v-expansion-panel v-if="grupo.contasPagar.length > 0">
            <v-expansion-panel-title :class="grupo.corFundo">
              <v-row class="align-center">
                <v-col v-bind="configColunas.descricao" class="text-subtitle-1 font-weight-bold">{{ grupo.descricao
                }}</v-col>
                <v-col v-bind="configColunas.vencimento" class="text-subtitle-1 font-weight-bold"></v-col>
                <v-col v-bind="configColunas.valor" class="text-subtitle-1 font-weight-bold">
                  {{ formatarMoeda(grupo.somaValor) }}
                </v-col>
                <v-col v-bind="configColunas.saldo" class="text-subtitle-1 font-weight-bold">
                  {{ formatarMoeda(grupo.somaSaldo) }}
                </v-col>
                <v-col v-bind="configColunas.restante" class="text-subtitle-1 font-weight-bold">
                  {{ formatarMoeda(grupo.somaValor - grupo.somaSaldo) }}
                </v-col>
              </v-row>
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <v-container class="pl-0 pr-0">
                <template v-for="(contaPagar, indice) in grupo.contasPagar" :key="contaPagar.id">
                  <v-row class="align-center mr-6">
                    <v-col v-bind="configColunas.descricao">
                      <div>{{ contaPagar.descricao }}</div>
                      <div class="text-body-small d-inline d-sm-none">{{ formatarData((contaPagar.vencimento)) }}</div>
                    </v-col>
                    <v-col v-bind="configColunas.vencimento">{{ formatarData(contaPagar.vencimento) }}</v-col>
                    <v-col v-bind="configColunas.valor">{{ formatarMoeda(contaPagar.valor) }}</v-col>
                    <v-col v-bind="configColunas.saldo">{{ formatarMoeda(contaPagar.saldo) }}</v-col>
                    <v-col v-bind="configColunas.restante">{{ formatarMoeda(contaPagar.valor - contaPagar.saldo)
                    }}</v-col>
                  </v-row>
                  <v-row v-if="indice < grupo.contasPagar.length - 1">
                    <v-col>
                      <v-divider />
                    </v-col>
                  </v-row>
                </template>
              </v-container>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </template>
      </v-expansion-panels>
    </v-card-text>
  </v-card>
</template>
