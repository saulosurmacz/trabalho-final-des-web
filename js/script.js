
const form = document.getElementById("cadastro-tarefa");

let tarefaEditando = null;
let sequenciaVisualTarefas = [];

let quantitativoSituacoes = {
    "a-fazer": 0,
    "em-andamento": 0,
    "concluido": 0
};

let graficoKanban = null;



function obterTarefas() {
    return JSON.parse(localStorage.getItem("kanbanEstadoOperacional")) || [];
}



function cadastrarTarefa() {

    let listaTarefas = obterTarefas();


    if(tarefaEditando != null) {

        tarefaEditando.titulo = document.getElementById("titulo").value;
        tarefaEditando.descricao = document.getElementById("descricao").value;
        tarefaEditando.prioridade = document.getElementById("prioridade").value;
        tarefaEditando.prazo = document.getElementById("prazo").value;

        for(let i = 0; i < listaTarefas.length; i++) {

            if(listaTarefas[i].id == tarefaEditando.id) {
                listaTarefas[i] = tarefaEditando;
            }
        }

        localStorage.setItem("kanbanEstadoOperacional", JSON.stringify(listaTarefas));

        tarefaEditando = null;

        document.getElementById("btn-formulario").textContent = "Salvar";

        form.reset();

        sincronizarEstadoQuadro();

        return;
    }


    let registroTarefaKanban = {
        id: Date.now(),
        titulo: document.getElementById("titulo").value,
        descricao: document.getElementById("descricao").value,
        prioridade: document.getElementById("prioridade").value,
        prazo: document.getElementById("prazo").value,
        situacao: "a-fazer"
    };

    listaTarefas.push(registroTarefaKanban);

    localStorage.setItem("kanbanEstadoOperacional", JSON.stringify(listaTarefas));

    form.reset();

    sincronizarEstadoQuadro();
}



function editarTarefa(id) {

    let listaTarefas = obterTarefas();

    for(let i = 0; i < listaTarefas.length; i++) {

        if(listaTarefas[i].id == id) {

            tarefaEditando = listaTarefas[i];

            document.getElementById("titulo").value = tarefaEditando.titulo;
            document.getElementById("descricao").value = tarefaEditando.descricao;
            document.getElementById("prioridade").value = tarefaEditando.prioridade;
            document.getElementById("prazo").value = tarefaEditando.prazo;

            document.getElementById("btn-formulario").textContent = "Atualizar";
        }
    }
}


function criarElemento(tarefa) {

    let div = document.createElement("div");

    let titulo = document.createElement("h3");
    titulo.textContent = tarefa.titulo;

    let descricao = document.createElement("p");
    descricao.textContent = "Descrição: " + tarefa.descricao;

    let prioridade = document.createElement("p");

    if(tarefa.prioridade == 1) {

        prioridade.textContent = "Prioridade: Baixa";
        prioridade.style.color = "#3975d7";

    } else if(tarefa.prioridade == 2) {

        prioridade.textContent = "Prioridade: Média";
        prioridade.style.color = "#e99a32";

    } else {

        prioridade.textContent = "Prioridade: Alta";
        prioridade.style.color = "#dc4545";
    }

    let prazo = document.createElement("p");
    prazo.textContent = "Prazo: " + tarefa.prazo;


    let btnEditar = document.createElement("button");
    btnEditar.textContent = "Editar";

    btnEditar.addEventListener("click", () => {
        editarTarefa(tarefa.id);
    });


    let btnExcluir = document.createElement("button");
    btnExcluir.textContent = "Excluir";

    btnExcluir.addEventListener("click", () => {
        excluirTarefa(tarefa.id);
    });

    div.appendChild(titulo);
    div.appendChild(descricao);
    div.appendChild(prioridade);
    div.appendChild(prazo);
    div.appendChild(btnEditar);
    div.appendChild(btnExcluir);


    if(tarefa.situacao != "a-fazer") {

        let btnFazer = document.createElement("button");
        btnFazer.textContent = "A Fazer";

        btnFazer.addEventListener("click", () => {
            movimentarTarefa(tarefa.id, "a-fazer");
        });

        div.appendChild(btnFazer);
    }

    if(tarefa.situacao != "em-andamento") {

        let btnAndamento = document.createElement("button");
        btnAndamento.textContent = "Em andamento";

        btnAndamento.addEventListener("click", () => {
            movimentarTarefa(tarefa.id, "em-andamento");
        });

        div.appendChild(btnAndamento);
    }

    if(tarefa.situacao != "concluido") {

        let btnConcluido = document.createElement("button");
        btnConcluido.textContent = "Concluir";

        btnConcluido.addEventListener("click", () => {
            movimentarTarefa(tarefa.id, "concluido");
        });

        div.appendChild(btnConcluido);
    }

    return div;
}



