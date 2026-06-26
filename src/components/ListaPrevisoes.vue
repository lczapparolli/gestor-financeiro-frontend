<script setup lang="ts">
import { computed } from 'vue';
import { useDashboardStore } from '@/stores/dashboardStore';
import type { PrevisaoComSaldo } from '@/types/previsao';

const props = defineProps<{
  periodoFiltro: string;
  loading: boolean;
}>();

const dashboardStore = useDashboardStore();

// Computado para obter as previsões filtradas de forma segura
const previsoesPeriodo = computed<PrevisaoComSaldo[]>(() => {
  return dashboardStore.previsoes[props.periodoFiltro] || [];
});

// Computados para cálculo dos totais
const totalPrevisto = computed(() => {
  return previsoesPeriodo.value.reduce((soma, p) => soma + p.valor, 0);
});

const totalSaldo = computed(() => {
  return previsoesPeriodo.value.reduce((soma, p) => soma + p.saldo, 0);
});

// O restante líquido total (saldo real acumulado - valor previsto acumulado)
const totalRestante = computed(() => {
  return totalSaldo.value - totalPrevisto.value;
});

const totalClasseLinha = computed(() => {
  return totalRestante.value >= 0 ? 'linha-aumento' : 'linha-diminuicao';
});

const totalCorRestante = computed(() => {
  return totalRestante.value >= 0 ? 'success' : 'error';
});

const totalIconeRestante = computed(() => {
  return totalRestante.value >= 0 ? 'mdi-trending-up' : 'mdi-trending-down';
});

const formatarTotalRestante = computed(() => {
  const dif = totalRestante.value;
  const valorFormatado = formatarMoeda(Math.abs(dif));
  return dif >= 0 ? `+ ${valorFormatado}` : `- ${valorFormatado}`;
});

// Formatação de valores para moeda Real (R$)
const formatarMoeda = (valor: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor);
};

// Determina o valor restante de cada previsão seguindo as regras de negócio
const obterValorRestante = (previsao: PrevisaoComSaldo): number => {
  const isInvestimento = previsao.categoria.descricao === 'Investimentos';
  const isDespesa = previsao.valor < 0;

  if (isInvestimento) {
    // Investimento planejado é negativo (ex: -1000). Se investiu -1200, saldo é -1200.
    // Restante: valor - saldo = -1000 - (-1200) = 200 (extra investido).
    return previsao.valor - previsao.saldo;
  }

  if (isDespesa) {
    // Gasto planejado é negativo (ex: -1000). Se gastou -800, saldo é -800.
    // Restante: saldo - valor = -800 - (-1000) = 200 (disponível para gastar).
    // Se gastou -1200: -1200 - (-1000) = -200 (estrapolado/excedido).
    return previsao.saldo - previsao.valor;
  }

  // Receita planejada é positiva (ex: 5000). Se recebeu 4500, saldo é 4500.
  // Restante: valor - saldo = 5000 - 4500 = 500 (a receber).
  // Se recebeu 5500: 5000 - 5500 = -500 (extra recebido).
  return previsao.valor - previsao.saldo;
};

// Formatação amigável do valor restante
const formatarRestante = (previsao: PrevisaoComSaldo): string => {
  const restante = obterValorRestante(previsao);
  const valorAbsoluto = formatarMoeda(Math.abs(restante));
  
  const isInvestimento = previsao.categoria.descricao === 'Investimentos';
  const isDespesa = previsao.valor < 0;

  if (isInvestimento) {
    return restante >= 0 ? `+ ${valorAbsoluto}` : `- ${valorAbsoluto}`;
  }

  if (isDespesa) {
    return restante >= 0 ? valorAbsoluto : `- ${valorAbsoluto}`;
  }

  // Receita
  return restante <= 0 ? `+ ${valorAbsoluto}` : valorAbsoluto;
};

// Determina a cor visual baseada nas regras de gastos, receitas e investimentos
const obterCorRestante = (previsao: PrevisaoComSaldo): string => {
  const restante = obterValorRestante(previsao);
  const isInvestimento = previsao.categoria.descricao === 'Investimentos';
  const isDespesa = previsao.valor < 0;

  if (isInvestimento) {
    return restante >= 0 ? 'success' : 'error';
  }

  if (isDespesa) {
    return restante >= 0 ? 'success' : 'error';
  }

  // Receita
  return restante <= 0 ? 'success' : 'grey-darken-1';
};

// Retorna o ícone do indicador de restante
const obterIconeRestante = (previsao: PrevisaoComSaldo): string => {
  const restante = obterValorRestante(previsao);
  const isInvestimento = previsao.categoria.descricao === 'Investimentos';
  const isDespesa = previsao.valor < 0;

  if (isInvestimento) {
    return restante >= 0 ? 'mdi-trending-up' : 'mdi-trending-down';
  }

  if (isDespesa) {
    return restante >= 0 ? 'mdi-check' : 'mdi-alert-circle';
  }

  // Receita
  return restante <= 0 ? 'mdi-trending-up' : 'mdi-clock-outline';
};

// Determina se a linha deve ser destacada como positiva (verde), negativa (vermelho) ou neutra
const obterClasseLinha = (previsao: PrevisaoComSaldo): string => {
  const restante = obterValorRestante(previsao);
  const isInvestimento = previsao.categoria.descricao === 'Investimentos';
  const isDespesa = previsao.valor < 0;

  if (isInvestimento) {
    return restante >= 0 ? 'linha-aumento' : 'linha-diminuicao';
  }

  if (isDespesa) {
    return restante >= 0 ? 'linha-aumento' : 'linha-diminuicao';
  }

  // Receitas: se bateu a meta, é verde; se está pendente, é neutro
  return restante <= 0 ? 'linha-aumento' : 'linha-neutra';
};
</script>

