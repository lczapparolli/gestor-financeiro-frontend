import type { Conta, ContaComSaldo } from "@/types/conta";

const API_URL = "/api/conta"

export const contaService = {
  async adicionar(conta: Conta): Promise<Conta> {
    const resposta = await fetch(`${API_URL}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(conta)
    });
    return await resposta.json();
  },

  async listar(incluirCartoes: boolean): Promise<Conta[]> {
    const resposta = await fetch(`${API_URL}?incluirCartoes=${incluirCartoes ? 'true' : 'false'}`, {
      method: "GET"
    });

    return await resposta.json();
  },

  async atualizar(conta: Conta): Promise<Conta> {
    const resposta = await fetch(`${API_URL}/${conta.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(conta)
    });

    return await resposta.json();
  },

  async desativar(idConta: number): Promise<void> {
    await fetch(`${API_URL}/${idConta}`, {
      method: "DELETE"
    });
  },

  async listarComSaldo(periodo: Date): Promise<ContaComSaldo[]> {
    const parametros = new URLSearchParams({
      ano: `${periodo.getFullYear()}`,
      mes: `${periodo.getMonth() + 1}`
    });

    const resposta = await fetch(`${API_URL}/saldo?${parametros.toString()}`, {
      method: "GET"
    });
    return await resposta.json();
  },

};
