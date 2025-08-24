document.addEventListener('DOMContentLoaded', function() {
    const inicioSection = document.getElementById('inicio');
    const questionarioSection = document.getElementById('questionario');
    const resultadosSection = document.getElementById('resultados');
    const numQuestoesInput = document.getElementById('numQuestoes');
    const iniciarTesteButton = document.getElementById('iniciarTeste');
    const formularioRespostas = document.getElementById('formularioRespostas');
    const numeroQuestaoElement = document.getElementById('numeroQuestao');
    const enunciadoElement = document.getElementById('enunciado');
    const alternativaAElement = document.getElementById('alternativaA');
    const alternativaBElement = document.getElementById('alternativaB');
    const alternativaCElement = document.getElementById('alternativaC');
    const alternativaDElement = document.getElementById('alternativaD');
    const alternativaEElement = document.getElementById('alternativaE');
    const proximaQuestaoBtn = document.getElementById('proximaQuestaoBtn');
    const contadorElement = document.getElementById('contador');
    const listaResultados = document.getElementById('listaResultados');

    let todasQuestoes = [];
    let questoesSelecionadas = [];
    let numQuestoes = 0;
    let questaoAtual = 0;
    let respostasUsuario = [];
    let numAcertos = 0;

    // Função para embaralhar um array (algoritmo Fisher-Yates)
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    async function carregarQuestoes() {
        try {
            const response = await fetch('questoes.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            todasQuestoes = await response.json();
        } catch (error) {
            console.error('Erro ao carregar as questões:', error);
            alert('Erro fatal ao carregar o arquivo de questões. Verifique o console para detalhes.');
        }
    }

    iniciarTesteButton.addEventListener('click', async () => {
        numQuestoes = parseInt(numQuestoesInput.value);
        
        await carregarQuestoes();
        
        if (todasQuestoes.length === 0) return;
        
        if (isNaN(numQuestoes) || numQuestoes < 1 || numQuestoes > todasQuestoes.length) {
            alert(`Por favor, escolha um número de questões entre 1 e ${todasQuestoes.length}.`);
            return;
        }

        shuffleArray(todasQuestoes);
        questoesSelecionadas = todasQuestoes.slice(0, numQuestoes);

        inicioSection.style.display = 'none';
        questionarioSection.style.display = 'block';
        
        questaoAtual = 0;
        respostasUsuario = [];
        numAcertos = 0;
        
        gerarQuestao();
    });

    formularioRespostas.addEventListener('submit', function(event) {
        event.preventDefault();
        const respostaSelecionada = document.querySelector('input[name="resposta"]:checked');

        if (!respostaSelecionada) {
            alert('Por favor, selecione uma resposta.');
            return;
        }

        respostasUsuario.push(respostaSelecionada.value);

        if (respostaSelecionada.value === questoesSelecionadas[questaoAtual].respostaCorreta) {
            numAcertos++;
        }

        questaoAtual++;

        if (questaoAtual < numQuestoes) {
            gerarQuestao();
        } else {
            mostrarResultados();
        }
    });

    function gerarQuestao() {
        const questao = questoesSelecionadas[questaoAtual];
        
        numeroQuestaoElement.textContent = `Questão ${questaoAtual + 1}`;
        contadorElement.textContent = `Respondendo ${questaoAtual + 1} de ${numQuestoes}`;
        enunciadoElement.textContent = questao.enunciado;
        
        alternativaAElement.textContent = questao.alternativas.A.texto;
        alternativaBElement.textContent = questao.alternativas.B.texto;
        alternativaCElement.textContent = questao.alternativas.C.texto;
        alternativaDElement.textContent = questao.alternativas.D.texto;
        alternativaEElement.textContent = questao.alternativas.E.texto;

        formularioRespostas.reset();

        if (questaoAtual === numQuestoes - 1) {
            proximaQuestaoBtn.textContent = 'Finalizar Teste';
        } else {
            proximaQuestaoBtn.textContent = 'Próxima';
        }
    }

    function mostrarResultados() {
        questionarioSection.style.display = 'none';
        resultadosSection.style.display = 'block';
        listaResultados.innerHTML = '';

        // 1. Exibir Resumo do Desempenho
        const numErros = numQuestoes - numAcertos;
        const percentualAcerto = numQuestoes > 0 ? (numAcertos / numQuestoes) * 100 : 0;
        const resumoDiv = document.createElement('div');
        resumoDiv.classList.add('resumoResultados');
        resumoDiv.innerHTML = `<h3>Resumo do Desempenho</h3>
                               <p>Total de Questões: ${numQuestoes}</p>
                               <p>Respostas Corretas: ${numAcertos}</p>
                               <p>Respostas Incorretas: ${numErros}</p>
                               <p><b>Percentual de Acerto: ${percentualAcerto.toFixed(2)}%</b></p>`;
        listaResultados.appendChild(resumoDiv);

        // 2. Exibir Análise Detalhada de cada questão
        questoesSelecionadas.forEach((questao, i) => {
            const respostaUsuario = respostasUsuario[i];
            const respostaCorreta = questao.respostaCorreta;
            const acertou = (respostaUsuario === respostaCorreta);

            const resultadoDiv = document.createElement('div');
            resultadoDiv.classList.add('resultadoQuestao', acertou ? 'correto' : 'incorreto');
            
            // **ALTERAÇÃO AQUI: Adiciona a seção com a resposta do usuário e o gabarito**
            let resultadoHTML = `
                <p><strong>Questão ${i + 1} (${acertou ? 'Correta' : 'Incorreta'})</strong></p>
                <p>${questao.enunciado}</p>
                <div class="info-resposta">
                    <span>Sua Resposta: <strong>${respostaUsuario}</strong></span>
                    <span>Gabarito: <strong>${respostaCorreta}</strong></span>
                </div>
                <div class="analise-alternativas">
                    <h4>Análise das Alternativas:</h4>
                    <ul>
            `;
            
            for (const key in questao.alternativas) {
                const alternativa = questao.alternativas[key];
                const isCorrect = (key === respostaCorreta);
                const isUserChoice = (key === respostaUsuario);
                
                // Define a classe da borda para destacar a escolha do usuário ou a resposta correta se o usuário errou
                let liClasses = '';
                if (isUserChoice) {
                    liClasses = 'escolha-usuario';
                } else if (isCorrect) {
                    liClasses = 'alternativa-correta-marcada';
                }

                // **ALTERAÇÃO AQUI: Define a classe para a cor do texto**
                const textoClass = isCorrect ? 'texto-correto' : 'texto-incorreto';

                resultadoHTML += `<li class="${liClasses}">`;
                // **ALTERAÇÃO AQUI: Envolve o texto da alternativa em um span com a classe de cor**
                resultadoHTML += `<div class="alternativa-texto"><span class="${textoClass}">${key} - ${alternativa.texto}</span></div>`;

                if (isCorrect) {
                    resultadoHTML += `<div class="alternativa-explicacao"><strong>Justificativa (Correta):</strong> ${questao.justificativa}</div>`;
                } else {
                    resultadoHTML += `<div class="alternativa-explicacao"><strong>Explicação (Incorreta):</strong> ${alternativa.explicacao_incorreta}</div>`;
                }

                resultadoHTML += `</li>`;
            }

            resultadoHTML += `</ul></div>`;
            resultadoDiv.innerHTML = resultadoHTML;
            listaResultados.appendChild(resultadoDiv);
        });
    }
});