function exibirTarefas() {

    let listaTarefas = obterTarefas();

    sequenciaVisualTarefas = listaTarefas;

    document.getElementById("a-fazer").innerHTML =
        '<h2>A Fazer (<span id="qtd-a-fazer">0</span>)</h2>';

    document.getElementById("em-andamento").innerHTML =
        '<h2>Em Andamento (<span id="qtd-em-andamento">0</span>)</h2>';

    document.getElementById("concluido").innerHTML =
        '<h2>Concluídas (<span id="qtd-concluido">0</span>)</h2>';

    for(let i = 0; i < sequenciaVisualTarefas.length; i++) {

        let tarefa = criarElemento(sequenciaVisualTarefas[i]);

        if(sequenciaVisualTarefas[i].situacao == "a-fazer") {

            document.getElementById("a-fazer").appendChild(tarefa);

        } else if(sequenciaVisualTarefas[i].situacao == "em-andamento") {

            document.getElementById("em-andamento").appendChild(tarefa);

        } else {

            document.getElementById("concluido").appendChild(tarefa);
        }
    }
}



function excluirTarefa(id) {


    if(confirm("Deseja realmente excluir esta tarefa?")) {

        let listaTarefas = obterTarefas();
        let novaLista = [];

        for(let i = 0; i < listaTarefas.length; i++) {

            if(listaTarefas[i].id != id) {
                novaLista.push(listaTarefas[i]);
            }
        }

        localStorage.setItem("kanbanEstadoOperacional", JSON.stringify(novaLista));

        sincronizarEstadoQuadro();
    }
}



function movimentarTarefa(id, novaSituacao) {

    let listaTarefas = obterTarefas();

    for(let i = 0; i < listaTarefas.length; i++) {

        if(listaTarefas[i].id == id) {
            listaTarefas[i].situacao = novaSituacao;
        }
    }

    localStorage.setItem("kanbanEstadoOperacional", JSON.stringify(listaTarefas));

    sincronizarEstadoQuadro();
}



function atualizarIndicadores() {

    let listaTarefas = obterTarefas();

    quantitativoSituacoes = {
        "a-fazer": 0,
        "em-andamento": 0,
        "concluido": 0
    };

    for(let i = 0; i < listaTarefas.length; i++) {

        if(listaTarefas[i].situacao == "a-fazer") {

            quantitativoSituacoes["a-fazer"]++;

        } else if(listaTarefas[i].situacao == "em-andamento") {

            quantitativoSituacoes["em-andamento"]++;

        } else if(listaTarefas[i].situacao == "concluido") {

            quantitativoSituacoes["concluido"]++;
        }
    }

    document.getElementById("qtd-a-fazer").textContent =
        quantitativoSituacoes["a-fazer"];

    document.getElementById("qtd-em-andamento").textContent =
        quantitativoSituacoes["em-andamento"];

    document.getElementById("qtd-concluido").textContent =
        quantitativoSituacoes["concluido"];
}



function atualizarDistribuicaoKanban() {

    let valores = [
        quantitativoSituacoes["a-fazer"],
        quantitativoSituacoes["em-andamento"],
        quantitativoSituacoes["concluido"]
    ];

    if(graficoKanban == null) {

        let contexto = document.getElementById("grafico-kanban");

        graficoKanban = new Chart(contexto, {

            type: "pie",

            data: {
                labels: ["A Fazer", "Em Andamento", "Concluídas"],

                datasets: [{
                    data: valores,

                    backgroundColor: [
                        "#3975d7",
                        "#e99a32",
                        "#38a169"
                    ]
                }]
            },

            options: {
                responsive: true,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        });

    } else {

        graficoKanban.data.datasets[0].data = valores;

        graficoKanban.update();
    }
}



function sincronizarEstadoQuadro() {

    exibirTarefas();

    atualizarIndicadores();

    atualizarDistribuicaoKanban();

}



form.addEventListener("submit", (e) => {

    e.preventDefault();

    cadastrarTarefa();
});



document.getElementById("btn-limpar").addEventListener("click", () => {

    if(confirm("Deseja excluir todas as tarefas?")) {

        localStorage.removeItem("kanbanEstadoOperacional");

        tarefaEditando = null;

        form.reset();

        document.getElementById("btn-formulario").textContent = "Salvar";

        sincronizarEstadoQuadro();
    }
});



sincronizarEstadoQuadro();
