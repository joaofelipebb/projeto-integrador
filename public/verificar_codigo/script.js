// Função para anunciar informações para leitores de tela
function announceToScreenReader(message) {
    const announcement = document.getElementById('sr-announcement');
    if (announcement) {
        announcement.textContent = message;
        
        // Limpa a mensagem após um tempo para não poluir o leitor de tela
        setTimeout(() => {
            announcement.textContent = '';
        }, 3000);
    }
}

// Validação em tempo real acessível
function validateField(field) {
    const isValid = field.checkValidity();
    const errorElement = document.getElementById(field.name + '_error');
    
    if (errorElement) {
        if (!isValid && field.value.length > 0) {
            errorElement.textContent = field.validationMessage || 'Código deve ter exatamente 6 dígitos numéricos';
            errorElement.setAttribute('aria-live', 'polite');
            errorElement.style.display = 'block';
        } else {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
        }
    }
    field.setAttribute('aria-invalid', String(!isValid));
}

// Função para formatar entrada de código
function formatCode(input) {
    // Remove caracteres não numéricos
    let value = input.value.replace(/\D/g, '');
    
    // Limita a 6 dígitos
    if (value.length > 6) {
        value = value.substring(0, 6);
    }
    
    input.value = value;
    
    // Valida em tempo real
    validateField(input);
    
    // Anúncio para leitores de tela quando completo
    if (value.length === 6) {
        announceToScreenReader('Código de 6 dígitos inserido. Pressione Enter ou clique em Verificar para continuar.');
    }
}

// Inicialização quando a página carrega
document.addEventListener('DOMContentLoaded', function() {
    const codigoInput = document.getElementById('codigo');
    const form = document.getElementById('verificar-form');
    const backLink = document.querySelector('.back-link');

    if (codigoInput && form) {
        // Foco no campo de código
        codigoInput.focus();
        
        // Adiciona listeners de validação e formatação
        codigoInput.addEventListener('input', () => formatCode(codigoInput));
        codigoInput.addEventListener('blur', () => validateField(codigoInput));
        
        // Adiciona listener para o formulário
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!codigoInput.checkValidity()) {
                validateField(codigoInput);
                announceToScreenReader('Por favor, corrija o erro no campo de código.');
                return;
            }

            const container = document.querySelector('.container');
            container.classList.add('loading');
            
            // Simulação de verificação
            setTimeout(() => {
                container.classList.remove('loading');
                
                // Exemplo de verificação (código correto é '123456')
                const isCodeValid = codigoInput.value === '123456';
                
                const existingMessage = document.querySelector('.message-feedback');
                if (existingMessage) {
                    existingMessage.remove();
                }

                const feedbackDiv = document.createElement('div');
                feedbackDiv.classList.add('message', 'message-feedback');
                feedbackDiv.classList.add(isCodeValid ? 'success' : 'error');
                feedbackDiv.textContent = isCodeValid ? 'Código verificado com sucesso! Redirecionando...' : 'Código incorreto. Tente novamente.';
                
                form.parentElement.insertBefore(feedbackDiv, form);

                if (isCodeValid) {
                    announceToScreenReader('Código verificado com sucesso. Redirecionando.');
                    // Em uma aplicação real, você faria o redirecionamento:
                    // window.location.href = "cad_nov_senha.html";
                } else {
                    announceToScreenReader('Código incorreto. Por favor, tente novamente.');
                    codigoInput.focus();
                }
                
                // Remove a mensagem de feedback após 5 segundos
                setTimeout(() => {
                   if (feedbackDiv.parentElement) {
                       feedbackDiv.remove();
                   }
                }, 5000);

            }, 2000);
        });
    }

    // Adiciona funcionalidade ao link "Voltar"
    if (backLink) {
        backLink.addEventListener('click', function(e) {
            e.preventDefault();
            alert('Link para a página inicial');
            // Em uma aplicação real, você usaria:
            // window.location.href = 'index.html';
        });
    }
});