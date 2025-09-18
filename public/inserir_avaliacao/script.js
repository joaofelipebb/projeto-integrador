document.addEventListener('DOMContentLoaded', function() {
    
    // Funcionalidade do botão "Voltar"
    const backLink = document.getElementById('back-link');
    if (backLink) {
        backLink.addEventListener('click', function(event) {
            event.preventDefault(); // Impede a navegação padrão do link
            history.back(); // Retorna para a página anterior no histórico do navegador
        });
    }

    // Manipulação do formulário
    const form = document.getElementById('evaluation-form');
    const feedbackArea = document.getElementById('feedback-area');

    if (form) {
        form.addEventListener('submit', function(event) {
            event.preventDefault(); // Impede o envio padrão do formulário

            // Limpa mensagens de feedback anteriores
            feedbackArea.innerHTML = '';
            feedbackArea.className = '';

            // Validação simples dos campos obrigatórios
            let isValid = true;
            const requiredFields = form.querySelectorAll('[required]');
            
            requiredFields.forEach(field => {
                let hasValue = false;
                if (field.type === 'radio') {
                    const radioGroup = document.querySelector(`input[name="${field.name}"]:checked`);
                    if (radioGroup) {
                        hasValue = true;
                    }
                } else if (field.value.trim() !== '') {
                    hasValue = true;
                }

                if (!hasValue) {
                    isValid = false;
                    // Adiciona uma indicação visual de erro (opcional)
                    const parentSection = field.closest('.form-section, .date-field');
                    if (parentSection) {
                        parentSection.style.border = '1px solid red';
                        parentSection.style.borderRadius = '5px';
                    }
                } else {
                     // Remove a indicação de erro se o campo for preenchido
                    const parentSection = field.closest('.form-section, .date-field');
                    if (parentSection) {
                        parentSection.style.border = 'none';
                    }
                }
            });

            if (isValid) {
                // Se o formulário for válido, exibe uma mensagem de sucesso
                feedbackArea.textContent = 'Avaliação enviada com sucesso! Obrigado por sua contribuição.';
                feedbackArea.classList.add('feedback-success');
                
                // Aqui você poderia adicionar o código para enviar os dados para um servidor (usando fetch, por exemplo)
                // Ex: const formData = new FormData(form);
                // fetch('sua-url-de-envio', { method: 'POST', body: formData });
                
                form.reset(); // Limpa o formulário após o envio
            } else {
                // Se houver erros, exibe uma mensagem de erro
                feedbackArea.textContent = 'Por favor, preencha todos os campos obrigatórios (*) antes de enviar.';
                feedbackArea.classList.add('feedback-error');
            }
        });
    }
});