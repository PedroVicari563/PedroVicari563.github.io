function configurarModal(mensagem, modo) {
    const modal = document.getElementById('Modal');
    const texto = document.getElementById('modal-texto');
    const divSimNao = document.getElementById('modal-botoes-sim-nao');
    const divPagamento = document.getElementById('modal-botoes-pagamento');
    const divOk = document.getElementById('modal-botao-ok');

    texto.textContent = mensagem;
    if (divSimNao) {
        divSimNao.style.display = modo === 'confirmacao' ? 'flex' : 'none';
    }
    if (divPagamento) {
        divPagamento.style.display = modo === 'pagamento' ? 'flex' : 'none';
    }
    if (divOk) {
        divOk.style.display = modo === 'aviso' ? 'flex' : 'none';
    }
    modal.style.display = 'flex';
}

function mostrarModalAviso(mensagem) {
    return new Promise((resolve) => {
        configurarModal(mensagem, 'aviso');
        const btnOk = document.getElementById('modal-btn-ok');

        btnOk.onclick = () => {
            document.getElementById('Modal').style.display = 'none';
            btnOk.onclick = null;
            resolve();
        };
    });
}

function mostrarModalConfirmacao(mensagem) {
    return new Promise((resolve) => {
        configurarModal(mensagem, 'confirmacao');
        const btnSim = document.getElementById('modal-btn-sim');
        const btnNao = document.getElementById('modal-btn-nao');

        const fechar = (resposta) => {
            document.getElementById('Modal').style.display = 'none';
            btnSim.onclick = null;
            btnNao.onclick = null;
            resolve(resposta);
        };

        btnSim.onclick = () => fechar(true);
        btnNao.onclick = () => fechar(false);
    });
}

function mostrarModalPagamento() {
    return new Promise((resolve) => {
        configurarModal('Escolha o método de pagamento:', 'pagamento');
        const btnCredito = document.getElementById('btn-credito');
        const btnDebito = document.getElementById('btn-debito');
        const btnPix = document.getElementById('btn-pix');
        const btnCancelar = document.getElementById('btn-cancelar-pagamento');

        const selecionar = (opcao) => {
            document.getElementById('Modal').style.display = 'none';
            btnCredito.onclick = null;
            btnDebito.onclick = null;
            btnPix.onclick = null;
            btnCancelar.onclick = null;
            resolve(opcao);
        };

        btnCredito.onclick = () => selecionar('credito');
        btnDebito.onclick = () => selecionar('debito');
        btnPix.onclick = () => selecionar('pix');
        btnCancelar.onclick = () => selecionar(null);
    });
}

const inputTelefone = document.getElementById('fnumber');
if (inputTelefone) {
    inputTelefone.addEventListener('input', function (event) {
        let valor = event.target.value.replace(/\D/g, '');
        valor = valor.replace(/^(\d{2})(\d)/g, '($1) $2');
        valor = valor.replace(/(\d)(\d{4})$/, '$1-$2');
        event.target.value = valor;
    });
}

const formularioContato = document.querySelector('.form-a');
if (formularioContato) {
    formularioContato.addEventListener('submit', async function (event) {
        event.preventDefault();

        const nome = document.getElementById('fname').value.trim();
        const email = document.getElementById('femail').value.trim();
        const assunto = document.getElementById('fassunto').value.trim();

        if (nome === '' || email === '' || assunto === '') {
            await mostrarModalAviso('Por favor, preencha os campos de Nome, E-mail e Assunto.');
            return;
        }

        const confirmarEnvio = await mostrarModalConfirmacao(
            'Deseja enviar esta mensagem para o WhatsApp da Simple Life?'
        );

        if (!confirmarEnvio) {
            await mostrarModalAviso('Envio cancelado.');
            return;
        }

        await mostrarModalAviso('Mensagem enviada com sucesso! Obrigado pelo contato.');
        formularioContato.reset();
    });
}

const botoesComprar = document.querySelectorAll('.botao-comprar');
botoesComprar.forEach((botao) => {
    botao.addEventListener('click', async () => {
        const confirmar = await mostrarModalConfirmacao('Tem certeza que deseja comprar este produto?');
        if (!confirmar) {
            await mostrarModalAviso('Compra cancelada.');
            return;
        }

        const metodoPagamento = await mostrarModalPagamento();
        if (!metodoPagamento) {
            await mostrarModalAviso('Compra cancelada.');
            return;
        }

        if (metodoPagamento === 'credito') {
            await mostrarModalAviso('Você escolheu pagar com Cartão de Crédito. Por favor, insira os dados do cartão.');
        } else if (metodoPagamento === 'debito') {
            await mostrarModalAviso('Você escolheu pagar com Cartão de Débito. Por favor, insira os dados do cartão.');
        } else if (metodoPagamento === 'pix') {
            await mostrarModalAviso('Você escolheu pagar com Pix. Por favor, siga as instruções para completar o pagamento.');
        }

        const confirmarCompra = await mostrarModalConfirmacao('Deseja confirmar a compra?');
        if (confirmarCompra) {
            await mostrarModalAviso('Compra realizada com sucesso! Obrigado por comprar conosco.');
        } else {
            await mostrarModalAviso('Compra cancelada.');
        }
    });
});
