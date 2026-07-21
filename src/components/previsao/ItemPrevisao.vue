<script setup lang="ts">
import type { ContaPagar } from '@/types/contaPagar';
import type { Previsao } from '@/types/previsao';
import { ref, computed } from 'vue';
import ItemContaPagar from './ItemContaPagar.vue';
import { usePrevisaoStore } from '@/stores/previsaoStore';
import { formatarMoeda } from '@/util/formatUtil';
import NovaContaPagar from './NovaContaPagar.vue';

const previsaoStore = usePrevisaoStore();

const props = defineProps<{
  previsao: Previsao,
  contasPagar: ContaPagar[] | undefined
}>();

const expandido = ref(false);
const campoEdicao = ref('');
const valorEdicao = ref(0);

const totalContasPagar = computed(() => {
  if (!props.contasPagar) return 0;

  return props.contasPagar!.reduce((acc, cp) => { return acc + cp.valor }, 0);
});

const editarTotal = () => {
  campoEdicao.value = 'total';
  valorEdicao.value = totalContasPagar.value + props.previsao.valor;
}

const editarExtra = () => {
  campoEdicao.value = 'extra';
  valorEdicao.value = props.previsao.valor;
}

const cancelarEdicao = () => {
  campoEdicao.value = '';
  valorEdicao.value = 0;
}

const salvarTotal = () => {
  const novoValor = valorEdicao.value - totalContasPagar.value;
  previsaoStore.salvarPrevisao(props.previsao.categoria.id!, novoValor);
  cancelarEdicao();
}

const salvarExtra = () => {
  previsaoStore.salvarPrevisao(props.previsao.categoria.id!, valorEdicao.value);
  cancelarEdicao();
}

</script>

<template>
  <tr>
    <td>
      <v-btn :icon="expandido ? 'mdi-chevron-up' : 'mdi-chevron-down'" variant="text" size="small"
        @click="expandido = !expandido"></v-btn>
    </td>
    <td colspan="2">{{ previsao.categoria.descricao }}</td>
    <template v-if="campoEdicao === 'total'">
      <td>
        <v-text-field v-model.number="valorEdicao" type="number" variant="underlined" density="compact"
          hide-details></v-text-field>
      </td>
      <td>
        <v-btn icon="mdi-check" variant="text" size="small" @click="salvarTotal"></v-btn>
        <v-btn icon="mdi-close" variant="text" size="small" @click="cancelarEdicao"></v-btn>
      </td>
    </template>
    <template v-else>
      <td>{{ formatarMoeda(totalContasPagar + previsao.valor) }}</td>
      <td>
        <v-btn icon="mdi-pencil" variant="text" size="small" @click="editarTotal"></v-btn>
      </td>
    </template>
  </tr>
  <template v-if="expandido">
    <tr>
      <th></th>
      <th>Descrição</th>
      <th>Data</th>
      <th>Valor</th>
      <th>Ações</th>
    </tr>
    <template v-for="contaPagar in contasPagar" :key="contaPagar.id">
      <item-conta-pagar :conta-pagar="contaPagar" />
    </template>
    <nova-conta-pagar :periodo="previsao.periodo" :categoria="previsao.categoria" />
    <!-- TODO: Adicionar uma linha para o saldo anterior para as categorias cumulativas -->
    <tr>
      <td></td>
      <td colspan=2>Extra</td>
      <template v-if="campoEdicao === 'extra'">
        <td>
          <v-text-field v-model.number="valorEdicao" type="number" variant="underlined" density="compact"
            hide-details></v-text-field>
        </td>
        <td>
          <v-btn icon="mdi-check" variant="text" size="small" @click="salvarExtra"></v-btn>
          <v-btn icon="mdi-close" variant="text" size="small" @click="cancelarEdicao"></v-btn>
        </td>
      </template>
      <template v-else>
        <td>{{ formatarMoeda(previsao.valor) }}</td>
        <td>
          <v-btn icon="mdi-pencil" variant="text" size="small" @click="editarExtra"></v-btn>
        </td>
      </template>
    </tr>
  </template>
</template>
