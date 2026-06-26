import { contaService } from "@/api/contaService";
import { previsaoService } from "@/api/previsaoService";
import type { ContaComSaldo } from "@/types/conta";
import type { PrevisaoComSaldo } from "@/types/previsao";
import { defineStore } from "pinia";

interface CacheContas {
  [periodo: string]: ContaComSaldo[];
}

interface CachePrevisoes {
  [periodo: string]: PrevisaoComSaldo[];
}

export const useDashboardStore = defineStore("dashboard", {
  state: () => ({
    contas: {} as CacheContas,
    previsoes: {} as CachePrevisoes
  }),
  actions: {
    async carregarContas(periodo: Date): Promise<void> {
      const chave = `${periodo.getFullYear()}-${periodo.getMonth() + 1}`;
      if (chave in this.contas) {
        return;
      }

      const lista = await contaService.listarComSaldo(periodo);
      this.contas[chave] = lista;
    },

    async carregarPrevisoes(periodo: Date): Promise<void> {
      const chave = `${periodo.getFullYear()}-${periodo.getMonth() + 1}`;
      if (chave in this.previsoes) {
        return;
      }

      const lista = await previsaoService.listarComSaldo(periodo);
      this.previsoes[chave] = lista;
    },

    async carregarDados(periodo: Date): Promise<void> {
      await Promise.all([
        this.carregarContas(periodo),
        this.carregarPrevisoes(periodo)
      ]);
    }
  }
});
