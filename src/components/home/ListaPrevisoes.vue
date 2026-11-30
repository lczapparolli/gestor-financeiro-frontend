<script setup lang="ts">
import { computed, onMounted, watchEffect } from 'vue';
import { useDashboardStore } from '@/stores/dashboardStore';
import type { PrevisaoComSaldo } from '@/types/previsao';
import { DescricaoTipoCategoria, TipoCategoria } from '@/types/categoria';
import { useMovimentoStore } from '@/stores/movimentoStore';
import { formatarMoeda } from '@/util/formatUtil';
import type { ContaPagarComSaldo } from '@/types/contaPagar';

interface GrupoContaPagar {
  saldoTotal: number;
  valorTotal: number;
  contasPagar: ContaPagarComSaldo[];
}

const props = defineProps<{
  periodo: Date;
}>();

const dashboardStore = useDashboardStore();
const movimentoStore = useMovimentoStore();

onMounted(async () => {
  await movimentoStore.carregarMovimentos(props.periodo);
});

watchEffect(async () => {
  await movimentoStore.carregarMovimentos(props.periodo);
});

const previsoesPeriodo = computed(() => {
  return dashboardStore.previsoes || [];
});

const contasPagarAgrupadas = computed<Record<number, GrupoContaPagar>>(() => {
  return Array.from(dashboardStore.contasPagar || []).reduce((acc, item) => {
    const idCategoria = item.categoria.id!;
    if (!acc[idCategoria]) {
      acc[idCategoria] = {
        contasPagar: [],
        saldoTotal: 0,
        valorTotal: 0,
      };
    }

    acc[idCategoria].contasPagar.push(item);
    acc[idCategoria].saldoTotal += item.saldo;
    acc[idCategoria].valorTotal += item.valor;

    return acc;
  }, {} as Record<number, GrupoContaPagar>);
});

const movimentosAgrupados = computed<Record<number, number>>(() => {
  return Array.from(movimentoStore.movimentos || []).reduce((acc, movimento) => {
    if (movimento.contaPagar.id) return acc;
    const idCategoria = movimento.categoria.id!;
    if (!acc[idCategoria]) {
      acc[idCategoria] = 0;
    }

    acc[idCategoria] += movimento.valor;

    return acc;
  }, {} as Record<number, number>);
});

const listaPrevisoes = computed(() => {
  return previsoesPeriodo.value.reduce((acc, item) => {
    acc[item.categoria.tipo].total += item.valor;
    acc[item.categoria.tipo].saldo += item.saldo;
    acc[item.categoria.tipo].previsoes.push(item);

    return acc;
  }, {
    [TipoCategoria.RECEITAS]: { previsoes: [], total: 0, saldo: 0 },
    [TipoCategoria.ESSENCIAIS]: { previsoes: [], total: 0, saldo: 0 },
    [TipoCategoria.DIVERSAO]: { previsoes: [], total: 0, saldo: 0 },
    [TipoCategoria.IMPREVISTOS]: { previsoes: [], total: 0, saldo: 0 },
    [TipoCategoria.OUTROS]: { previsoes: [], total: 0, saldo: 0 }
  } as Record<TipoCategoria, { previsoes: PrevisaoComSaldo[]; total: number; saldo: number }>)
});

const previsaoTotal = computed(() => {
  return previsoesPeriodo.value.reduce((acc, previsao) => acc + previsao.valor, 0);
});

const saldoTotal = computed(() => {
  return previsoesPeriodo.value.reduce((acc, previsao) => acc + previsao.saldo, 0);
});

const restanteTotal = computed(() => {
  return saldoTotal.value - previsaoTotal.value;
});

const percentualSaldo = (previsao: PrevisaoComSaldo): number => {
  if (previsao.valor === 0) return 100;
  return 100 - (previsao.saldo / previsao.valor) * 100;
}

const corLinha = (previsao: PrevisaoComSaldo): string => {
  if (previsao.saldo < previsao.valor) return 'bg-red-lighten-5';
  return 'bg-green-lighten-5';
}

const corSaldo = (previsao: PrevisaoComSaldo): string => {
  if (previsao.saldo < previsao.valor) return 'text-red-darken-4';
  return 'text-green-darken-4';
}

</script>

