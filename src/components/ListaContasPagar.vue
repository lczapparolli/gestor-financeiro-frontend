<script setup lang="ts">
import { computed } from 'vue';
import { useDashboardStore } from '@/stores/dashboardStore';
import type { ContaPagarComSaldo } from '@/types/contaPagar';

const props = defineProps<{
  periodoFiltro: string;
  loading: boolean;
}>();

const dashboardStore = useDashboardStore();
const distantFuture = new Date(8640000000000000);

// Computado para obter as contas a pagar filtradas de forma segura
const contasPagarPeriodo = computed<ContaPagarComSaldo[]>(() => {
  return Array.from(dashboardStore.contasPagar[props.periodoFiltro] || [])
    .sort((cp1, cp2) => (cp1.vencimento ?? distantFuture).getTime() - (cp2.vencimento ?? distantFuture).getTime());
});

// Computados para cálculo dos totais
const totalValor = computed(() => {
  return contasPagarPeriodo.value.reduce((soma, conta) => soma + conta.valor, 0);
});

const totalSaldo = computed(() => {
  return contasPagarPeriodo.value.reduce((soma, conta) => soma + conta.saldo, 0);
});

const totalPendente = computed(() => {
  // Saldo representa o que foi pago. Variação pendente é o devido - pago.
  return totalValor.value - totalSaldo.value;
});

// Formatação de valores para moeda Real (R$)
const formatarMoeda = (valor: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor);
};

// Formatação de data
const formatarData = (data?: Date): string => {
  if (!data) return '';
  return new Date(data).toLocaleDateString('pt-BR');
};

// Checa se a conta já foi paga (saldo diferente de 0)
const isPaga = (conta: ContaPagarComSaldo): boolean => {
  return conta.saldo !== 0;
};

// Checa se a conta está vencida (saldo é 0, data de vencimento passou de hoje)
const isVencida = (conta: ContaPagarComSaldo): boolean => {
  if (isPaga(conta)) return false;
  if (!conta.vencimento) return false;

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const vencimento = new Date(conta.vencimento);
  vencimento.setHours(0, 0, 0, 0);

  return vencimento < hoje;
};

// Retorna a classe CSS correspondente para destacar a linha
const obterClasseLinha = (conta: ContaPagarComSaldo): string => {
  if (isPaga(conta)) return 'linha-paga';
  if (isVencida(conta)) return 'linha-vencida';
  return 'linha-neutra';
};

// Retorna a cor do status
const obterCorStatus = (conta: ContaPagarComSaldo): string => {
  if (isPaga(conta)) return 'success';
  if (isVencida(conta)) return 'error';
  return 'grey-darken-1';
};

// Retorna o ícone do status
const obterIconeStatus = (conta: ContaPagarComSaldo): string => {
  if (isPaga(conta)) return 'mdi-check-circle';
  if (isVencida(conta)) return 'mdi-alert-circle';
  if (conta.vencimento) return 'mdi-clock-outline';
  return 'mdi-calendar-blank-outline';
};

// Retorna o texto explicativo do status
const obterTextoStatus = (conta: ContaPagarComSaldo): string => {
  if (isPaga(conta)) return 'Paga';
  if (isVencida(conta)) return 'Vencida';
  if (conta.vencimento) return 'A vencer';
  return 'Pendente';
};
</script>

