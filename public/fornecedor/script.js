// Aguarda o documento carregar antes de rodar o script
document.addEventListener('DOMContentLoaded', () => {

    // Adiciona evento ao link "Voltar"
    const backLink = document.getElementById('back-link');
    if (backLink) {
        backLink.addEventListener('click', (event) => {
            event.preventDefault(); 
            alert('Link para página inicial');
            // Exemplo de como redirecionar:
            // window.location.href = 'index.html'; 
        });
    }

    // Validação em tempo real e feedback de acessibilidade
    document.querySelectorAll('.input-field').forEach(input => {
        const errorMsg = input.parentElement.querySelector('.error-message');
        
        input.addEventListener('blur', function() {
            if (this.hasAttribute('required') && !this.value.trim()) {
                this.setAttribute('aria-invalid', 'true');
                if (errorMsg) {
                    errorMsg.style.display = 'block';
                }
            } else {
                this.setAttribute('aria-invalid', 'false');
                if (errorMsg) {
                    errorMsg.style.display = 'none';
                }
            }
        });

        input.addEventListener('input', function() {
            if (this.value.trim() && errorMsg) {
                errorMsg.style.display = 'none';
                this.setAttribute('aria-invalid', 'false');
            }
        });
    });

    // Contador de caracteres para textarea
    const textarea = document.getElementById('descricao');
    if (textarea) {
        const counterDiv = document.createElement('div');
        counterDiv.setAttribute('aria-live', 'polite');
        counterDiv.className = 'field-instruction';
        counterDiv.style.textAlign = 'right';
        textarea.parentElement.appendChild(counterDiv);

        const updateCounter = () => {
            const remaining = 500 - textarea.value.length;
            counterDiv.textContent = `${remaining} caracteres restantes`;
            
            if (remaining < 50) {
                counterDiv.style.color = '#dc3545';
            } else {
                counterDiv.style.color = '#6c757d';
            }
        };

        textarea.addEventListener('input', updateCounter);
        updateCounter(); // Inicia o contador
    }

    // Validação de formulário no envio
    const form = document.querySelector('form');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            let isValid = true;
            const requiredFields = this.querySelectorAll('[required]');
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    field.setAttribute('aria-invalid', 'true');
                    const errorMsg = field.parentElement.querySelector('.error-message');
                    if (errorMsg) {
                        errorMsg.style.display = 'block';
                    }
                    isValid = false;
                }
            });

            if (isValid) {
                alert('Formulário preenchido corretamente! Seria enviado para processamento.');
            } else {
                // Focar no primeiro campo com erro
                const firstError = this.querySelector('[aria-invalid="true"]');
                if (firstError) {
                    firstError.focus();
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        });
    }

    // Anúncio de navegação por teclado para melhorar acessibilidade
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            document.body.classList.add('keyboard-navigation');
        }
    });

    document.addEventListener('mousedown', function() {
        document.body.classList.remove('keyboard-navigation');
    });
});