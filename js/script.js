// =================================
// TRAVELSMART - CONEXÃO COM A API
// =================================

const enderecoApi = "https://countries.dev/countries?fields=name,capital,region,population,flags,languages,alpha2Code,flag&sort=name";

const filtroContinente = document.querySelector("#filtro-continente");
const listaPaises = document.querySelector("#lista-paises");
const mensagemStatus = document.querySelector("#mensagem-status");
const botaoOrdenar = document.querySelector("#ordenar-populacao");
const formularioPesquisa = document.querySelector("#formulario-pesquisa");
const campoPesquisa = document.querySelector("#pesquisa-pais");

let todosOsPaises = [];
let paisesAtuais = [];
let paginaAtual = 1;

const paisesPorPagina = 12;

let ordemPopulacaoAtiva = false;

let paisesFavoritos = JSON.parse(
    localStorage.getItem("paisesFavoritos")
) || [];


// =================================
// TRADUZIR NOMES DOS PAÍSES
// =================================
function traduzirPais(nome) {

    const traducoes = {
        "Brazil": "Brasil",
        "United States": "Estados Unidos",
        "United Kingdom": "Reino Unido",
        "Germany": "Alemanha",
        "France": "França",
        "Spain": "Espanha",
        "Italy": "Itália",
        "Portugal": "Portugal",
        "Japan": "Japão",
        "China": "China",
        "South Korea": "Coreia do Sul",
        "Russia": "Rússia",
        "India": "Índia",
        "Australia": "Austrália",
        "Canada": "Canadá",
        "Mexico": "México",
        "Argentina": "Argentina",
        "Chile": "Chile",
        "Colombia": "Colômbia",
        "Peru": "Peru",
        "Afghanistan": "Afeganistão",
        "South Africa": "África do Sul",
        "Saudi Arabia": "Arábia Saudita",
        "Belgium": "Bélgica",
        "Bolivia": "Bolívia",
        "Cambodia": "Camboja",
        "Croatia": "Croácia",
        "Denmark": "Dinamarca",
        "Egypt": "Egito",
        "Finland": "Finlândia",
        "Greece": "Grécia",
        "Ireland": "Irlanda",
        "Morocco": "Marrocos",
        "Netherlands": "Países Baixos",
        "Norway": "Noruega",
        "Pakistan": "Paquistão",
        "Poland": "Polônia",
        "Sweden": "Suécia",
        "Switzerland": "Suíça",
        "Turkey": "Turquia",
        "Ukraine": "Ucrânia",
        "Venezuela": "Venezuela",
        "New Zealand": "Nova Zelândia"
    };

    return traducoes[nome] || nome;
}
// =================================
// CRIAR CARTÃO DE PAÍS
// =================================

function criarCartaoPais(pais) {

    const cartao = document.createElement("div");
    cartao.classList.add("cartao-pais");

    const nomePais = traduzirPais(pais.name);

    const populacao = Number(pais.population || 0);

    cartao.innerHTML = `
        <div class="conteudo-pais">

            <img
                class="bandeira-pais"
                src="${pais.flags?.svg || pais.flags?.png || ""}"
                alt="Bandeira de ${nomePais}"
            >

            <h3>${nomePais}</h3>

            <p>
                <strong>Capital:</strong>
                ${pais.capital || "Não informada"}
            </p>

            <p>
                <strong>Continente:</strong>
                ${pais.region || "Não informado"}
            </p>

            <p>
                <strong>População:</strong>
                ${populacao.toLocaleString("pt-BR")}
            </p>

        </div>

        <button
            class="botao-favorito"
            type="button"
            data-codigo="${pais.alpha2Code}"
        >
            ⭐ ${
                paisesFavoritos.includes(pais.alpha2Code)
                    ? "Remover dos favoritos"
                    : "Adicionar aos favoritos"
            }
        </button>
    `;

    return cartao;
}


// =================================
// ADICIONAR OU REMOVER FAVORITOS
// =================================

function alternarFavorito(codigoPais) {

    const indice = paisesFavoritos.indexOf(codigoPais);

    if (indice === -1) {

        paisesFavoritos.push(codigoPais);

    } else {

        paisesFavoritos.splice(indice, 1);

    }

    localStorage.setItem(
        "paisesFavoritos",
        JSON.stringify(paisesFavoritos)
    );
}


// =================================
// EXIBIR FAVORITOS
// =================================

function exibirFavoritos() {

    const listaFavoritos = document.querySelector("#lista-favoritos");

    listaFavoritos.innerHTML = "";

    if (paisesFavoritos.length === 0) {

        listaFavoritos.innerHTML =
            "<p class='mensagem-vazia'>Você ainda não adicionou favoritos.</p>";

        return;
    }

    const favoritos = todosOsPaises.filter(function(pais) {

        return paisesFavoritos.includes(pais.alpha2Code);

    });

    favoritos.forEach(function(pais) {

        const cartao = criarCartaoPais(pais);

        const botaoFavorito = cartao.querySelector(".botao-favorito");

        botaoFavorito.addEventListener("click", function() {

            alternarFavorito(pais.alpha2Code);

            exibirFavoritos();

            renderizarPagina();

        });

        listaFavoritos.appendChild(cartao);

    });
}


// =================================
// EXIBIR PAÍSES
// =================================

function exibirPaises(paises) {

    paisesAtuais = paises;

    paginaAtual = 1;

    renderizarPagina();

}


// =================================
// RENDERIZAR PÁGINA ATUAL
// =================================