<template>
  <v-card class="rounded-xl shadow-lg border h-100" elevation="2">
    <!-- Cabeçalho do Card -->
    <v-card-item class="bg-amber-darken-3 text-white py-4">
      <v-card-title class="text-h6 font-weight-bold d-flex align-center">
        <v-icon start icon="mdi-file-document-edit-outline" class="mr-2"></v-icon>
        Resumo de Contas a Pagar
      </v-card-title>
    </v-card-item>

    <v-divider></v-divider>

    <!-- Corpo do Card / Tabela -->
    <v-card-text class="pa-0">
      <!-- Indicador de Carregamento -->
      <v-progress-linear v-if="loading" indeterminate color="amber-darken-3"></v-progress-linear>

      <!-- Estado Vazio -->
      <div v-if="!loading && contasPagarPeriodo.length === 0" class="text-center py-12 text-grey-darken-1">
        <v-icon size="64" icon="mdi-alert-circle-outline" color="grey-lighten-2" class="mb-4"></v-icon>
        <div class="text-subtitle-1 font-weight-regular">Nenhuma conta a pagar encontrada para este período.</div>
      </div>

      <!-- Tabela Vuetify -->
      <v-table v-else hover class="tabela-contas-pagar">
        <thead>
          <tr>
            <th class="text-left font-weight-bold text-subtitle-2 py-4">Conta / Categoria</th>
            <th class="text-left font-weight-bold text-subtitle-2 py-4">Vencimento</th>
            <th class="text-right font-weight-bold text-subtitle-2 py-4">Valor</th>
            <th class="text-right font-weight-bold text-subtitle-2 py-4">Pago (Saldo)</th>
            <th class="text-center font-weight-bold text-subtitle-2 py-4" style="width: 140px;">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="conta in contasPagarPeriodo" :key="conta.id" :class="obterClasseLinha(conta)">
            <td class="font-weight-medium py-4">
              <div class="d-flex align-center">
                <v-avatar size="32" color="amber-lighten-5" class="mr-3">
                  <v-icon icon="mdi-receipt" size="small" color="amber-darken-3"></v-icon>
                </v-avatar>
                <div>
                  <div class="text-body-2 font-weight-bold">{{ conta.descricao }}</div>
                  <div class="text-caption text-grey-darken-1">{{ conta.categoria.descricao }}</div>
                </div>
              </div>
            </td>
            <td class="text-left py-4 text-body-2">
              <span :class="{ 'text-grey-darken-1 font-italic': !conta.vencimento }">
                {{ formatarData(conta.vencimento) }}
              </span>
            </td>
            <td class="text-right py-4 text-body-2 text-grey-darken-3 font-weight-medium">
              {{ formatarMoeda(conta.valor) }}
            </td>
            <td class="text-right py-4 text-body-2 font-weight-bold text-grey-darken-3">
              {{ formatarMoeda(conta.saldo) }}
            </td>
            <td class="text-center py-4">
              <v-chip :color="obterCorStatus(conta)" :prepend-icon="obterIconeStatus(conta)" size="small"
                class="font-weight-bold px-3 py-1 text-white" style="letter-spacing: 0.5px;" variant="flat">
                {{ obterTextoStatus(conta) }}
              </v-chip>
            </td>
          </tr>

          <!-- Linha de Totais -->
          <tr class="linha-total">
            <td colspan="2" class="py-4">
              <div class="d-flex align-center font-weight-bold">
                <v-avatar size="32" color="grey-lighten-3" class="mr-3">
                  <v-icon icon="mdi-sigma" size="small" color="grey-darken-3"></v-icon>
                </v-avatar>
                TOTAL A PAGAR
              </div>
            </td>
            <td class="text-right py-4 text-body-2 font-weight-bold text-grey-darken-3">
              {{ formatarMoeda(totalValor) }}
            </td>
            <td class="text-right py-4 text-body-2 font-weight-bold text-success">
              {{ formatarMoeda(totalSaldo) }}
            </td>
            <td class="text-center py-4">
              <v-chip :color="totalPendente > 0 ? 'warning' : 'success'" size="small"
                class="font-weight-bold px-3 py-1 text-white" style="letter-spacing: 0.5px;" variant="flat">
                Pendente: {{ formatarMoeda(totalPendente) }}
              </v-chip>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card-text>
  </v-card>
</template>

<style scoped>
.tabela-contas-pagar th {
  background-color: rgba(0, 0, 0, 0.02) !important;
  color: rgba(0, 0, 0, 0.6) !important;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.linha-paga {
  background-color: rgba(76, 175, 80, 0.03) !important;
  border-left: 5px solid #4caf50 !important;
  transition: all 0.2s ease-in-out;
}

.linha-paga:hover {
  background-color: rgba(76, 175, 80, 0.07) !important;
}

.linha-vencida {
  background-color: rgba(244, 67, 54, 0.03) !important;
  border-left: 5px solid #f44336 !important;
  transition: all 0.2s ease-in-out;
}

.linha-vencida:hover {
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
