<script setup lang="ts">
import { useContaPagarStore } from '@/stores/contaPagarStore';
import { type ContaPagar } from '@/types/contaPagar';
import { formatarData, formatarMoeda } from '@/util/formatUtil';
import { computed, ref } from 'vue';

const contaPagarStore = useContaPagarStore();

const props = defineProps<{
  contaPagar: ContaPagar
}>();

const editando = ref(false);
const valorEdicao = ref({} as ContaPagar);

const edicaoData = computed({
  get() {
    if (!valorEdicao.value || !valorEdicao.value.vencimento) {
      return '';
    }

    const ano = valorEdicao.value.vencimento.getFullYear();
    const mes = String(valorEdicao.value.vencimento.getMonth() + 1).padStart(2, '0');
    const dia = String(valorEdicao.value.vencimento.getDate()).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
  },

  set(novaData: string) {
    if (novaData) {
      valorEdicao.value.vencimento = new Date(`${novaData}T00:00:00`);
    } else {
      valorEdicao.value.vencimento = undefined;
    }
  }
})

const iniciarEdicao = () => {
  valorEdicao.value = { ...props.contaPagar };
  editando.value = true;
}

const cancelarEdicao = () => {
  editando.value = false;
}

const salvarContaPagar = async () => {
  await contaPagarStore.atualizarContaPagar(valorEdicao.value);
  cancelarEdicao();
}

const desativarContaPagar = () => {
  contaPagarStore.desativarContaPagar(props.contaPagar);
}
</script>

<template>
  <tr>
    <td></td>
    <template v-if="editando">
      <td>
        <v-text-field v-model="valorEdicao.descricao" variant="underlined" density="compact"
          hide-details></v-text-field>
      </td>
      <td>
        <v-text-field v-model.date="edicaoData" type="date" variant="underlined" density="compact"
          hide-details></v-text-field>
      </td>
      <td>
        <v-text-field v-model.number="valorEdicao.valor" type="number" variant="underlined" density="compact"
          hide-details></v-text-field>
      </td>
      <td>
        <v-btn icon="mdi-check" variant="text" size="small" @click="salvarContaPagar"></v-btn>
        <v-btn icon="mdi-close" variant="text" size="small" @click="cancelarEdicao"></v-btn>
      </td>
    </template>
    <template v-else>
      <td>{{ contaPagar.descricao }}</td>
      <td>{{ formatarData(contaPagar.vencimento) }}</td>
      <td>{{ formatarMoeda(contaPagar.valor) }}</td>
      <td>
        <v-btn icon="mdi-pencil" variant="text" size="small" @click="iniciarEdicao"></v-btn>
        <v-btn icon="mdi-trash-can" variant="text" size="small" @click="desativarContaPagar"></v-btn>
      </td>
    </template>
  </tr>
</template>
