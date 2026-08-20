<script setup lang="ts">
import type { ContaPagar } from '@/types/contaPagar';
import type { Previsao } from '@/types/previsao';
import { ref, computed } from 'vue';
import ItemContaPagar from './ItemContaPagar.vue';
import { usePrevisaoStore } from '@/stores/previsaoStore';
import { formatarMoeda, formatarNumero, parseNumber } from '@/util/formatUtil';
import { ajustarDecimais } from '@/util/numberUtil';
import ContaPagarForm from './ContaPagarForm.vue';
import { useContaPagarStore } from '@/stores/contaPagarStore';

const previsaoStore = usePrevisaoStore();
const contaPagarStore = useContaPagarStore();

const props = defineProps<{
  previsao: Previsao,
  contasPagar: ContaPagar[] | undefined
}>();

const editando = ref(false);
const campoEdicao = ref('');
const valorEdicao = ref('');
const novaContaPagar = ref<ContaPagar>({
  categoria: props.previsao.categoria,
  periodo: props.previsao.periodo,
  descricao: '',
  valor: 0
});

const exibirFormNovaConta = ref(false);

const totalContasPagar = computed(() => {
  if (!props.contasPagar) return 0;
  return ajustarDecimais(props.contasPagar!.reduce((acc, cp) => acc + cp.valor, 0));
});

const totalPrevisao = computed(() => totalContasPagar.value + props.previsao.valor);

const corTotal = computed(() => {
  if (totalPrevisao.value > 0) return 'text-success';
  if (totalPrevisao.value < 0) return 'text-error';
  return 'text-grey-darken-1';
});

const editarTotal = () => {
  campoEdicao.value = 'total';
  valorEdicao.value = formatarNumero(totalPrevisao.value);
  editando.value = true;
};

const editarExtra = () => {
  campoEdicao.value = 'extra';
  valorEdicao.value = formatarNumero(props.previsao.valor);
  editando.value = true;
};

const cancelarEdicao = () => {
  campoEdicao.value = '';
  valorEdicao.value = '';
  editando.value = false;
};

const salvarEdicao = () => {
  let novoValor = parseNumber(valorEdicao.value);
  if (campoEdicao.value === 'total') {
    novoValor = novoValor - totalContasPagar.value;
  }
  previsaoStore.salvarPrevisao(props.previsao.categoria.id!, novoValor);
  cancelarEdicao();
};

const salvarNovaConta = async (contaPagar: ContaPagar) => {
  contaPagar.periodo = props.previsao.periodo;
  await contaPagarStore.adicionarContaPagar(contaPagar);
  exibirFormNovaConta.value = false;
};
</script>

<template>
  <v-expansion-panel>

    <!-- ── Cabeçalho do painel ── -->
    <v-expansion-panel-title>
      <template #default="{ expanded }">
        <v-row align="center">
          <v-col>
            <span class="text-subtitle-1 font-weight-bold text-truncate">{{ previsao.categoria.descricao }}</span>
          </v-col>

          <v-col v-if="!expanded" class="text-right">
            <span class="text-subtitle-1 font-weight-bold" :class="corTotal">
              {{ formatarMoeda(totalPrevisao) }}
            </span>
          </v-col>
        </v-row>
      </template>
    </v-expansion-panel-title>

    <!-- ── Corpo do painel ── -->
    <v-expansion-panel-text class="pa-0">

      <v-list>
        <template v-if="contasPagar && contasPagar.length > 0">
          <item-conta-pagar v-for="contaPagar in contasPagar" :key="contaPagar.id" :conta-pagar="contaPagar" />
        </template>
        <v-list-item v-else class="empty-contas text-caption text-disabled pa-3 pl-5">
          Nenhuma conta lançada neste mês.
        </v-list-item>

        <!-- Botão para adicionar nova conta -->
        <v-list-item>
          <v-btn variant="tonal" color="primary" size="small" prepend-icon="mdi-plus"
            @click="exibirFormNovaConta = true">
            Adicionar conta
          </v-btn>
        </v-list-item>

        <v-divider class="mt-2"></v-divider>

        <v-list-item>
          <v-row align="center">
            <v-col sm="10" md="8">
              <span class="text-medium-emphasis">Previsão adicional</span>
            </v-col>

            <v-col cols="2" md="2" class="text-right order-md-last">
              <v-btn icon="mdi-pencil" variant="text" size="small" color="primary" class="mr-1"
                @click="editarExtra"></v-btn>
            </v-col>

            <v-col cols="12" md="2" class="text-no-wrap text-right">
              <span class="text-medium-emphasis">{{ formatarMoeda(previsao.valor) }}</span>
            </v-col>
          </v-row>
        </v-list-item>
        <v-divider />

        <v-list-item>
          <v-row align="center">
            <v-col cols="10" md="8">
              <span class="text-subtitle-2 font-weight-bold">Total</span>
            </v-col>

            <v-col cols="2" md="2" class="text-right order-md-last">
              <v-btn icon="mdi-pencil" variant="text" size="small" color="primary" class="mr-1"
                @click="editarTotal"></v-btn>
            </v-col>

            <v-col cols="12" md="2" class="text-no-wrap text-right">
              <span class="text-subtitle-2 font-weight-bold">{{ formatarMoeda(totalPrevisao) }}</span>
            </v-col>
          </v-row>
        </v-list-item>
      </v-list>

    </v-expansion-panel-text>
  </v-expansion-panel>

  <!-- Dialog de nova conta a pagar -->
  <conta-pagar-form :conta-pagar="novaContaPagar" @salvar="salvarNovaConta" v-model="exibirFormNovaConta" />

  <!-- Dialog de edição de valor (extra / total) -->
  <v-dialog v-model="editando" max-width="480" :fullscreen="false" scrollable>
    <v-card :title="campoEdicao === 'total' ? 'Editar total do grupo' : 'Editar valor adicional'"
      :subtitle="previsao.categoria.descricao">
      <template v-slot:prepend>
        <v-avatar color="primary">
          <v-icon icon="mdi-pencil"></v-icon>
        </v-avatar>
      </template>
      <v-divider></v-divider>

      <v-card-text class="pa-5">
        <v-row dense>
          <v-col cols="12">
            <v-text-field v-model="valorEdicao" label="Valor (R$)" prepend-inner-icon="mdi-currency-brl"
              variant="outlined" density="comfortable" autofocus reverse :hint="campoEdicao === 'total'
                ? `Contas a pagar: ${formatarMoeda(totalContasPagar)} — diferença gravada como extra`
                : 'Valor adicional somado às contas a pagar'" persistent-hint @keyup.enter="salvarEdicao"
              @keyup.esc="cancelarEdicao"></v-text-field>
          </v-col>
        </v-row>
      </v-card-text>

      <v-divider></v-divider>

      <v-card-actions class="pa-4">
        <v-spacer></v-spacer>
        <v-btn variant="text" color="grey-darken-1" prepend-icon="mdi-close" @click="cancelarEdicao">
          Cancelar
        </v-btn>
        <v-btn variant="elevated" color="primary" prepend-icon="mdi-check" @click="salvarEdicao">
          Salvar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
