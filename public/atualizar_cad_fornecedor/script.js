// Script para buscar e atualizar os dados do usuário via API
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('updateForm');
    const mensagemDiv = document.getElementById('mensagem');
    const selectServico = document.getElementById('tipo_servico');

    // Opções de serviço
    const opcoesServico = [
        "Serviços Elétricos",
        "Serviços Hidráulicos",
        "Reforma em Geral",
        "Jardinagem",
        "Limpeza",
        "Pequenos Reparos (Marido de Aluguel)",
        "Cabeleireira",
        "Barbearia",
        "Manicure e Pedicure",
        "Massagem e Estética",
        "Aulas Particulares (reforço escolar, idiomas)",
        "Personal Trainer",
        "Passeador de Cães / Pet Sitter",
        "Técnico de Informática",
        "Conserto de Eletrodomésticos",
        "Costureira / Ajustes de Roupas",
        "Serviços de Pintura",
        "Montador de Móveis",
        "Gesseiro",
        "Encanador",
        "Soldador",
        "Fotografia e Filmagem",
        "Transporte / Frete / Carretos",
        "Serviços de Chaveiro",
        "Cuidador de Idosos",
        "Babá / Cuidadora Infantil",
        "Doces e Bolos",
        "Marmitas / Comida Caseira",
        "Produtos Naturais / Fitoterápicos",
        "Artesanato / Produtos Artesanais",
        "Bijuterias / Acessórios",
        "Cosméticos",
        "Roupas e Calçados",
        "Produtos de Limpeza",
        "Utensílios Domésticos",
        "Plantas e Vasos",
        "Brinquedos Educativos"
    ];

    // Popula o select com as opções
    opcoesServico.forEach(opcao => {
        const option = document.createElement('option');
        option.value = opcao;
        option.textContent = opcao;
        selectServico.appendChild(option);
    });

    // Função para exibir mensagem de status
    const showMessage = (message, isError = false) => {
        mensagemDiv.textContent = message;
        mensagemDiv.classList.add(isError ? 'error-message' : 'success-message');
        mensagemDiv.classList.remove(isError ? 'success-message' : 'error-message');
    };

    // // Função para buscar os dados do usuário
    // const fetchUserData = async () => {
    //     try {
    //         // Simulação de dados do usuário para preencher o formulário
    //         const data = {
    //             nome_razao_social: "Maria Oliveira",
    //             email: "maria.oliveria@email.com",
    //             tipo_servico: "Serviços de Pintura",
    //             descricao: "Especialista em pintura residencial e comercial, com 10 anos de experiência.",
    //             telefone: "(11) 98765-4321",
    //             disponibilidade: "Segunda a sexta, das 8h às 18h",
    //             referencias: "Link para o portfólio no Behance: behance.net/maria.o",
    //             senha: "senha_segura123" // Em um cenário real, a senha não seria pré-preenchida
    //         };
            
    //         // Preenche os campos do formulário com os dados recebidos
    //         document.getElementById('user-name').textContent = `Bem-vindo, ${data.nome_razao_social}!`;
    //         document.getElementById('user-email').innerHTML = `<strong>Email:</strong> ${data.email}`;
    //         document.getElementById('info-nome').textContent = data.nome_razao_social;
    //         document.getElementById('info-servico').textContent = data.tipo_servico;
    //         document.getElementById('nome_razao_social').value = data.nome_razao_social || "";
    //         document.getElementById('tipo_servico').value = data.tipo_servico || "";
    //         document.getElementById('descricao').value = data.descricao || "";
    //         document.getElementById('telefone').value = data.telefone || "";
    //         document.getElementById('email').value = data.email || "";
    //         document.getElementById('disponibilidade').value = data.disponibilidade || "";
    //         document.getElementById('referencias').value = data.referencias || "";
    //         document.getElementById('senha').value = data.senha || "";

    //     } catch (error) {
    //         console.error('Erro:', error);
    //         showMessage("Erro ao buscar os dados do usuário.", true);
    //     }
    // };

    // Função para enviar os dados atualizados
    const handleFormSubmit = async (event) => {
        event.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // Simulação de validação e envio
        let isFormValid = true;
        for (const key in data) {
            if (form.elements[key].required && !data[key]) {
                isFormValid = false;
                break;
            }
        }
        if (!isFormValid) {
            showMessage('Por favor, preencha todos os campos obrigatórios.', true);
            return;
        }

        try {
            form.submit()
            // Simulação de sucesso
            const result = { message: 'Atualizado com sucesso!' };
            
            showMessage(result.message);
            // Atualiza as informações exibidas na página
            document.getElementById('user-name').textContent = `Bem-vindo, ${data.nome_razao_social}!`;
            document.getElementById('user-email').innerHTML = `<strong>Email:</strong> ${data.email}`;
            document.getElementById('info-nome').textContent = data.nome_razao_social;
            document.getElementById('info-servico').textContent = data.tipo_servico;
        } catch (error) {
            console.error('Erro:', error);
            showMessage('Erro ao conectar com o servidor.', true);
        }
    };

    // Adiciona o listener para o envio do formulário
    form.addEventListener('submit', handleFormSubmit);

    // Carrega os dados do usuário ao iniciar
    // fetchUserData();

    // JavaScript para a funcionalidade de acessibilidade
    const acessibilityBox = document.getElementById("acessibilityBox");
    const toggleButton = acessibilityBox.querySelector(".acessibility-toggle-btn");
    const zoomInBtn = document.getElementById("zoomInBtn");
    const zoomOutBtn = document.getElementById("zoomOutBtn");

    // Variável para controlar o nível de zoom
    let zoomLevel = 1.0;

    // Função para ajustar o zoom
    function adjustZoom(factor) {
        zoomLevel = Math.max(0.8, Math.min(2.0, zoomLevel + factor));
        document.body.style.fontSize = `${zoomLevel * 100}%`;
    }

    // Event listener para a caixa de descrição
    toggleButton.addEventListener("click", function() {
        const isExpanded = this.getAttribute("aria-expanded") === "true" || false;
        this.setAttribute("aria-expanded", !isExpanded);
        acessibilityBox.classList.toggle("active");
    });

    // Event listeners para os botões de zoom
    zoomInBtn.addEventListener("click", function() {
        adjustZoom(0.2); // Aumenta o zoom em 20%
    });

    zoomOutBtn.addEventListener("click", function() {
        adjustZoom(-0.2); // Diminui o zoom em 20%
    });
});