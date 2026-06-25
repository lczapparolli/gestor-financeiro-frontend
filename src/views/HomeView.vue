<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useDashboardStore } from '@/stores/dashboardStore';
import type { ContaComSaldo } from '@/types/conta';

const dashboardStore = useDashboardStore();

const periodo = ref(new Date());
const loading = ref(false);

const nomeMesAtual = computed(() => periodo.value.toLocaleString('pt-BR', { month: 'long' }));
const anoAtual = computed(() => periodo.value.getFullYear());
const periodoFiltro = computed(() => `${periodo.value.getFullYear()}-${periodo.value.getMonth() + 1}`);

// Computado para obter as contas filtradas de forma segura
const contasPeriodo = computed<ContaComSaldo[]>(() => {
  return dashboardStore.contas[periodoFiltro.value] || [];
});

// Computados para cálculo dos totais
const totalSaldoInicial = computed(() => {
  return contasPeriodo.value.reduce((soma, conta) => soma + conta.saldoInicial, 0);
});

const totalSaldoFinal = computed(() => {
  return contasPeriodo.value.reduce((soma, conta) => soma + conta.saldoFinal, 0);
});

const totalDiferenca = computed(() => {
  return totalSaldoFinal.value - totalSaldoInicial.value;
});

const totalClasseLinha = computed(() => {
  if (totalDiferenca.value > 0) return 'linha-aumento';
  if (totalDiferenca.value < 0) return 'linha-diminuicao';
  return 'linha-neutra';
});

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

// Formatação de valores para moeda Real (R$)
const formatarMoeda = (valor: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor);
};

// Calcula a variação de saldo da conta no período
const obterDiferenca = (conta: ContaComSaldo): number => {
  return conta.saldoFinal - conta.saldoInicial;
};

// Formatação elegante da variação (diferença)
const formatarVariacao = (conta: ContaComSaldo): string => {
  const dif = obterDiferenca(conta);
  const valorFormatado = formatarMoeda(Math.abs(dif));
  if (dif > 0) {
    return `+ ${valorFormatado}`;
  } else if (dif < 0) {
    return `- ${valorFormatado}`;
  }
  return valorFormatado;
};

// Retorna o ícone correspondente à variação
const obterIconeVariacao = (conta: ContaComSaldo): string => {
  const dif = obterDiferenca(conta);
  if (dif > 0) return 'mdi-trending-up';
  if (dif < 0) return 'mdi-trending-down';
  return 'mdi-minus';
};

// Retorna a cor correspondente à variação
const obterCorVariacao = (conta: ContaComSaldo): string => {
  const dif = obterDiferenca(conta);
  if (dif > 0) return 'success';
  if (dif < 0) return 'error';
  return 'grey-darken-1';
};

// Determina a classe CSS para estilização da linha
const obterClasseLinha = (conta: ContaComSaldo): string => {
  const dif = obterDiferenca(conta);
  if (dif > 0) {
    return 'linha-aumento';
  } else if (dif < 0) {
    return 'linha-diminuicao';
  }
  return '';
};

// Formatação elegante da variação total
const formatarTotalVariacao = computed(() => {
  const dif = totalDiferenca.value;
  const valorFormatado = formatarMoeda(Math.abs(dif));
  if (dif > 0) {
    return `+ ${valorFormatado}`;
  } else if (dif < 0) {
    return `- ${valorFormatado}`;
  }
  return valorFormatado;
});

const obterTotalIconeVariacao = computed(() => {
  const dif = totalDiferenca.value;
  if (dif > 0) return 'mdi-trending-up';
  if (dif < 0) return 'mdi-trending-down';
  return 'mdi-minus';
});

const obterTotalCorVariacao = computed(() => {
  const dif = totalDiferenca.value;
  if (dif > 0) return 'success';
  if (dif < 0) return 'error';
  return 'grey-darken-1';
});
</script>

