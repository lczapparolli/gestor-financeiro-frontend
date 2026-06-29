import { contaPagarService } from "@/api/contaPagarService";
import { contaService } from "@/api/contaService";
import { previsaoService } from "@/api/previsaoService";
import type { ContaComSaldo } from "@/types/conta";
import { converterComSaldoRaw, type ContaPagarComSaldo } from "@/types/contaPagar";
import type { PrevisaoComSaldo } from "@/types/previsao";
import { defineStore } from "pinia";

interface CacheContas {
  [periodo: string]: ContaComSaldo[];
}

interface CachePrevisoes {
  [periodo: string]: PrevisaoComSaldo[];
}

interface CacheContasPagar {
  [periodo: string]: ContaPagarComSaldo[];
}

export const useDashboardStore = defineStore("dashboard", {
  state: () => ({
    contas: {} as CacheContas,
    previsoes: {} as CachePrevisoes,
    contasPagar: {} as CacheContasPagar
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

    async carregarContasPagar(periodo: Date): Promise<void> {
      const chave = `${periodo.getFullYear()}-${periodo.getMonth() + 1}`;
      if (chave in this.contasPagar) {
        return;
      }

      const lista = await contaPagarService.listarComSaldo(periodo);
      this.contasPagar[chave] = lista.map(contaPagarRaw => converterComSaldoRaw(contaPagarRaw));
    },

    async carregarDados(periodo: Date): Promise<void> {
      await Promise.all([
        this.carregarContas(periodo),
        this.carregarPrevisoes(periodo),
        this.carregarContasPagar(periodo)
      ]);
    }
  }
});
