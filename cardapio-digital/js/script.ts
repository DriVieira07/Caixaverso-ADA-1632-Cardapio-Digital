console.log("rodando...");
// =======================
// INTERFACE
// =======================
interface InfoProduto {
  readonly id: number;
  nome: string;
  descricao: string;
  imagem: string;
  categoria: string;

  getPreco(): number;
  calcularPrecoFinal(): number;
  gerarHtml(): string;
  toJSON(): any;
}

// =======================
// CLASSE BASE
// =======================
abstract class Produto implements InfoProduto {
  public readonly id: number;
  public nome: string;
  public descricao: string;
  private preco: number;
  public imagem: string;
  public categoria: string;

  constructor(
    id: number,
    nome: string,
    descricao: string,
    preco: number,
    imagem: string,
    categoria: string
  ) {
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
    this.preco = preco;
    this.imagem = imagem;
    this.categoria = categoria;
  }

  getPreco(): number {
    return this.preco;
  }

  abstract calcularPrecoFinal(): number;

  gerarHtml(): string {
    return `
      <div class="card-produto" data-id="${this.id}">
        <div class="acoes-card">
          <button class="btnEditar" title="Editar Produto" data-id="${this.id}"><i class="fa-solid fa-pencil"></i></button>
          <button class="btnExcluir" title="Excluir Produto" data-id="${this.id}"><i class="fa-solid fa-trash-can"></i></button>
          <button class="btnVenda" title="Registrar Venda" data-id="${this.id}"><i class="fa-solid fa-money-bill-1-wave"></i></button>
        </div>
        <img src="assets/images/${this.imagem}">
        <h3>${this.nome}</h3>
        <p>${this.descricao}</p>
        <span class="preco">R$ ${this.calcularPrecoFinal().toFixed(2)}</span>
      </div>
    `;
  }

  toJSON() {
    return {
      id: this.id,
      nome: this.nome,
      descricao: this.descricao,
      preco: this.preco,
      imagem: this.imagem,
      categoria: this.categoria,
    };
  }
}

// =======================
// HERANÇA
// =======================
class Burger extends Produto {
  calcularPrecoFinal(): number {
    return this.getPreco();
  }
}

class Fries extends Produto {
  calcularPrecoFinal(): number {
    return this.getPreco() * 1.05;
  }
}

class Drink extends Produto {
  calcularPrecoFinal(): number {
    return this.getPreco() * 1.15;
  }
}
// =======================
// VENDA
// =======================
class Venda {
  private itens: Produto[] = [];
  private total: number = 0;

  static faturamentoTotal: number = 0;

  adicionarItem(produto: Produto) {
    this.itens.push(produto);
    this.total += produto.calcularPrecoFinal();
  }

  finalizarVenda() {
    Venda.faturamentoTotal += this.total;
  }
}

// =======================
// CARDÁPIO
// =======================
class Cardapio {
  private produtos: Produto[] = [];

  private containerBurgers = document.getElementById("burgers-container") as HTMLElement;
  private containerFries = document.getElementById("fries-container") as HTMLElement;
  private containerDrinks = document.getElementById("drinks-container") as HTMLElement;

  adicionarProduto(produto: Produto) {
    this.produtos.push(produto);
    this.salvar();
    this.renderizar();
  }

  editarProduto(id: number, dados: any) {
    this.produtos = this.produtos.map(p => {
      if (p.id === id) {
        return this.criarProduto({
          ...p.toJSON(),
          ...dados,
          preco: dados.preco ?? p.getPreco()
        });
      }
      return p;
    });

    this.salvar();
    this.renderizar();
  }

  excluirProdutos(id: number) {
    this.produtos = this.produtos.filter(p => p.id !== id);
    this.salvar();
    this.renderizar();
  }

  gerarNovoId(): number {
    return this.produtos.length
      ? Math.max(...this.produtos.map(p => p.id)) + 1
      : 1;
  }

  private salvar() {
    localStorage.setItem("cardapio", JSON.stringify(this.produtos.map(p => p.toJSON())));
  }

  carregar() {
    const dados = localStorage.getItem("cardapio");
    if (!dados) return;

    const lista = JSON.parse(dados);
    this.produtos = lista.map((p: any) => this.criarProduto(p));
    this.renderizar();
  }

  private criarProduto(d: any): Produto {
    switch (d.categoria) {
      case "burgers": return new Burger(d.id, d.nome, d.descricao, d.preco, d.imagem, d.categoria);
      case "fries": return new Fries(d.id, d.nome, d.descricao, d.preco, d.imagem, d.categoria);
      case "drinks": return new Drink(d.id, d.nome, d.descricao, d.preco, d.imagem, d.categoria);
      default: throw new Error("Categoria inválida");
    }
  }

