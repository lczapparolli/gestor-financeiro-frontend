<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { criarVazio, type Movimento } from '@/types/movimento';
import { useContaStore } from '@/stores/contaStore';
import { useCategoriaStore } from '@/stores/categoriaStore';
import { useMovimentoStore } from '@/stores/movimentoStore';
import { useContaPagarStore } from '@/stores/contaPagarStore';
import MovimentoForm from '@/components/movimento/MovimentoForm.vue';
import SeletorMes from '@/components/SeletorMes.vue';
import { formatarData, formatarMoeda } from '@/util/formatUtil';

const movimentoStore = useMovimentoStore();
const contaStore = useContaStore();
const categoriaStore = useCategoriaStore();
const contaPagarStore = useContaPagarStore();

const periodo = ref(new Date());
const exibirForm = ref<boolean>(false);
const pesquisa = ref<string>('');

const movimentoEdicao = ref<Movimento>(criarVazio(periodo.value));

const headers = [
  {
    title: '',
    key: 'data-table-expand',
    headerProps: {
      class: 'd-md-none d-table-cell'
    },
    cellProps: {
      class: 'd-md-none d-table-cell'
    }
  },
  {
    title: 'Descrição', key: 'descricao',
    headerProps: {
      class: 'd-table-cell'
    },
    cellProps: {
      class:
        'd-table-cell'
    }
  },
  {
    title: 'Data',
    key: 'data',
    value: (item: Movimento) => formatarData(item.data),
    sortRaw: (a: Movimento, b: Movimento) => b.data.getTime() - a.data.getTime(),
    headerProps: {
      class: 'd-none d-md-table-cell'
    },
    cellProps: {
      class: 'd-none d-md-table-cell'
    }
  },
  {
    title: 'Valor',
    key: 'valor',
    align: 'end' as const,
    value: (item: Movimento) => formatarMoeda(item.valor),
    sortRaw: (a: Movimento, b: Movimento) => b.valor - a.valor,
    headerProps: {
      class: 'd-none d-md-table-cell'
    },
    cellProps: {
      class: 'd-none d-md-table-cell'
    }

  },
  {
    title: 'Conta a Pagar',
    key: 'contaPagar.descricao',
    headerProps: {
      class: 'd-none d-md-table-cell'
    },
    cellProps: {
      class: 'd-none d-md-table-cell'
    }

  },
  {
    title: 'Categoria', key: 'categoria.descricao',
    headerProps: {
      class: 'd-none d-md-table-cell'
    },
    cellProps: {
      class: 'd-none d-md-table-cell'
    }

  },
  {
    title: 'Conta', key: 'conta.descricao',
    headerProps: {
      class: 'd-none d-md-table-cell'
    },
    cellProps: {
      class: 'd-none d-md-table-cell'
    }

  },
  {
    title: 'Ações', key: 'acoes', align: 'center' as const, sortable: false,
    headerProps: {
      class: 'd-none d-md-table-cell'
    },
    cellProps: {
      class: 'd-none d-md-table-cell'
    }

  },
];

const recarregarDados = () => {
  movimentoStore.carregarMovimentos(periodo.value);
  contaPagarStore.carregarContasPagar(periodo.value);
  movimentoEdicao.value.periodo = periodo.value;
}

const iniciarEdicao = (movimento: Movimento) => {
  movimentoEdicao.value = { ...movimento };
  exibirForm.value = true;
}

const iniciarInclusao = () => {
  movimentoEdicao.value = criarVazio(periodo.value);
  exibirForm.value = true;
}

const salvarMovimento = async (movimento: Movimento) => {
  try {
    if (movimento.id) {
      await movimentoStore.atualizarMovimento(movimento);
    } else {
      await movimentoStore.adicionarMovimento(movimento);
    }
    movimentoEdicao.value = criarVazio(periodo.value);
  } catch (error) {
    console.error(`Não foi possível incluir o movimento. Erro: ${error}`);
  }
}

const desativarMovimento = async (movimento: Movimento) => {
  try {
    await movimentoStore.desativarMovimento(movimento);
  } catch (error) {
    console.error(`Não foi possível excluir o movimento. Erro: ${error}`);
  }
}