<template>
  <v-container class="py-6">
    <v-card class="mx-auto rounded-xl shadow-lg border" max-width="900" elevation="2">
      <!-- Cabeçalho do Card com Seletor de Período -->
      <v-card-item class="bg-primary text-white py-4">
        <div class="d-flex align-center justify-space-between w-100 flex-wrap gap-4">
          <v-card-title class="text-h5 font-weight-bold d-flex align-center">
            <v-icon start icon="mdi-bank-transfer" class="mr-2"></v-icon>
            Resumo das Contas
          </v-card-title>

          <!-- Seletor de Período -->
          <div class="d-flex align-center bg-white-transparent rounded-lg px-2 py-1">
            <v-btn icon="mdi-chevron-left" variant="text" color="white" density="comfortable"
              @click="alterarMes(-1)"></v-btn>
            <div class="text-subtitle-1 font-weight-medium text-capitalize px-4 text-center text-no-wrap"
              style="min-width: 140px;">
              {{ nomeMesAtual }} / {{ anoAtual }}
            </div>
            <v-btn icon="mdi-chevron-right" variant="text" color="white" density="comfortable"
              @click="alterarMes(1)"></v-btn>
          </div>
        </div>
      </v-card-item>

      <v-divider></v-divider>

      <!-- Corpo do Card / Tabela -->
      <v-card-text class="pa-0">
        <!-- Indicador de Carregamento -->
        <v-progress-linear v-if="loading" indeterminate color="primary"></v-progress-linear>

        <!-- Estado Vazio -->
        <div v-if="!loading && contasPeriodo.length === 0" class="text-center py-12 text-grey-darken-1">
          <v-icon size="64" icon="mdi-alert-circle-outline" color="grey-lighten-2" class="mb-4"></v-icon>
          <div class="text-h6 font-weight-regular">Nenhuma conta encontrada para este período.</div>
        </div>

        <!-- Tabela Vuetify -->
        <v-table v-else hover class="tabela-contas">
          <thead>
            <tr>
              <th class="text-left font-weight-bold text-subtitle-2 py-4">Conta</th>
              <th class="text-right font-weight-bold text-subtitle-2 py-4">Saldo Inicial</th>
              <th class="text-right font-weight-bold text-subtitle-2 py-4">Saldo Final</th>
              <th class="text-right font-weight-bold text-subtitle-2 py-4" style="width: 180px;">Variação</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="conta in contasPeriodo" :key="conta.id" :class="obterClasseLinha(conta)">
              <td class="font-weight-medium py-4">
                <div class="d-flex align-center">
                  <v-avatar size="32" color="indigo-lighten-5" class="mr-3">
                    <v-icon icon="mdi-wallet" size="small" color="indigo"></v-icon>
                  </v-avatar>
                  {{ conta.descricao }}
                </div>
              </td>
              <td class="text-right py-4 text-body-1">
                {{ formatarMoeda(conta.saldoInicial) }}
              </td>
              <td class="text-right py-4 text-body-1 font-weight-bold">
                {{ formatarMoeda(conta.saldoFinal) }}
              </td>
              <td class="text-right py-4">
                <v-chip :color="obterCorVariacao(conta)" :prepend-icon="obterIconeVariacao(conta)" size="small"
                  class="font-weight-bold px-3 py-1 text-white" style="letter-spacing: 0.5px;" variant="flat">
                  {{ formatarVariacao(conta) }}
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
                  TOTAL GERAL
                </div>
              </td>
              <td class="text-right py-4 text-body-1 font-weight-bold">
                {{ formatarMoeda(totalSaldoInicial) }}
              </td>
              <td class="text-right py-4 text-body-1 font-weight-bold">
                {{ formatarMoeda(totalSaldoFinal) }}
              </td>
              <td class="text-right py-4">
                <v-chip :color="obterTotalCorVariacao" :prepend-icon="obterTotalIconeVariacao" size="small"
                  class="font-weight-bold px-3 py-1 text-white" style="letter-spacing: 0.5px;" variant="flat">
                  {{ formatarTotalVariacao }}
                </v-chip>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<style scoped>
.bg-white-transparent {
  background-color: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(4px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.tabela-contas th {
  background-color: rgba(0, 0, 0, 0.02) !important;
  color: rgba(0, 0, 0, 0.6) !important;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.linha-aumento {
  background-color: rgba(76, 175, 80, 0.03) !important;
}

.linha-aumento:hover {
  background-color: rgba(76, 175, 80, 0.07) !important;
}

.linha-diminuicao {
  background-color: rgba(244, 67, 54, 0.03) !important;
}

.linha-diminuicao:hover {
  background-color: rgba(244, 67, 54, 0.07) !important;
}

.linha-total {
  background-color: rgba(0, 0, 0, 0.04) !important;
  border-top: 2px solid rgba(0, 0, 0, 0.12) !important;
  border-bottom: 2px solid rgba(0, 0, 0, 0.12) !important;
}

.linha-total:hover {
  background-color: rgba(0, 0, 0, 0.06) !important;
}

.gap-4 {
  gap: 16px;
}

tr {
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}
</style>