function renderizarPagina() {

    listaPaises.innerHTML = "";

    if (paisesAtuais.length === 0) {

        listaPaises.innerHTML =
            "<p class='mensagem-vazia'>Nenhum país encontrado.</p>";

        atualizarBotoesPagina();

        return;
    }

    const inicio = (paginaAtual - 1) * paisesPorPagina;

    const fim = inicio + paisesPorPagina;

    const paisesDaPagina = paisesAtuais.slice(inicio, fim);

    paisesDaPagina.forEach(function(pais) {

        const cartao = criarCartaoPais(pais);

        const botaoFavorito = cartao.querySelector(".botao-favorito");

        botaoFavorito.addEventListener("click", function() {

            alternarFavorito(pais.alpha2Code);

            renderizarPagina();

            exibirFavoritos();

        });

        listaPaises.appendChild(cartao);

    });

    atualizarBotoesPagina();

}


// =================================
// PESQUISAR E FILTRAR PAÍSES
// =================================

function aplicarFiltros() {

    const termo = campoPesquisa.value.toLowerCase().trim();

    const continente = filtroContinente.value;

    const resultado = todosOsPaises.filter(function(pais) {

        const nomeOriginal = pais.name.toLowerCase();

        const nomeTraduzido = traduzirPais(pais.name).toLowerCase();

        const correspondeNome =
            nomeOriginal.includes(termo) ||
            nomeTraduzido.includes(termo);

        const correspondeContinente =
            continente === "" || pais.region === continente;

        return correspondeNome && correspondeContinente;

    });

    if (ordemPopulacaoAtiva) {

        resultado.sort(function(a, b) {

            return Number(b.population || 0) -
                   Number(a.population || 0);

        });

    }

    exibirPaises(resultado);

}


// =================================
// ORDENAR POR POPULAÇÃO
// =================================

function ordenarPorPopulacao() {

    ordemPopulacaoAtiva = true;

    aplicarFiltros();

}


// =================================
// ATUALIZAR BOTÕES DA PAGINAÇÃO
// =================================

function atualizarBotoesPagina() {

    const totalPaginas = Math.ceil(
        paisesAtuais.length / paisesPorPagina
    );

    document.querySelector("#numero-pagina").textContent =
        `Página ${paginaAtual} de ${totalPaginas}`;

    document.querySelector("#pagina-anterior").disabled =
        paginaAtual === 1;

    document.querySelector("#proxima-pagina").disabled =
        paginaAtual === totalPaginas || totalPaginas === 0;

}


// =================================
// LIMPAR FILTROS
// =================================

function limparFiltros() {

    campoPesquisa.value = "";

    filtroContinente.value = "";

    ordemPopulacaoAtiva = false;

    aplicarFiltros();

}


// =================================
// BUSCAR PAÍSES NA API
// =================================

async function buscarPaises() {

    mensagemStatus.textContent = "Carregando países...";

    try {

        const resposta = await fetch(enderecoApi);

        if (!resposta.ok) {

            throw new Error("Erro ao consultar a API.");

        }

        const dados = await resposta.json();

        todosOsPaises = dados;

        console.log("Países recebidos:", dados);

        exibirPaises(dados);

        exibirFavoritos();

        mensagemStatus.textContent =
            `${dados.length} países carregados com sucesso!`;

    } catch (erro) {

        mensagemStatus.textContent =
            "Não foi possível carregar os países.";

        console.error("Erro:", erro);

    }

}


// =================================
// EVENTOS DE PESQUISA E FILTRO
// =================================

formularioPesquisa.addEventListener("submit", function(event) {

    event.preventDefault();

    aplicarFiltros();

});

filtroContinente.addEventListener("change", function() {

    aplicarFiltros();

});


// =================================
// EVENTO DE ORDENAÇÃO
// =================================

botaoOrdenar.addEventListener("click", ordenarPorPopulacao);


// =================================
// EVENTO DA PÁGINA ANTERIOR
// =================================

document.querySelector("#pagina-anterior").addEventListener("click", function() {

    if (paginaAtual > 1) {

        paginaAtual--;

        renderizarPagina();

    }

});


// =================================
// EVENTO DA PRÓXIMA PÁGINA
// =================================

document.querySelector("#proxima-pagina").addEventListener("click", function() {

    const totalPaginas = Math.ceil(
        paisesAtuais.length / paisesPorPagina
    );

    if (paginaAtual < totalPaginas) {

        paginaAtual++;

        renderizarPagina();

    }

});


// =================================
// EVENTO DE LIMPAR FILTROS
// =================================

document.querySelector("#limpar-filtros").addEventListener(
    "click",
    limparFiltros
);

// =================================
// MODO CLARO E MODO ESCURO
// =================================

const botaoTema = document.querySelector("#botao-tema");

// Recupera o tema salvo
const temaSalvo = localStorage.getItem("tema");

if (temaSalvo === "escuro") {
    document.body.classList.add("tema-escuro");
    botaoTema.textContent = "☀️ Modo claro";
} else {
    botaoTema.textContent = "🌙 Modo escuro";
}

// Alterna os temas ao clicar
botaoTema.addEventListener("click", () => {
    document.body.classList.toggle("tema-escuro");

    const modoEscuro = document.body.classList.contains("tema-escuro");

    if (modoEscuro) {
        botaoTema.textContent = "☀️ Modo claro";
        localStorage.setItem("tema", "escuro");
    } else {
        botaoTema.textContent = "🌙 Modo escuro";
        localStorage.setItem("tema", "claro");
    }
});
// =================================
// INICIAR A BUSCA
// =================================

buscarPaises();