<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { Movimento } from '@/types/movimento';
import { formatarNumero, formatarData, formatarMoeda, parseNumber, parseData } from '@/util/formatUtil';
import { useContaStore } from '@/stores/contaStore';
import { useCategoriaStore } from '@/stores/categoriaStore';
import { useContaPagarStore } from '@/stores/contaPagarStore';

const contaStore = useContaStore();
const categoriaStore = useCategoriaStore();
const contaPagarStore = useContaPagarStore();

const props = defineProps<{
  movimento: Movimento,
}>();

const visivel = defineModel<boolean>();

const emit = defineEmits<{
  salvar: [Movimento],
}>();

watch(() => props.movimento, (novoMovimento: Movimento) => {
  descricao.value = novoMovimento.descricao;
  data.value = novoMovimento.data;
  valor.value = formatarNumero(novoMovimento.valor ?? 0);
  idConta.value = novoMovimento.conta?.id;
  idContaPagar.value = novoMovimento.contaPagar?.id;
  idCategoria.value = novoMovimento.categoria?.id;
});

const descricao = ref(props.movimento.descricao ?? '');
const data = ref<Date | undefined>(props.movimento.data);
const valor = ref(formatarNumero(props.movimento.valor ?? 0));
const idConta = ref(props.movimento.conta?.id);
const idContaPagar = ref(props.movimento.contaPagar?.id);
const idCategoria = ref(props.movimento.categoria?.id);

const isEdicao = computed(() => !!props.movimento?.id);

const edicaoData = computed({
  get() {
    if (!data.value) return '';
    const d = data.value;
    const ano = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  },
  set(novaData: string) {
    data.value = novaData ? new Date(`${novaData}T00:00:00`) : undefined;
  }
});

const contaPagarAlterada = (idSelecionado: number | null) => {
  if (!idSelecionado)
    return;

  idCategoria.value = contaPagarStore.contasPagar.find(cp => cp.id === idSelecionado)?.categoria.id;
}

const descricaoColada = (event: ClipboardEvent) => {
  const textoColado = event.clipboardData?.getData('text') || '';
  if (!textoColado.includes('\t'))
    return;

  event.preventDefault();

  const [_categoria, _descricao, _data, _valor, _conta] = textoColado.split('\t');

  const _descricaoTratada = _descricao?.trim().toLowerCase();
  const _categoriaTratada = _categoria?.trim().toLowerCase();
  const _contaTratada = _conta?.trim().toLowerCase();

  if (_categoria?.includes('Salário')) {
    descricao.value = _descricao === '' ? _categoria : _categoria + ' - ' + _descricao;
    idCategoria.value = categoriaStore.categorias.find(cat => cat.descricao.toLowerCase() === 'salários')?.id;
  } else {
    descricao.value = _descricao?.trim() ?? '';
    idCategoria.value = categoriaStore.categorias.find(cat => cat.descricao.toLowerCase() === _categoriaTratada)?.id;
  }

  idConta.value = contaStore.contasComCartoes.find(cc => cc.descricao.toLowerCase() === _contaTratada)?.id;
  idContaPagar.value = contaPagarStore.contasPagar.find(cp => cp.descricao.toLowerCase().includes(_descricaoTratada!.toLowerCase()))?.id;
  valor.value = _valor?.trim().replace('R$', '') ?? '';
  data.value = parseData(_data);
}

const cancelar = () => {
  visivel.value = false;
};

const salvar = () => {
  visivel.value = false;
  emit('salvar', {
    ...props.movimento,
    descricao: descricao.value,
    data: data.value!,
    valor: parseNumber(valor.value),
    conta: { ...props.movimento.conta, id: idConta.value },
    categoria: { ...props.movimento.categoria, id: idCategoria.value },
    contaPagar: { ...props.movimento.contaPagar, id: idContaPagar.value },
  })
};

</script>

<template>
  <v-dialog v-model="visivel" max-width="480" :fullscreen="false" scrollable>
    <v-card :title="isEdicao ? 'Editar movimento' : 'Novo movimento'">
      <template v-slot:prepend>
        <v-avatar color="primary">
          <v-icon :icon="isEdicao ? 'mdi-pencil' : 'mdi-plus'"></v-icon>
        </v-avatar>
      </template>

      <v-divider></v-divider>

      <v-card-text class="pa-5">
        <v-row density="comfortable">
          <v-col cols="12">
            <v-text-field v-model="descricao" label="Descrição" prepend-inner-icon="mdi-text-short" variant="outlined"
              density="comfortable" @paste="descricaoColada" clearable autofocus></v-text-field>
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="edicaoData" type="date" label="Data" prepend-inner-icon="mdi-calendar"
              variant="outlined" density="comfortable"></v-text-field>
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="valor" label="Valor (R$)" prepend-inner-icon="mdi-currency-brl" variant="outlined"
              density="comfortable" inputmode="decimal" reverse></v-text-field>
          </v-col>
          <v-col cols="12">
            <v-autocomplete v-model="idContaPagar" label="Conta a pagar" :items="contaPagarStore.contasPagar"
              item-title="descricao" item-value="id" variant="outlined" density="comfortable" clearable
              @update:model-value="contaPagarAlterada">
              <template v-slot:item="{ props, item }">
                <v-list-item v-bind="props" :title="item.descricao"
                  :subtitle="`${formatarMoeda(item.valor)} | Venc: ${formatarData(item.vencimento)}`">
                </v-list-item>
              </template>
            </v-autocomplete>
          </v-col>
          <v-col cols="12">
            <v-autocomplete v-model="idConta" label="Conta" :items="contaStore.contasComCartoes" item-title="descricao"
              item-value="id" variant="outlined" density="comfortable"></v-autocomplete>
          </v-col>
          <v-col cols="12">
            <v-autocomplete v-model="idCategoria" label="Categoria" :items="categoriaStore.categorias"
              item-title="descricao" item-value="id" variant="outlined" density="comfortable"></v-autocomplete>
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
