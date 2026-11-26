

const menu = document.getElementById('menu');
const cartBtn = document.getElementById('cart-btn');
const cartModal = document.getElementById('cart-modal');
const cartItemContainer = document.getElementById('cart-item');
const cartTotal = document.getElementById('cart-total');
const cartTotalFooter = document.getElementById('cart-total-footer');
const checkoutBtn = document.getElementById('checkout-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const cartCounter = document.getElementById('cart-counter');
const addressInput = document.getElementById('address');
const addressWarn = document.getElementById('address-warn');
const phone = "5517999999999";

const cepInput = document.getElementById('cep-input');
const addressNumberInput = document.getElementById('address-number');
const categoryBtns = document.querySelectorAll('.category-btn');


let carrinho = [];

// Category button functionality
categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all buttons
        categoryBtns.forEach(b => b.classList.remove('active'));
        // Add active class to clicked button
        btn.classList.add('active');
        
        const category = btn.getAttribute('data-category');
        
        // Scroll to the appropriate section
        if (category === 'hamburgueres') {
            document.querySelector('main').scrollIntoView({ behavior: 'smooth' });
        } else if (category === 'bebidas') {
            document.querySelector('.container-bebidas').scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Abrir  modal carrinho
cartBtn.addEventListener('click', () => {
    atualizaCarrinhoModal();
    cartModal.style.display = 'flex';

});

//Fechar modal  carrinho
cartModal.addEventListener('click', (event) => {
    if (event.target === cartModal) {
        cartModal.style.display = 'none';
    }

});
//Fechar modal Botao
closeModalBtn.addEventListener('click', () => {
    cartModal.style.display = 'none';

});

menu.addEventListener('click', (Event) => {

    let parentButton = Event.target.closest('.add-to-card-btn')
    if (parentButton) {
        let name = parentButton.getAttribute('data-name')
        let price = parseFloat(parentButton.getAttribute('data-price'));

        addCarrinho(name, price);
    }

});

function addCarrinho(name, price) {

    const mesmoItem = carrinho.find(item => item.name === name);

    if (mesmoItem) {

        mesmoItem.quantity += 1;

    } else {

        carrinho.push({
            name,
            price,
            quantity: 1
        });
    }

    atualizaCarrinhoModal()

    // Toastify para adicionar
    Toastify({
        text: `${name} adicionado ao carrinho!`,
        duration: 3000,
        close: true,
        gravity: "top",
        position: "right",
        backgroundColor: "#22c55e", // verde
    }).showToast();

}
//Atualizar carrinho.
function atualizaCarrinhoModal() {
    cartItemContainer.innerHTML = "";
    let total = 0;

    carrinho.forEach(item => {
        // Calcula o subtotal do item (preço x quantidade)
        total += item.price * item.quantity;

        const carrinhoItemElement = document.createElement('div');
        // Boa prática: Adicionar uma classe para estilizar no CSS
        carrinhoItemElement.classList.add('carrinho-item');

        carrinhoItemElement.innerHTML = `
            <div class = 'carrinho-card-conteudo'>
                <p class = 'produto-nome'><strong>${item.name}</strong></p>
                <p class = 'produto-qtd'>Qtd:  ${item.quantity}</p>
                <p class = 'produto-preco'>R$ ${(item.price * item.quantity).toFixed(2)}</p>
            </div>

                <button class="btn-remover" data-name="${item.name}">
                    Remover item
                </button>

        `;

        cartItemContainer.appendChild(carrinhoItemElement);
    });

    cartTotal.textContent = `R$ ${total.toFixed(2)}`;
    // atualiza o carrinho di footer
    const totalQuantidade = carrinho.reduce((acc, item) => acc + item.quantity, 0);
    cartCounter.innerHTML = ` (${totalQuantidade})`;
    
    // Update footer total
    if (cartTotalFooter) {
        cartTotalFooter.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
    }

}

// funcao para remover o item do carrinho
cartItemContainer.addEventListener('click', function (event) {

    if (event.target.classList.contains('btn-remover')) {
        const name = event.target.getAttribute("data-name");

        removeItemCart(name);

    }

});

function removeItemCart(name) {

    const index = carrinho.findIndex(item => item.name === name);

    if (index !== -1) {
        const item = carrinho[index];

        if (item.quantity > 1) {
            item.quantity -= 1;
        } else {
            // Se for 1, remove  do array
            carrinho.splice(index, 1);
        }
        // Atualiza a tela
        atualizaCarrinhoModal();

        Toastify({
            text: `${name} removido do carrinho!`,
            duration: 3000,
            close: true,
            gravity: "top",
            position: "right",
            backgroundColor: "#ef4444", // vermelho
        }).showToast();
    }
}
// Pegar valor input
// 1. Esconde o aviso assim que o cliente começa a digitar no campo
addressInput.addEventListener('input', function (event) {
    let inputValor = event.target.value;

    if (inputValor.trim() !== '') {
        addressWarn.style.display = 'none'; // Esconde a mensagem
        addressInput.style.borderColor = ''; // Reseta a borda (opcional)
    }
});

cepInput.addEventListener('input', function (event) {
    let inputValor = event.target.value;

    if (inputValor.trim() !== '') {
        addressWarn.style.display = 'none';
        cepInput.style.borderColor = '';
    }
});

addressNumberInput.addEventListener('input', function (event) {
    let inputValor = event.target.value;

    if (inputValor.trim() !== '') {
        addressWarn.style.display = 'none';
        addressNumberInput.style.borderColor = '';
    }
});
// 2. Valida o endereço ao clicar no botão de finalizar
checkoutBtn.addEventListener('click', function () {

    // 1. Bloqueia o pedido se o restaurante estiver FECHADO
    const restauranteAberto = confirmarRestauranteAberto();
    if (!restauranteAberto) {
        Toastify({
            text: "O restaurante está fechado no momento.",
            duration: 3000, // tempo em ms
            close: true,    // botão de fechar
            gravity: "top", // posição vertical: top ou bottom
            position: "right",
            stopOnFocus: true,
            backgroundColor: "#b22222", // cor personalizada
        }).showToast();

        return;
    }

    // 2. Se o carrinho estiver vazio, não faz nada
    if (carrinho.length === 0) return;

    // 3. Validação do endereço completa
    let camposFaltando = [];

    if (cepInput.value.trim() === '') {
        camposFaltando.push('CEP');
        cepInput.style.borderColor = 'rgb(239, 68, 68)';
    } else {
        cepInput.style.borderColor = '';
    }

    if (addressInput.value.trim() === '') {
        camposFaltando.push('Endereço');
        addressInput.style.borderColor = 'rgb(239, 68, 68)';
    } else {
        addressInput.style.borderColor = '';
    }

    if (addressNumberInput.value.trim() === '') {
        camposFaltando.push('Número');
        addressNumberInput.style.borderColor = 'rgb(239, 68, 68)';
    } else {
        addressNumberInput.style.borderColor = '';
    }

    if (camposFaltando.length > 0) {
        addressWarn.textContent = `Preencha: ${camposFaltando.join(', ')}`;
        addressWarn.style.display = 'block';
        return;
    }

    addressWarn.style.display = 'none';

    // 4. Mapeia os itens do carrinho
    const cartItem = carrinho.map((item) => {
        return `${item.name} | Qtd: ${item.quantity} | R$ ${(item.price * item.quantity).toFixed(2)}\n`;
    }).join("");

    // 5. Monta a mensagem formatada com endereço completo
    const enderecoCompleto = `${addressInput.value.trim()}, ${addressNumberInput.value.trim()}`;
    const message = encodeURIComponent(
        `*NOVO PEDIDO*\n\n` +
        `*Itens:*\n${cartItem}\n` +
        `*Endereço:*\n${enderecoCompleto}`
    );

    // 6. Envia para o WhatsApp
    window.open(`https://wa.me/${phone}?text=${message}`, "_blank");

    carrinho = [];
    atualizaCarrinhoModal();

});

// Checagem do Horário para o Badge/Span de status na tela
function confirmarRestauranteAberto() {
    const data = new Date();
    const hora = data.getHours();
    return hora >= 18 && hora < 22; // Aberto entre 18h e 21:59h
}

const spanItem = document.getElementById('date-span');
const estaAberto = confirmarRestauranteAberto();

if (estaAberto) {
    spanItem.classList.remove('vermelho'); // Ou a sua classe vermelha
    spanItem.classList.add('verde');  // Ou a sua classe verde
} else {
    spanItem.classList.remove('verde');
    spanItem.classList.add('vermelho');
}

// ==========================================
// 3. NOVA FUNÇÃO INDEPENDENTE DO CEP (Pode ficar aqui abaixo!)
// ==========================================
function buscarCep() {
    let cep = cepInput.value.replace(/\D/g, '');

    console.log('CEP digitado:', cep);

    if (cep.length === 8) {
        console.log('Buscando CEP:', cep);
        fetch(`https://viacep.com.br/ws/${cep}/json/`)
            .then(response => {
                console.log('Resposta da API:', response);
                if (!response.ok) throw new Error('Erro na rede');
                return response.json();
            })
            .then(data => {
                console.log('Dados do CEP:', data);
                if (data.erro) {
                    alert("CEP não encontrado!");
                    return;
                }

                const rua = data.logradouro ? data.logradouro : '';
                const bairro = data.bairro ? `, ${data.bairro}` : '';
                const localidade = `${data.localidade}/${data.uf}`;

                console.log('Endereço montado:', rua, bairro, localidade);

                if (addressInput) {
                    addressInput.value = rua ? `${rua}${bairro} - ${localidade}` : localidade;
                    console.log('Endereço preenchido no input:', addressInput.value);
                }
                if (addressWarn) addressWarn.style.display = 'none';
                if (addressNumberInput) addressNumberInput.focus();
            })
            .catch(error => {
                console.error("Erro ao buscar o CEP:", error);
                alert("Erro ao buscar CEP. Verifique sua conexão.");
            });
    } else {
        console.log('CEP não tem 8 dígitos');
    }
}

// Aguarda o DOM estar completamente carregado antes de adicionar o evento
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM carregado, configurando evento do CEP');
    const cepInputCheck = document.getElementById('cep-input');
    console.log('Elemento CEP encontrado:', cepInputCheck);

    if (cepInputCheck) {
        cepInputCheck.addEventListener('blur', buscarCep);
        console.log('Evento blur adicionado ao input CEP');
    } else {
        console.error('Elemento cep-input não encontrado!');
    }
});