<template>
  <v-card>
    <v-card-item class="bg-teal-darken-2">
      <v-card-title class="font-weight-bold">
        <v-icon start icon="mdi-chart-line" class="mr-2"></v-icon>
        Previsões
      </v-card-title>
    </v-card-item>

    <v-divider></v-divider>

    <v-card-text class="pa-0">

      <v-container class="pl-0 pr-0">
        <v-row class="mt-4 ml-6 mr-12">
          <v-col cols="7" sm="3" lg="6" class="text-subtitle-1 font-weight-bold text-truncate">Descrição</v-col>
          <v-col sm="3" lg="2" class="text-right text-subtitle-1 font-weight-bold d-none d-sm-inline">Previsão</v-col>
          <v-col sm="3" lg="2" class="text-right text-subtitle-1 font-weight-bold d-none d-sm-inline">Realizado</v-col>
          <v-col cols="5" sm="3" lg="2" class="text-right text-subtitle-1 font-weight-bold">Restante</v-col>
        </v-row>
        <v-row class="mt-4 ml-6 mr-12">
          <v-col cols="7" sm="3" lg="6" class="text-subtitle-1 font-weight-bold text-truncate">Total</v-col>
          <v-col sm="3" lg="2" class="text-right text-subtitle-1 font-weight-bold d-none d-sm-inline">
            {{ formatarMoeda(previsaoTotal) }}
          </v-col>
          <v-col sm="3" lg="2" class="text-right text-subtitle-1 font-weight-bold d-none d-sm-inline">
            {{ formatarMoeda(saldoTotal) }}
          </v-col>
          <v-col cols="5" sm="3" lg="2" class="text-right text-subtitle-1 font-weight-bold">
            {{ formatarMoeda(restanteTotal) }}
          </v-col>
        </v-row>
      </v-container>

      <v-expansion-panels>
        <template v-for="(grupo, tipo) in listaPrevisoes" :key="tipo">
          <v-container class="pl-0 pr-0">
            <v-row class="mt-4 ml-6 mr-12" density="comfortable">
              <v-col cols="7" sm="3" lg="6" class="text-subtitle-1 font-weight-bold text-truncate">
                {{ DescricaoTipoCategoria[tipo] }}
              </v-col>
              <v-col cols="auto" sm="3" lg="2" class="text-right text-subtitle-1 font-weight-bold d-none d-sm-inline">
                {{ formatarMoeda(grupo.total) }}
              </v-col>
              <v-col cols="auto" sm="3" lg="2" class="text-right text-subtitle-1 font-weight-bold d-none d-sm-inline">
                {{ formatarMoeda(grupo.saldo) }}
              </v-col>
              <v-col cols="5" sm="3" lg="2" class="text-right text-subtitle-1 font-weight-bold">
                {{ formatarMoeda(grupo.saldo - grupo.total) }}
              </v-col>
            </v-row>
          </v-container>
          <v-expansion-panel v-for="previsao in grupo.previsoes">
            <v-expansion-panel-title :class="corLinha(previsao)">
              <v-container class="pa-0">
                <v-row>
                  <v-col cols="7" sm="3" lg="6" class="text-truncate">
                    <v-progress-circular :model-value="percentualSaldo(previsao)" size="20" class="mr-1" />
                    <span>{{ previsao.categoria.descricao }}</span>
                  </v-col>
                  <v-col cols="auto" sm="3" lg="2" class="text-right text-subtitle-1 d-none d-sm-inline">
                    {{ formatarMoeda(previsao.valor) }}
                  </v-col>
                  <v-col cols="auto" sm="3" lg="2" class="text-right text-subtitle-1 d-none d-sm-inline">
                    {{ formatarMoeda(previsao.saldo) }}
                  </v-col>
                  <v-col cols="5" sm="3" lg="2" class="text-right text-subtitle-1" :class="corSaldo(previsao)">
                    {{ formatarMoeda(previsao.saldo - previsao.valor) }}
                  </v-col>
                </v-row>
              </v-container>

            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <v-container>
                <template v-for="contaPagar in contasPagarAgrupadas[previsao.categoria.id!]?.contasPagar"
                  :key="contaPagar.id">
                  <v-row>
                    <v-col cols="7" sm="3" lg="6" class="text-truncate">{{ contaPagar.descricao }}</v-col>
                    <v-col cols="auto" sm="3" lg="2" class="text-right text-subtitle-1 d-none d-sm-inline">
                      {{ formatarMoeda(contaPagar.valor) }}
                    </v-col>
                    <v-col cols="auto" sm="3" lg="2" class="text-right text-subtitle-1 d-none d-sm-inline">
                      {{ formatarMoeda(contaPagar.saldo) }}
                    </v-col>
                    <v-col cols="5" sm="3" lg="2" class="text-right text-subtitle-1">
                      {{ formatarMoeda(contaPagar.saldo - contaPagar.valor) }}
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col>
                      <v-divider />
                    </v-col>
                  </v-row>
                </template>
                <v-row>
                  <v-col cols="7" sm="3" lg="6" class="text-truncate">Previsão adicional</v-col>
                  <v-col cols="auto" sm="3" lg="2" class="text-right text-subtitle-1 d-none d-sm-inline">
                    {{
                      formatarMoeda(previsao.valor - (contasPagarAgrupadas[previsao.categoria.id!]?.valorTotal ?? 0))
                    }}
                  </v-col>
                  <v-col cols="auto" sm="3" lg="2" class="text-right text-subtitle-1 d-none d-sm-inline">
                    {{
                      formatarMoeda(movimentosAgrupados[previsao.categoria.id!])
                    }}
                  </v-col>
                  <v-col cols="5" sm="3" lg="2" class="text-right text-subtitle-1">
                    {{
                      formatarMoeda(
                        (movimentosAgrupados[previsao.categoria.id!] ?? 0) -
                        (previsao.valor - (contasPagarAgrupadas[previsao.categoria.id!]?.valorTotal ?? 0)))
                    }}
                  </v-col>
                </v-row>
              </v-container>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </template>
      </v-expansion-panels>

    </v-card-text>
  </v-card>
</template>
