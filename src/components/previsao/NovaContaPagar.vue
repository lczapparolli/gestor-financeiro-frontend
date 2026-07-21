<script setup lang="ts">
import { useContaPagarStore } from '@/stores/contaPagarStore';
import type { Categoria } from '@/types/categoria';
import { computed, ref } from 'vue';

const contaPagarStore = useContaPagarStore();

const props = defineProps<{
  periodo: Date,
  categoria: Categoria
}>();

const vencimento = ref<Date | undefined>(undefined);
const valor = ref<number | undefined>(undefined);
const descricao = ref<string>('');

const edicaoData = computed({
  get() {
    if (!vencimento.value) {
      return '';
    }

    const ano = vencimento.value.getFullYear();
    const mes = String(vencimento.value.getMonth() + 1).padStart(2, '0');
    const dia = String(vencimento.value.getDate()).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
  },

  set(novaData: string) {
    if (novaData) {
      vencimento.value = new Date(`${novaData}T00:00:00`);
    } else {
      vencimento.value = undefined;
    }
  }
})

const salvarContaPagar = async () => {
  await contaPagarStore.adicionarContaPagar({
    valor: valor.value ?? 0,
    descricao: descricao.value,
    vencimento: vencimento.value,
    periodo: props.periodo,
    categoria: props.categoria
  });
  limparCampos();
}

const limparCampos = () => {
  valor.value = undefined;
  descricao.value = '';
  vencimento.value = undefined;
}
</script>

<template>
  <tr>
    <td></td>
    <td>
      <v-text-field v-model="descricao" variant="underlined" density="compact" hide-details></v-text-field>
    </td>
    <td>
      <v-text-field v-model.date="edicaoData" type="date" variant="underlined" density="compact"
        hide-details></v-text-field>
    </td>
    <td>
      <v-text-field v-model.number="valor" type="number" variant="underlined" density="compact"
        hide-details></v-text-field>
    </td>
    <td>
      <v-btn icon="mdi-check" variant="text" size="small" @click="salvarContaPagar"></v-btn>
    </td>
  </tr>
</template>
