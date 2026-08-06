let movimentacoes = [];
let grafico;
let editando = null;

const formulario = document.getElementById("formulario");
const lista = document.getElementById("lista");
const saldo = document.getElementById("saldo");
const receitas = document.getElementById("receitas");
const despesas = document.getElementById("despesas");
const filtro = document.getElementById("filtro");

document.getElementById("data").valueAsDate = new Date();

formulario.addEventListener("submit", function(e) {
    e.preventDefault();

    const movimentacao = {
        tipo: tipo.value,
        categoria: categoria.value,
        valor: Number(valor.value),
        data: data.value,
        descricao: descricao.value
    };

    if (editando !== null) {
        movimentacoes[editando] = movimentacao;
        editando = null;
        formulario.querySelector("button").textContent = "Adicionar";
    } else {
        movimentacoes.push(movimentacao);
    }

    formulario.reset();
    document.getElementById("data").valueAsDate = new Date();

    atualizarTela();
});


filtro.addEventListener("change", atualizarLista);


function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}


function formatarData(data) {
    return data.split("-").reverse().join("/");
}


function atualizarTela() {
    atualizarResumo();
    atualizarLista();
    atualizarGrafico();
}


function atualizarResumo() {
    let totalReceitas = 0;
    let totalDespesas = 0;

    movimentacoes.forEach(item => {

        if (item.tipo === "receita") {
            totalReceitas += item.valor;
        } else {
            totalDespesas += item.valor;
        }

    });

    saldo.textContent = formatarMoeda(totalReceitas - totalDespesas);
    receitas.textContent = formatarMoeda(totalReceitas);
    despesas.textContent = formatarMoeda(totalDespesas);
}


function atualizarLista() {

    lista.innerHTML = "";

    let dados = movimentacoes;

    if (filtro.value !== "todos") {
        dados = movimentacoes.filter(item => item.tipo === filtro.value);
    }


    dados.forEach((item, index) => {

        let linha = document.createElement("tr");

        linha.innerHTML = `
            <td>${formatarData(item.data)}</td>
            <td>${item.descricao}</td>
            <td>${item.categoria}</td>
            <td class="${item.tipo}">${item.tipo}</td>
            <td>${formatarMoeda(item.valor)}</td>
            <td class="acoes">
                <button class="btn-editar" onclick="editarMovimentacao(${index})">
                    Editar
                </button>
                <button class="btn-excluir" onclick="excluirMovimentacao(${index})">
                    Excluir
                </button>
            </td>
        `;

        lista.appendChild(linha);

    });

}


function editarMovimentacao(index) {

    let item = movimentacoes[index];

    tipo.value = item.tipo;
    categoria.value = item.categoria;
    valor.value = item.valor;
    data.value = item.data;
    descricao.value = item.descricao;

    editando = index;

    formulario.querySelector("button").textContent = "Salvar";
}


function excluirMovimentacao(index) {

    if (confirm("Deseja excluir esta movimentação?")) {

        movimentacoes.splice(index, 1);
        atualizarTela();

    }

}


function atualizarGrafico(){

    let categorias = {};

    movimentacoes.forEach(item => {

        if(item.tipo === "despesa"){

            if(!categorias[item.categoria]){
                categorias[item.categoria] = 0;
            }

            categorias[item.categoria] += item.valor;
        }

    });


    let nomes = Object.keys(categorias);
    let valores = Object.values(categorias);


    if(grafico){
        grafico.destroy();
    }


    if(nomes.length === 0){
        return;
    }


    const contexto = document
        .getElementById("grafico")
        .getContext("2d");


    grafico = new Chart(contexto, {

        type: "pie",

        data: {

            labels: nomes,

            datasets: [{

                data: valores,

                backgroundColor: [
                    "#2563eb",
                    "#16a34a",
                    "#f59e0b",
                    "#dc2626",
                    "#9333ea",
                    "#0891b2",
                    "#db2777"
                ]

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    position: "bottom"

                }

            }

        }

    });

}

