// JavaScript para melhorar a acessibilidade e validação do formulário
document.addEventListener('DOMContentLoaded', function() {
    
    // Simula a funcionalidade do link "Voltar"
    const backLink = document.querySelector('.back-link');
    if (backLink) {
        backLink.addEventListener('click', function(e) {
            e.preventDefault();
            // Em uma aplicação real, isso poderia ser history.back() ou um link para uma URL específica.
            alert('Ação de "Voltar" acionada.'); 
        });
    }

    // Foco automático no primeiro campo após carregamento
    const firstInput = document.getElementById('produto_servico');
    if (firstInput) {
        firstInput.focus();
    }

    // Formatação automática do campo valor
    const valorInput = document.getElementById('valor');
    if (valorInput) {
        valorInput.addEventListener('input', function(e) {
            // Permite apenas números, vírgula e ponto para a digitação inicial
            let value = e.target.value.replace(/[^\d,.]/g, '');
            e.target.value = value;
        });
    }

    // Validação em tempo real com feedback acessível
    const form = document.querySelector('form');
    const feedbackArea = document.getElementById('feedback-area');

    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Validação básica
            const produtoInput = document.getElementById('produto_servico');
            const valorInput = document.getElementById('valor');
            
            const produto = produtoInput.value.trim();
            const valor = valorInput.value.trim();

            let errors = [];

            if (!produto) {
                errors.push('Nome do produto ou serviço é obrigatório.');
            } else if (produto.length > 100) {
                errors.push('Nome do produto ou serviço deve ter no máximo 100 caracteres.');
            }

            if (!valor) {
                errors.push('Valor é obrigatório.');
            } else if (!/^\d+([.,]\d{2})?$/.test(valor)) {
                errors.push('Valor deve estar no formato correto (ex: 100,00 ou 100.00).');
            }

            if (errors.length > 0) {
                feedbackArea.innerHTML = `
                    <div class="error-message" role="alert">
                        <strong>Erros encontrados:</strong>
                        <ul style="text-align: left; margin: 10px 0; padding-left: 20px;">
                            ${errors.map(error => `<li>${error}</li>`).join('')}
                        </ul>
                    </div>
                `;
                
                // Foca no primeiro campo com erro para facilitar a correção
                if (!produto) {
                    produtoInput.focus();
                } else if (!valor || !/^\d+([.,]\d{2})?$/.test(valor)) {
                    valorInput.focus();
                }
                
                // Rola a tela para a mensagem de erro ser visível
                feedbackArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            } else {
                feedbackArea.innerHTML = `
                    <div class="success-message" role="status">
                        <strong>Produto ou serviço cadastrado com sucesso!</strong>
                        <p>O item "${produto}" no valor de R$ ${valor.replace('.', ',')} foi adicionado ao sistema.</p>
                    </div>
                `;
                
                // Limpa o formulário após 2 segundos e foca no primeiro campo novamente
                setTimeout(() => {
                    form.reset();
                    if (firstInput) {
                        firstInput.focus();
                    }
                    feedbackArea.innerHTML = ''; // Limpa a mensagem de sucesso
                }, 3000);
            }
        });
    }
});