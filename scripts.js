// ELEMENTOS DA TELA
const inputTexto = document.querySelector(".input-texto");
const selectIdioma = document.querySelector(".idioma");
const textoTraduzido = document.querySelector(".traducao");
const botaoMicrofone = document.querySelector(".btn-microfone");

// ============================
// 🔊 RECONHECIMENTO DE VOZ
// ============================
const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

let gravando = false;

if (SpeechRecognition) {
    const recognition = new SpeechRecognition();

    recognition.lang = "pt-BR";
    recognition.continuous = false;   // 🔥 MUITO IMPORTANTE
    recognition.interimResults = true;

    botaoMicrofone.addEventListener("click", () => {
        // 🔥 reset total antes de gravar
        inputTexto.value = "";
        recognition.start();
        botaoMicrofone.classList.add("gravando");
    });

    recognition.onresult = (event) => {
        const textoFalado = event.results[0][0].transcript;

        inputTexto.value = textoFalado;

        // 🔥 força tradução automática ao falar
        traduzirAutomatico();
    };

    recognition.onspeechend = () => {
        recognition.stop();
        botaoMicrofone.classList.remove("gravando");
    };

    recognition.onerror = () => {
        botaoMicrofone.classList.remove("gravando");
    };
}
// ============================
// 🌍 TRADUÇÃO AUTOMÁTICA
// ============================
let timeout;

inputTexto.addEventListener("input", () => {
    traduzirAutomatico();
});

selectIdioma.addEventListener("change", () => {
    traduzirAutomatico();
});

async function traduzirAutomatico() {
    const texto = inputTexto.value.trim();
    const idiomaDestino = selectIdioma.value;

    if (texto === "") {
        textoTraduzido.innerText = "A tradução aparecerá aqui...";
        return;
    }

    // evita chamar a API a cada letra (performance)
    clearTimeout(timeout);

    timeout = setTimeout(async () => {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
            texto
        )}&langpair=pt-BR|${idiomaDestino}`;

        try {
            const resposta = await fetch(url);
            const dados = await resposta.json();

            textoTraduzido.innerText =
                dados.responseData.translatedText;
        } catch (erro) {
            textoTraduzido.innerText = "Erro ao traduzir.";
            console.error(erro);
        }
    }, 500); // espera 0,5s antes de traduzir
}