  renderizar() {
    this.containerBurgers.innerHTML = "";
    this.containerFries.innerHTML = "";
    this.containerDrinks.innerHTML = "";

    this.produtos.forEach(p => {
      if (p.categoria === "burgers") this.containerBurgers.innerHTML += p.gerarHtml();
      if (p.categoria === "fries") this.containerFries.innerHTML += p.gerarHtml();
      if (p.categoria === "drinks") this.containerDrinks.innerHTML += p.gerarHtml();
    });
  }

  getProdutos() {
    return this.produtos;
  }
}
// =======================
// APP
// =======================
document.addEventListener("DOMContentLoaded", () => {

  const cardapio = new Cardapio();
  cardapio.carregar();

  const modal = document.getElementById("modalProduto") as HTMLElement;
  const btnAdd = document.getElementById("btnAdicionar") as HTMLElement;
  const btnClose = document.getElementById("fecharModal") as HTMLElement;
  const btnCancel = document.getElementById("cancelarModal") as HTMLElement;

  const form = document.getElementById("formProduto") as HTMLFormElement;

  const inputId = document.getElementById("produtoId") as HTMLInputElement;
  const nome = document.getElementById("nomeProduto") as HTMLInputElement;
  const descricao = document.getElementById("descricaoProduto") as HTMLInputElement;
  const preco = document.getElementById("precoProduto") as HTMLInputElement;
  const categoria = document.getElementById("categoriaProduto") as HTMLSelectElement;
  const imagem = document.getElementById("imagemProduto") as HTMLInputElement;

  // =======================
  // MÁSCARA REAL (R$)
  // =======================
  function formatarMoeda(valor: string): string {
    const numero = Number(valor.replace(/\D/g, "")) / 100;
    return numero.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  preco.addEventListener("input", () => {
    preco.value = formatarMoeda(preco.value);
  });

  function obterValorNumerico(): number {
    return Number(preco.value.replace(/\D/g, "")) / 100;
  }

  function abrir() {
    modal.classList.remove("hidden");
  }

  function fechar() {
    modal.classList.add("hidden");
  }

  btnAdd.onclick = () => {
    form.reset();
    inputId.value = "";
    abrir();
  };

  btnClose.onclick = fechar;
  btnCancel.onclick = fechar;

  form.onsubmit = (e) => {
    e.preventDefault();

    const id = inputId.value ? Number(inputId.value) : null;

    const dados = {
      nome: nome.value,
      descricao: descricao.value,
      preco: obterValorNumerico(),
      categoria: categoria.value,
      imagem: imagem.value
    };

    if (!dados.nome || !dados.descricao || !dados.preco || !dados.imagem) {
      alert("Preencha corretamente");
      return;
    }

    if (id) {
      cardapio.editarProduto(id, dados);
    } else {
      const novo = (cardapio as any)["criarProduto"]({
        id: cardapio.gerarNovoId(),
        ...dados
      });
      cardapio.adicionarProduto(novo);
    }

    fechar();
  };

  document.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;

    const btnEditar = target.closest(".btnEditar") as HTMLElement;
    const btnExcluir = target.closest(".btnExcluir") as HTMLElement;
    const btnVenda = target.closest(".btnVenda") as HTMLElement;

    if (btnEditar) {
      const id = Number(btnEditar.dataset.id);
      const p = cardapio.getProdutos().find(p => p.id === id);

      if (!p) return;

      inputId.value = String(p.id);
      nome.value = p.nome;
      descricao.value = p.descricao;
      preco.value = formatarMoeda(String(p.getPreco() * 100));
      categoria.value = p.categoria;
      imagem.value = p.imagem;

      abrir();
    }

    if (btnExcluir) {
      const id = Number(btnExcluir.dataset.id);
      if (confirm("Excluir produto?")) {
        cardapio.excluirProdutos(id);
      }
    }

    if (btnVenda) {
      const id = Number(btnVenda.dataset.id);
      const p = cardapio.getProdutos().find(p => p.id === id);

      if (!p) return;

      const venda = new Venda();
      venda.adicionarItem(p);
      venda.finalizarVenda();

      const el = document.getElementById("faturamentoTotal");
      if (el) el.textContent = "R$ " + Venda.faturamentoTotal.toFixed(2);
    }
  });
});