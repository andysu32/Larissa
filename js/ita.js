(function () {
    var KEY = "ita-trilha-v1";
    var boxes = Array.prototype.slice.call(document.querySelectorAll("[data-passo]"));
    var saida = document.querySelector("[data-progresso]");
    var limpar = document.querySelector("[data-limpar]");

    function ler() {
        try {
            return JSON.parse(localStorage.getItem(KEY) || "{}");
        } catch (erro) {
            return {};
        }
    }

    function mostrar() {
        var ligados = boxes.filter(function (box) { return box.checked; }).length;
        if (saida) {
            saida.textContent = ligados + " de " + boxes.length + " passos marcados neste navegador.";
        }
    }

    function gravar() {
        var proximo = {};
        boxes.forEach(function (box) {
            proximo[box.getAttribute("data-passo")] = box.checked;
        });
        try {
            localStorage.setItem(KEY, JSON.stringify(proximo));
        } catch (erro) {
            if (saida) saida.textContent = "As marcas ficam só nesta visita: o navegador bloqueou a gravação.";
            return;
        }
        mostrar();
    }

    var salvas = ler();
    boxes.forEach(function (box) {
        box.checked = Boolean(salvas[box.getAttribute("data-passo")]);
        box.addEventListener("change", gravar);
    });
    mostrar();

    if (limpar) {
        limpar.addEventListener("click", function () {
            boxes.forEach(function (box) { box.checked = false; });
            gravar();
        });
    }

    var form = document.querySelector("[data-regua]");
    var resultado = document.querySelector("[data-regua-saida]");
    if (!form || !resultado) return;

    function numero(nome, inteiro) {
        var campo = form.elements[nome];
        if (!campo || String(campo.value).trim() === "") return null;
        var valor = Number(String(campo.value).replace(",", "."));
        var minimo = Number(campo.min);
        var maximo = Number(campo.max);
        if (!Number.isFinite(valor) || valor < minimo || valor > maximo) return null;
        if (inteiro && !Number.isInteger(valor)) return null;
        return valor;
    }

    function casas(valor) {
        return valor.toFixed(4).replace(".", ",");
    }

    form.addEventListener("submit", function (evento) {
        evento.preventDefault();
        var mat = numero("mat", true);
        var fis = numero("fis", true);
        var qui = numero("qui", true);
        var ing = numero("ing", true);
        var discMat = numero("dmat", false);
        var discFis = numero("dfis", false);
        var discQui = numero("dqui", false);
        var port = numero("port", true);
        var red = numero("red", false);
        var campos = [mat, fis, qui, ing, discMat, discFis, discQui, port, red];
        if (campos.some(function (valor) { return valor === null; })) {
            resultado.className = "saida bad";
            resultado.innerHTML = "<p><strong>Preencha cada campo dentro do limite.</strong> Acertos da 1ª fase vão de 0 a 12. Notas discursivas e a redação vão de 0 a 10. Português objetivo vai de 0 a 15.</p>";
            return;
        }

        var motivos1 = [];
        if (mat < 5) motivos1.push("Matemática da 1ª fase ficou abaixo de 5 acertos em 12.");
        if (fis < 5) motivos1.push("Física da 1ª fase ficou abaixo de 5 acertos em 12.");
        if (qui < 5) motivos1.push("Química da 1ª fase ficou abaixo de 5 acertos em 12.");
        if (ing < 5) motivos1.push("Inglês ficou abaixo de 5 acertos em 12. A nota não entra na média e, mesmo assim, menos de 5 elimina.");
        var media1 = ((mat + fis + qui) / 36) * 10;
        if (media1 < 5) motivos1.push("A média da 1ª fase ficou em " + casas(media1) + ". O piso do edital 2027 é 5,0000.");

        var objetiva = (port / 15) * 10;
        var mediaPort = (objetiva + red) / 2;
        var motivos2 = [];
        if (discMat < 4) motivos2.push("Matemática discursiva abaixo de 4,00.");
        if (discFis < 4) motivos2.push("Física discursiva abaixo de 4,00.");
        if (discQui < 4) motivos2.push("Química discursiva abaixo de 4,00.");
        if (port <= 5) motivos2.push("Português objetivo com 5 acertos ou menos elimina. O piso é 6 de 15.");
        if (red < 4) motivos2.push("Redação abaixo de 4,00 elimina.");
        if (mediaPort < 4) motivos2.push("A média de Português, entre a objetiva e a redação, ficou abaixo de 4,00.");
        var mediaGeral = 0.2 * (media1 + discMat + discFis + discQui + mediaPort);
        if (mediaGeral < 5) motivos2.push("A média geral ficou em " + casas(mediaGeral) + ". O piso é 5,0000.");

        var fase1ok = motivos1.length === 0;
        var fase2ok = motivos2.length === 0;
        resultado.className = "saida " + (fase1ok && fase2ok ? "good" : "bad");
        var html = "";
        html += "<p><strong>1ª fase: " + (fase1ok ? "piso do edital 2027 atingido." : "piso do edital 2027 não atingido.") + "</strong> Média " + casas(media1) + ", calculada só com Matemática, Física e Química (" + (mat + fis + qui) + " acertos em 36).</p>";
        html += "<p><strong>2ª fase: " + (fase2ok ? "piso do edital 2027 atingido." : "piso do edital 2027 não atingido.") + "</strong> Português " + casas(mediaPort) + " (objetiva " + casas(objetiva) + " e redação " + casas(red) + "). Média geral " + casas(mediaGeral) + ".</p>";
        if (!fase1ok || !fase2ok) {
            html += "<ul class=\"remember\">" + motivos1.concat(motivos2).map(function (item) {
                return "<li>" + item + "</li>";
            }).join("") + "</ul>";
        }
        html += "<p>No edital 2027, passar do piso ainda deixava a vaga dependente da classificação: 490 na ampla concorrência, 175 entre pretos e pardos, 21 entre indígenas e 14 entre quilombolas para a 2ª fase. A 3ª fase é inspeção de saúde, limitada às 200 vagas.</p>";
        resultado.innerHTML = html;
    });
})();
