document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('updateForm');
    const mensagemDiv = document.getElementById('mensagem');
    const dateHitboxes = document.querySelectorAll('.calendar-hitbox');

    // Abre o seletor de datas ao clicar na área do ícone (compatibilidade extra)
    dateHitboxes.forEach(h => {
        // Encontra o input de data associado
        const input = h.closest('.input-group').querySelector('input[type="date"]');
        if (input) {
            h.addEventListener('click', () => {
                // Tenta abrir o seletor de data nativo do navegador
                try {
                    input.showPicker();
                } catch (error) {
                    console.info("Navegador não suporta showPicker(). O clique padrão funcionará.");
                }
            });
        }
    });

    // Função para exibir mensagens de status para o usuário
    const showMessage = (message, isError = false) => {
        mensagemDiv.textContent = message;
        mensagemDiv.style.backgroundColor = isError ? '#fbe5e5' : '#e8f5e9';
        mensagemDiv.style.color = isError ? '#c0392b' : '#388e3c';
        mensagemDiv.style.display = 'block'; // Mostra a mensagem
    };

    // Função para buscar os dados do usuário na API
    const fetchUserData = async () => {
        try {
            const response = await fetch('/api/usuario');
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error("Não autorizado. Por favor, faça login.");
                }
                throw new Error("Erro ao buscar seus dados.");
            }
            const data = await response.json();
            
            // Preenche os dados no cabeçalho e no formulário
            document.getElementById('user-name').textContent = `Bem-vindo, ${data.nome || "Usuário"}`;
            document.getElementById('user-email').innerHTML = `<strong>Email:</strong> ${data.email}`;
            document.getElementById('nome').value = data.nome || "";
            document.getElementById('email').value = data.email || "";
            document.getElementById('telefone').value = data.telefone || "";
            document.getElementById('data_nascimento').value = data.data_nascimento || "";
            document.getElementById('cidade').value = data.cidade || "";
            document.getElementById('estado').value = data.estado || "";
            document.getElementById('endereco').value = data.endereco || "";
            
            // **IMPORTANTE:** Nunca preencha o campo de senha com dados vindos da API por segurança.
            // O campo serve apenas para o usuário digitar uma *nova* senha.
            
        } catch (error) {
            console.error('Erro:', error);
            showMessage(error.message, true);
        }
    };

    // Função para enviar os dados atualizados para a API
    const handleFormSubmit = async (event) => {
        event.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // **MELHORIA:** Só incluir a senha no envio se o usuário tiver digitado algo.
        if (!data.senha) {
            delete data.senha;
        }

        try {
            const response = await fetch('/api/usuario', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                showMessage(result.message || 'Dados atualizados com sucesso!');
                // Atualiza o cabeçalho com os novos dados
                document.getElementById('user-name').textContent = `Bem-vindo, ${data.nome}`;
                document.getElementById('user-email').innerHTML = `<strong>Email:</strong> ${data.email}`;
                document.getElementById('senha').value = ''; // Limpa o campo de senha
            } else {
                throw new Error(result.message || 'Ocorreu um erro ao atualizar.');
            }
        } catch (error) {
            console.error('Erro:', error);
            showMessage(error.message, true);
        }
    };

    form.addEventListener('submit', handleFormSubmit);
    
    // Inicia o processo buscando os dados do usuário
    fetchUserData();
});