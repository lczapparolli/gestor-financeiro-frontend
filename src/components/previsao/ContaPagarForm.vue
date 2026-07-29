<script setup lang="ts">
import type { ContaPagar } from '@/types/contaPagar';
import { parseNumber, formatarNumero } from '@/util/formatUtil';
import { computed, ref } from 'vue';

const props = defineProps<{
  contaPagar: ContaPagar
}>();

const emit = defineEmits<{
  salvar: [ContaPagar],
}>();

const visivel = defineModel<boolean>();

const descricao = ref(props.contaPagar?.descricao ?? '');
const vencimento = ref(props.contaPagar?.vencimento);
const valor = ref(formatarNumero(props.contaPagar?.valor ?? 0));

const edicaoData = computed({
  get() {
    if (!vencimento.value) return '';
    const d = vencimento.value;
    const ano = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  },
  set(novaData: string) {
    vencimento.value = novaData ? new Date(`${novaData}T00:00:00`) : undefined;
  }
});

const isEdicao = computed(() => !!props.contaPagar?.id);

const salvar = () => {
  visivel.value = false;
  emit('salvar', {
    ...props.contaPagar,
    descricao: descricao.value,
    vencimento: vencimento.value,
    valor: parseNumber(valor.value)
  });
};

const cancelar = () => {
  visivel.value = false;
};
</script>

<template>
  <v-dialog v-model="visivel" max-width="480" :fullscreen="false" scrollable>
    <v-card :title="isEdicao ? 'Editar Conta a Pagar' : 'Nova Conta a Pagar'"
      :subtitle="contaPagar.categoria?.descricao">
      <template v-slot:prepend>
        <v-avatar color="primary">
          <v-icon :icon="isEdicao ? 'mdi-pencil' : 'mdi-plus'"></v-icon>
        </v-avatar>
      </template>

      <v-divider></v-divider>

      <!-- Campos -->
      <v-card-text class="pa-5">
        <v-row dense>
          <v-col cols="12">
            <v-text-field v-model="descricao" label="Descrição" prepend-inner-icon="mdi-text-short" variant="outlined"
              density="comfortable" clearable autofocus @keyup.enter="salvar"></v-text-field>
          </v-col>

          <v-col cols="12" sm="6">
            <v-text-field v-model="edicaoData" type="date" label="Vencimento" prepend-inner-icon="mdi-calendar"
              variant="outlined" density="comfortable" hint="Deixe em branco para previsão sem data"
              persistent-hint></v-text-field>
          </v-col>

          <v-col cols="12" sm="6">
            <v-text-field v-model="valor" label="Valor (R$)" prepend-inner-icon="mdi-currency-brl" variant="outlined"
              density="comfortable" inputmode="decimal" reverse @keyup.enter="salvar"></v-text-field>
          </v-col>
        </v-row>
      </v-card-text>

      <v-divider></v-divider>

      <!-- Ações -->
      <v-card-actions class="pa-4">
        <v-spacer></v-spacer>
        <v-btn variant="text" color="grey-darken-1" prepend-icon="mdi-close" @click="cancelar">
          Cancelar
        </v-btn>
        <v-btn variant="elevated" color="primary" prepend-icon="mdi-check" @click="salvar">
          {{ isEdicao ? 'Salvar' : 'Adicionar' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
