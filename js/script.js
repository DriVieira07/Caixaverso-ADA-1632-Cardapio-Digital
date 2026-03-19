class Produto {
  constructor(id, nome, descricao, preco, imagem, categoria) {
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
    this.preco = preco;
    this.imagem = imagem;
    this.categoria = categoria;
  }

  // formatação de preço
  formatarPreco() {
    return this.preco.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  // gerar dados do cardápio
  gerarHtml() {
    return `
        <div class="card-produto" data-id="${this.id}">
          <div class="acoes-card">
            <button type="button" id="btnEditar" class="btnEditar" data-id="${this.id}" title="Editar Produto">
              <i class="fa-solid fa-pencil"></i>
            </button>
            <button type="button" id="btnExcluir" class="btnExcluir" data-id="${this.id}" title="Excluir Produto">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
          <img src="assets/images/${this.imagem}" alt="${this.nome}">
          <h3>${this.nome}</h3>
          <p>${this.descricao}</p>
          <span class="preco">${this.formatarPreco()}</span>
        </div>
    `;
  }
}

class Cardapio {
  constructor() {
    this.produtos = [];
    this.containerBurgers = document.getElementById("burgers-container");
    this.containerFries = document.getElementById("fries-container");
    this.containerDrinks = document.getElementById("drinks-container");
  }

  adicionarProduto(produto) {
    this.produtos.push(produto);
    this.salvarNoLocalStorage();
    this.renderizar();
  }

  editarProduto(id, novosDados) {
    this.produtos = this.produtos.map((produto) => {
      if (produto.id === id) {
        return new Produto(
          id,
          novosDados.nome ?? produto.nome,
          novosDados.descricao ?? produto.descricao,
          novosDados.preco ?? produto.preco,
          novosDados.imagem ?? produto.imagem,
          novosDados.categoria ?? produto.categoria,
        );
      }
      return produto;
    });

    this.salvarNoLocalStorage();
    this.renderizar();
  }

  excluirProdutos(id) {
    this.produtos = this.produtos.filter((produto) => produto.id !== id); //mantém apenas os produtos com id diferente do recebido
    this.salvarNoLocalStorage();
    this.renderizar();
  }

  gerarNovoId() {
    //criar um id único para cada produto
    if (this.produtos.length === 0) {
      return 1;
    }
    const ids = this.produtos.map((produto) => produto.id); // vai percorrer a lista e retonar só com ids
    return Math.max(...ids) + 1; //pega o maior e soma 1 pra criar o proximo
  }

  renderizar() {
    this.containerBurgers.innerHTML = "";
    this.containerFries.innerHTML = "";
    this.containerDrinks.innerHTML = "";

    this.produtos.forEach((produto) => {
      if (produto.categoria === "burgers") {
        this.containerBurgers.innerHTML += produto.gerarHtml();
      } else if (produto.categoria === "fries") {
        this.containerFries.innerHTML += produto.gerarHtml();
      } else if (produto.categoria === "drinks") {
        this.containerDrinks.innerHTML += produto.gerarHtml();
      }
    });
  }

  salvarNoLocalStorage() {
    localStorage.setItem("cardapio", JSON.stringify(this.produtos));
  }

  carregarDoLocalStorage() {
    const produtosSalvos = localStorage.getItem("cardapio");

    if (produtosSalvos) {
      let listaProdutos = JSON.parse(produtosSalvos);

      this.produtos = listaProdutos.map((produto) => {
        return new Produto(
          produto.id,
          produto.nome,
          produto.descricao,
          produto.preco,
          produto.imagem,
          produto.categoria,
        );
      });

      this.renderizar();
    }
  }

  carregarProdutos() {
    if (localStorage.getItem("cardapio")) {
      this.carregarDoLocalStorage();
      return;
    }

    this.produtos = [
      // new Produto(
      //   1,
      //   "Mega Burger",
      //   "Pão de brioche, hamburguer de picanha 200gr, alface e tomate, molho especial e cheddar",
      //   49.9,
      //   "burger-mega.png",
      //   "burgers",
      // ),
      // new Produto(
      //   2,
      //   "Cheese Burger",
      //   "Pão de brioche, hamburguer 150gr, alface e tomate, queijo prato e molho especial",
      //   39.9,
      //   "burger-cheese.png",
      //   "burgers",
      // ),
      // new Produto(
      //   3,
      //   "BBQ Burger",
      //   "Pão de brioche, hamburguer 200gr, bacon, queijo prato alface e tomate e molho BBQ",
      //   59.9,
      //   "burger-bbq.png",
      //   "burgers",
      // ),
      // new Produto(
      //   4,
      //   "Batata Crocrante",
      //   "Porção de batata frita crocante com ketchup",
      //   19.9,
      //   "fries.png",
      //   "fries",
      // ),
      // new Produto(
      //    5,
      //     "Refrigerante",
      //     "Copo de refrigerante com gelo",
      //     8.9,
      //     "drink-soda.png",
      //     "drinks",
      // ),
    ];
    this.salvarNoLocalStorage();
    this.renderizar();
  }
}

const cardapio = new Cardapio();
cardapio.carregarProdutos();

//***/ MODAL DE CADASTRO /***/

//  - ADICIONAR PRODUTOS
const modalProduto = document.getElementById("modalProduto");
const btnAdicionar = document.getElementById("btnAdicionar");
const btnFecharModal = document.getElementById("fecharModal");
const btnCancelarModal = document.getElementById("cancelarModal");
const tituloModal = document.getElementById("tituloModal");
const formProduto = document.getElementById("formProduto");

const inputId = document.getElementById("produtoId");
const inputNome = document.getElementById("nomeProduto");
const inputDescricao = document.getElementById("descricaoProduto");
const inputPreco = document.getElementById("precoProduto");
const inputCategoria = document.getElementById("categoriaProduto");
const inputImagem = document.getElementById("imagemProduto");

function abrirModalAdicionar() {
  tituloModal.textContent = "Adicionar Produto";
  formProduto.reset();
  inputId.value = "";
  modalProduto.classList.remove("hidden");
}

function fecharModal() {
  modalProduto.classList.add("hidden");
}

btnAdicionar.addEventListener("click", abrirModalAdicionar);
btnFecharModal.addEventListener("click", fecharModal);
btnCancelarModal.addEventListener("click", fecharModal);

formProduto.addEventListener("submit", (event) => {
  event.preventDefault();

  const id = inputId.value;
  const nome = inputNome.value.trim();
  const descricao = inputDescricao.value.trim();
  const preco = Number(inputPreco.value);
  const categoria = inputCategoria.value;
  const imagem = inputImagem.value.trim();

  if (!nome || !descricao || Number.isNaN(preco) || !categoria || !imagem) {
    alert("Preencha todos os campos corretamente.");
    return;
  }

  if (id) {
    cardapio.editarProduto(Number(id), {
      //se for editar
      nome,
      descricao,
      preco,
      categoria,
      imagem,
    });
  } else {
    const novoProduto = new Produto( //se for adicionar
      cardapio.gerarNovoId(),
      nome,
      descricao,
      preco,
      imagem,
      categoria,
    );

    cardapio.adicionarProduto(novoProduto);
  }

  fecharModal();
});

// EDITAR PRODUTOS
document.addEventListener("click", (event) => {
  const btnEditar = event.target.closest(".btnEditar");

  if (btnEditar) {
    const id = btnEditar.dataset.id;
    abrirModalEditar(Number(id));
  }
});

//EXCLUIR PRODUTOS

document.addEventListener("click", (event) => {
  const btnExcluir = event.target.closest(".btnExcluir");

  if (btnExcluir) {
    const id = Number(btnExcluir.dataset.id);

    const confirmarExclusao = confirm("Deseja realmente excluir este produto?");

    if (confirmarExclusao) {
      cardapio.excluirProdutos(id);
    }
  }
});

function abrirModalEditar(id) {
  const produto = cardapio.produtos.find((p) => p.id === id);

  if (!produto) return;

  tituloModal.textContent = "Editar Produto";

  inputId.value = produto.id;
  inputNome.value = produto.nome;
  inputDescricao.value = produto.descricao;
  inputPreco.value = produto.preco;
  inputCategoria.value = produto.categoria;
  inputImagem.value = produto.imagem;

  modalProduto.classList.remove("hidden");
}
