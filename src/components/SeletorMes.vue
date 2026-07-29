<script setup lang="ts">
import { computed } from 'vue';

const periodo = defineModel<Date>({ required: true });

defineProps<{
  subtitulo?: string;
}>();

const emit = defineEmits<{
  (e: 'change', novoPeriodo: Date): void;
}>();

const nomeMesAtual = computed(() => periodo.value.toLocaleString('pt-BR', { month: 'long' }));
const anoAtual = computed(() => periodo.value.getFullYear());

const alterarMes = (delta: number) => {
  const novoPeriodo = new Date(periodo.value);
  novoPeriodo.setMonth(novoPeriodo.getMonth() + delta);
  periodo.value = novoPeriodo;
  emit('change', novoPeriodo);
};
</script>

<template>
  <v-card class="pa-2 px-4" elevation="1">
    <v-row align="center" justify="center" no-gutters>
      <!-- Botão Mês Anterior -->
      <v-col cols="6" sm="auto" class="d-flex justify-start justify-sm-center order-1">
        <v-btn icon="mdi-chevron-left" variant="text" @click="alterarMes(-1)"></v-btn>
      </v-col>

      <!-- Botão Próximo Mês -->
      <v-col cols="6" sm="auto" class="d-flex justify-end justify-sm-center order-2 order-sm-3">
        <v-btn icon="mdi-chevron-right" variant="text" @click="alterarMes(1)"></v-btn>
      </v-col>

      <!-- Texto Mês/Ano e Subtítulo -->
      <v-col cols="12" sm="auto" class="text-center px-sm-4 mt-2 mt-sm-0 order-3 order-sm-2">
        <div class="text-h6 font-weight-bold text-capitalize">
          <span>{{ nomeMesAtual }} / {{ anoAtual }}</span>
        </div>
        <div v-if="subtitulo" class="text-caption text-medium-emphasis">{{ subtitulo }}</div>
      </v-col>
    </v-row>
  </v-card>
</template>