<template>
  <v-card class="rounded-xl shadow-lg border h-100" elevation="2">
    <!-- Cabeçalho do Card -->
    <v-card-item class="bg-teal-darken-2 text-white py-4">
      <v-card-title class="text-h6 font-weight-bold d-flex align-center">
        <v-icon start icon="mdi-chart-line" class="mr-2"></v-icon>
        Resumo das Previsões
      </v-card-title>
    </v-card-item>

    <v-divider></v-divider>

    <!-- Corpo do Card / Tabela -->
    <v-card-text class="pa-0">
      <!-- Indicador de Carregamento -->
      <v-progress-linear v-if="loading" indeterminate color="teal"></v-progress-linear>

      <!-- Estado Vazio -->
      <div v-if="!loading && previsoesPeriodo.length === 0" class="text-center py-12 text-grey-darken-1">
        <v-icon size="64" icon="mdi-alert-circle-outline" color="grey-lighten-2" class="mb-4"></v-icon>
        <div class="text-subtitle-1 font-weight-regular">Nenhuma previsão encontrada para este período.</div>
      </div>

      <!-- Tabela Vuetify -->
      <v-table v-else hover class="tabela-previsoes">
        <thead>
          <tr>
            <th class="text-left font-weight-bold text-subtitle-2 py-4">Categoria</th>
            <th class="text-right font-weight-bold text-subtitle-2 py-4">Valor Previsto</th>
            <th class="text-right font-weight-bold text-subtitle-2 py-4">Saldo Período</th>
            <th class="text-right font-weight-bold text-subtitle-2 py-4" style="width: 180px;">Restante</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="previsao in previsoesPeriodo"
            :key="previsao.id"
            :class="obterClasseLinha(previsao)"
          >
            <td class="font-weight-medium py-4">
              <div class="d-flex align-center">
                <v-avatar size="32" color="teal-lighten-5" class="mr-3">
                  <v-icon icon="mdi-tag" size="small" color="teal"></v-icon>
                </v-avatar>
                {{ previsao.categoria.descricao }}
              </div>
            </td>
            <td class="text-right py-4 text-body-2 text-grey-darken-3">
              {{ formatarMoeda(previsao.valor) }}
            </td>
            <td class="text-right py-4 text-body-2 text-grey-darken-3">
              {{ formatarMoeda(previsao.saldo) }}
            </td>
            <td class="text-right py-4">
              <v-chip
                :color="obterCorRestante(previsao)"
                :prepend-icon="obterIconeRestante(previsao)"
                size="small"
                class="font-weight-bold px-3 py-1 text-white"
                style="letter-spacing: 0.5px;"
                variant="flat"
              >
                {{ formatarRestante(previsao) }}
              </v-chip>
            </td>
          </tr>

          <!-- Linha de Totais -->
          <tr class="linha-total" :class="totalClasseLinha">
            <td class="py-4">
              <div class="d-flex align-center font-weight-bold">
                <v-avatar size="32" color="grey-lighten-3" class="mr-3">
                  <v-icon icon="mdi-sigma" size="small" color="grey-darken-3"></v-icon>
                </v-avatar>
                TOTAL RESUMO
              </div>
            </td>
            <td class="text-right py-4 text-body-2 font-weight-bold text-grey-darken-3">
              {{ formatarMoeda(totalPrevisto) }}
            </td>
            <td class="text-right py-4 text-body-2 font-weight-bold text-grey-darken-3">
              {{ formatarMoeda(totalSaldo) }}
            </td>
            <td class="text-right py-4">
              <v-chip
                :color="totalCorRestante"
                :prepend-icon="totalIconeRestante"
                size="small"
                class="font-weight-bold px-3 py-1 text-white"
                style="letter-spacing: 0.5px;"
                variant="flat"
              >
                {{ formatarTotalRestante }}
              </v-chip>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card-text>
  </v-card>
</template>

<style scoped>
.tabela-previsoes th {
  background-color: rgba(0, 0, 0, 0.02) !important;
  color: rgba(0, 0, 0, 0.6) !important;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.linha-aumento {
  background-color: rgba(76, 175, 80, 0.03) !important;
  border-left: 5px solid #4caf50 !important;
  transition: all 0.2s ease-in-out;
}
.linha-aumento:hover {
  background-color: rgba(76, 175, 80, 0.07) !important;
}

.linha-diminuicao {
  background-color: rgba(244, 67, 54, 0.03) !important;
  border-left: 5px solid #f44336 !important;
  transition: all 0.2s ease-in-out;
}
.linha-diminuicao:hover {
  background-color: rgba(244, 67, 54, 0.07) !important;
}

.linha-neutra {
  border-left: 5px solid transparent !important;
  transition: all 0.2s ease-in-out;
}

.linha-total {
  background-color: rgba(0, 0, 0, 0.04) !important;
  border-top: 2px solid rgba(0, 0, 0, 0.12) !important;
  border-bottom: 2px solid rgba(0, 0, 0, 0.12) !important;
}
.linha-total:hover {
  background-color: rgba(0, 0, 0, 0.06) !important;
}

tr {
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}
</style>
