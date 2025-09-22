// Script para buscar e atualizar os dados do usuário via API
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('updateForm');
    const mensagemDiv = document.getElementById('mensagem');
    const selectServico = document.getElementById('tipo_servico');

    // Opções de serviço
    const opcoesServico = [
        "Serviços Elétricos", "Serviços Hidráulicos", "Reforma em Geral", "Jardinagem", "Limpeza",
        "Pequenos Reparos (Marido de Aluguel)", "Cabeleireira", "Barbearia", "Manicure e Pedicure",
        "Massagem e Estética", "Aulas Particulares (reforço escolar, idiomas)", "Personal Trainer",
        "Passeador de Cães / Pet Sitter", "Técnico de Informática", "Conserto de Eletrodomésticos",
        "Costureira / Ajustes de Roupas", "Serviços de Pintura", "Montador de Móveis", "Gesseiro",
        "Encanador", "Soldador", "Fotografia e Filmagem", "Transporte / Frete / Carretos",
        "Serviços de Chaveiro", "Cuidador de Idosos", "Babá / Cuidadora Infantil", "Doces e Bolos",
        "Marmitas / Comida Caseira", "Produtos Naturais / Fitoterápicos", "Artesanato / Produtos Artesanais",
        "Bijuterias / Acessórios", "Cosméticos", "Roupas e Calçados", "Produtos de Limpeza",
        "Utensílios Domésticos", "Plantas e Vasos", "Brinquedos Educativos"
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
        mensagemDiv.style.color = isError ? 'red' : 'green';
    };

    // Função para buscar os dados do usuário
    const fetchUserData = async () => {
        try {
            // O backend deve fornecer esta rota para buscar os dados do usuário logado
            const response = await fetch('/api/usuario');
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error("Não autorizado. Por favor, faça login.");
                }
                throw new Error("Erro ao buscar os dados do usuário.");
            }
            const data = await response.json();
            
            // Preenche os campos do formulário com os dados recebidos
            document.getElementById('user-name').textContent = `Bem-vindo, ${data.nome_razao_social}!`;
            document.getElementById('user-email').innerHTML = `<strong>Email:</strong> ${data.email}`;
            document.getElementById('info-nome').textContent = data.nome_razao_social;
            document.getElementById('info-servico').textContent = data.tipo_servico;
            document.getElementById('nome_razao_social').value = data.nome_razao_social;
            document.getElementById('tipo_servico').value = data.tipo_servico;
            document.getElementById('descricao').value = data.descricao;
            document.getElementById('telefone').value = data.telefone;
            document.getElementById('email').value = data.email;
            document.getElementById('disponibilidade').value = data.disponibilidade;
            document.getElementById('referencias').value = data.referencias || ''; // Garante que não seja 'null' ou 'undefined'
            // A senha não deve ser preenchida automaticamente por segurança
        } catch (error) {
            console.error('Erro:', error);
            showMessage(error.message, true);
        }
    };

    // Função para enviar os dados atualizados
    const handleFormSubmit = async (event) => {
        event.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // Validação simples: não enviar senha vazia se não for para alterar
        if (data.senha.trim() === '') {
            delete data.senha; // Remove a chave 'senha' se estiver vazia
        }

        try {
            // O backend deve fornecer esta rota para atualizar os dados
            const response = await fetch('/api/usuario', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            if (response.ok) {
                showMessage(result.message);
                // Atualiza as informações exibidas na página
                document.getElementById('user-name').textContent = `Bem-vindo, ${data.nome_razao_social}!`;
                document.getElementById('user-email').innerHTML = `<strong>Email:</strong> ${data.email}`;
                document.getElementById('info-nome').textContent = data.nome_razao_social;
                document.getElementById('info-servico').textContent = data.tipo_servico;
                document.getElementById('senha').value = ''; // Limpa o campo de senha após o envio
            } else {
                showMessage(result.message, true);
            }
        } catch (error) {
            console.error('Erro:', error);
            showMessage('Erro ao conectar com o servidor.', true);
        }
    };

    // Adiciona o listener para o envio do formulário
    form.addEventListener('submit', handleFormSubmit);

    // Carrega os dados do usuário ao iniciar
    fetchUserData();
});