onMounted(() => {
  movimentoStore.carregarMovimentos(periodo.value);
  contaPagarStore.carregarContasPagar(periodo.value);
  contaStore.carregarContasComCartoes();
  categoriaStore.carregarCategorias();
});

</script>

<template>
  <v-container fluid>
    <v-row align="center" class="mb-4 justify-center">
      <v-col cols="12" md="4">
        <seletor-mes v-model="periodo" subtitulo="Previsão e Contas a Pagar" @change="recarregarDados" />
      </v-col>
    </v-row>

    <v-card class="pa-4 mx-auto">
      <v-row class="pa-5">
        <v-col class="flex-grow-1">
          <v-text-field v-model="pesquisa" placeholder="Pesquisar" prepend-inner-icon="mdi-magnify" density="compact"
            variant="outlined" hide-details></v-text-field>
        </v-col>
        <v-col cols="12" md="auto" class="text-right">
          <v-btn prepend-icon="mdi-plus" text="Adicionar" variant="elevated" color="primary"
            @click="iniciarInclusao"></v-btn>
        </v-col>
      </v-row>
      <v-data-table :headers="headers" :items="movimentoStore.movimentos" :search="pesquisa" show-expand>
        <template v-slot:item.acoes="{ item }">
          <v-btn icon="mdi-pencil" variant="text" size="small" color="blue" class="mr-1"
            @click="iniciarEdicao(item)"></v-btn>
          <v-btn icon="mdi-trash-can" variant="text" size="small" color="error" class="mr-1"
            @click="desativarMovimento(item)"></v-btn>
        </template>
        <template v-slot:expanded="{ item }">
          <v-card variant="flat" color="grey-lighten-5" class="pa-2 border-top">
            <v-card-text class="pa-2">
              <v-row density="comfortable">

                <v-col cols="6" class="mb-2">
                  <div class="text-label-small font-weight-medium mb-1">
                    <v-icon size="x-small" color="grey-darken-1" class="mr-1">
                      mdi-calendar-month-outline
                    </v-icon>
                    Data
                  </div>
                  <div class="text-body-2 text-grey-darken-3">
                    {{ formatarData(item.data) }}
                  </div>
                </v-col>

                <v-col cols="6" class="mb-2">
                  <div class="text-label-small font-weight-medium mb-1">
                    Valor
                  </div>
                  <div class="text-body-2" :class="item.valor > 0 ? 'text-success' : 'text-error'">
                    {{ formatarMoeda(item.valor) }}
                  </div>
                </v-col>

                <v-col cols="6" class="mb-2">
                  <div class="text-label-small font-weight-medium mb-1">
                    Categoria
                  </div>
                  <div class="text-body-2 text-grey-darken-3">
                    {{ item.categoria?.descricao }}
                  </div>
                </v-col>

                <v-col cols="6" class="mb-2">
                  <div class="text-label-small font-weight-medium mb-1">
                    Conta
                  </div>
                  <div class="text-body-2 text-grey-darken-3">
                    {{ item.conta?.descricao }}
                  </div>
                </v-col>

                <v-col v-if="!!item.contaPagar?.id" cols="12" class="mb-2">
                  <div class="text-label-small font-weight-medium mb-1">
                    Conta a Pagar
                  </div>
                  <v-chip size="small" color="info" variant="tonal" prepend-icon="mdi-link-variant">
                    {{ item.contaPagar.descricao }}
                  </v-chip>
                </v-col>

              </v-row>
            </v-card-text>

            <v-divider></v-divider>

            <v-card-actions class="px-2 py-1 justify-end">
              <v-btn prepend-icon="mdi-pencil-outline" variant="text" size="small" color="primary"
                @click="iniciarEdicao(item)">
                Editar
              </v-btn>

              <v-btn prepend-icon="mdi-trash-can-outline" variant="text" size="small" color="error"
                @click="desativarMovimento(item)">
                Excluir
              </v-btn>
            </v-card-actions>
          </v-card>
        </template>

      </v-data-table>
    </v-card>
  </v-container>
  <movimento-form :movimento="movimentoEdicao" v-model="exibirForm" @salvar="salvarMovimento" />
</template>
