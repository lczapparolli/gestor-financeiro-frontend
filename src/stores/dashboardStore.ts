import { contaService } from "@/api/contaService";
import type { ContaComSaldo } from "@/types/conta";
import { defineStore } from "pinia";

interface CacheContas {
  [periodo: string]: ContaComSaldo[];
}

export const useDashboardStore = defineStore("dashboard", {
  state: () => ({
    contas: {} as CacheContas
  }),
  actions: {
    async carregarDados(periodo: Date): Promise<void> {
      const chave = `${periodo.getFullYear()}-${periodo.getMonth() + 1}`;
      if (chave in this.contas) {
        return;
      }

      const lista = await contaService.listarComSaldo(periodo);
      this.contas[chave] = lista;
    }
  }
});
