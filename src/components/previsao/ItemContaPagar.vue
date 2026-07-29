<script setup lang="ts">
import { useContaPagarStore } from '@/stores/contaPagarStore';
import { type ContaPagar } from '@/types/contaPagar';
import { formatarData, formatarMoeda } from '@/util/formatUtil';
import { ref } from 'vue';
import ContaPagarForm from './ContaPagarForm.vue';

const contaPagarStore = useContaPagarStore();

const props = defineProps<{
  contaPagar: ContaPagar;
}>();

const editando = ref(false);

const salvarContaPagar = async (contaAtualizada: ContaPagar) => {
  await contaPagarStore.atualizarContaPagar(contaAtualizada);
  editando.value = false;
};

const desativarContaPagar = () => {
  contaPagarStore.desativarContaPagar(props.contaPagar);
};
</script>

<template>
  <v-list-item class="py-2 px-3 px-md-4">
    <v-row>
      <!-- Descrição -->
      <v-col cols="8" md="5" class="d-flex align-center">
        <span class="text-subtitle-1 font-weight-medium text-truncate">{{ contaPagar.descricao }}</span>
      </v-col>

      <!-- Ações -->
      <v-col cols="4" md="2" class="d-flex justify-end align-center order-md-last">
        <v-btn icon="mdi-pencil" variant="text" size="small" color="blue" class="mr-1" @click="editando = true"></v-btn>
        <v-btn icon="mdi-trash-can" variant="text" size="small" color="error" class="mr-1"
          @click="desativarContaPagar"></v-btn>
      </v-col>

      <!-- Data (somente desktop) -->
      <v-col cols="6" md="3" class="d-flex align-center">
        <v-icon icon="mdi-calendar" size="small" color="grey-darken-1" class="mr-1" />
        <span class="text-body-2 text-grey-darken-2">
          {{ contaPagar.vencimento ? formatarData(contaPagar.vencimento) : 'Sem data' }}
        </span>
      </v-col>

      <!-- Valor -->
      <v-col cols="6" md="2" class="text-no-wrap text-right">
        <span class="text-subtitle-1 font-weight-bold">{{ formatarMoeda(contaPagar.valor) }}</span>
      </v-col>

    </v-row>
  </v-list-item>
  <v-divider />

  <conta-pagar-form :conta-pagar="contaPagar" @salvar="salvarContaPagar" v-model="editando" />
</template>

<style scoped></style>
