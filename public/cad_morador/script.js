const formElement = document.querySelector('form');
const inputs = document.querySelectorAll('.form-input, .date-field, .select-field');
const radioGroups = document.querySelectorAll('[role="radiogroup"]');
const submitBtn = document.querySelector('.submit-button');
const emailField = document.getElementById('email');

// Validação e acessibilidade em JavaScript
document.addEventListener('DOMContentLoaded', function() {

    // Função para mostrar mensagem de erro
    function showError(input, message) {
        const describedBy = input.getAttribute('aria-describedby');
        if (describedBy) {
            const errorId = describedBy.split(' ')[0];
            const errorElement = document.getElementById(errorId);
            if (errorElement) {
                errorElement.textContent = message;
                errorElement.setAttribute('aria-live', 'assertive');
                errorElement.style.display = 'block';
            }
        }
        input.setAttribute('aria-invalid', 'true');
    }

    // Função para limpar erro
    function clearError(input) {
        const describedBy = input.getAttribute('aria-describedby');
        if (describedBy) {
            const errorId = describedBy.split(' ')[0];
            const errorElement = document.getElementById(errorId);
            if (errorElement) {
                errorElement.textContent = '';
                errorElement.style.display = 'none';
            }
        }
        input.setAttribute('aria-invalid', 'false');
    }

    // Função de validação individual de campos
    function validateField(field) {  
        const value = field.value.trim();
        let isValid = true;
        let message = '';

        if (field.hasAttribute('required') && !value) {
            isValid = false;
            message = 'Este campo é obrigatório';
        } else if (field.type === 'tel' && value && !isValidPhone(value)) {
            isValid = false;
            message = 'Por favor, insira um telefone válido';
        } else if (field.name === 'senha' && value && value.length < 6) {
            isValid = false;
            message = 'A senha deve ter pelo menos 6 caracteres';
        }

        if (isValid) {
            clearError(field);
        } else {
            showError(field, message);
        }

        return isValid;
    }

    // Validação em tempo real
    inputs.forEach(input => {
        // Pula o campo de email (tem validação própria)
        if (input.id === 'email') {
            return;
        }
        
        input.addEventListener('blur', function() {
            validateField(this);
        });

        input.addEventListener('input', function() {
            if (this.value.trim()) {
                clearError(this);
            }
            if (this.getAttribute('aria-invalid') === 'true') {
                validateField(this);
            }
        });
    });

    // Validação de telefone
    function isValidPhone(phone) {
        const phoneRegex = /^[\(\)\s\-\+\d]{10,}$/;
        return phoneRegex.test(phone);
    }

    // ===== VERIFICAÇÃO DE EMAIL EM TEMPO REAL =====
    let emailCheckTimeout;

    if (emailField) {
        emailField.addEventListener('input', function() {
            clearTimeout(emailCheckTimeout);
            
            const email = this.value.trim();
            const errorElement = document.getElementById('email-error');
            
            this.classList.remove('checking');

            // Validação de formato
            if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                this.setAttribute('aria-invalid', 'false');
                this.style.borderColor = '#666666';
                if (errorElement) {
                    errorElement.style.display = 'none';
                }
                return;
            }
            
            this.classList.add('checking');
            
            // Debounce
            emailCheckTimeout = setTimeout(async () => {
                try {
                    const response = await fetch('/check-email', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email: email })
                    });

                    emailField.classList.remove('checking');
                    const data = await response.json();
                    
                    if (!data.available) {
                        emailField.setAttribute('aria-invalid', 'true');
                        emailField.style.borderColor = '#dc3545';
                        if (errorElement) {
                            errorElement.textContent = '❌ Este email já está cadastrado. Tente fazer login.';
                            errorElement.style.display = 'block';
                            errorElement.style.color = '#cc0000';
                        }
                    } else {
                        emailField.setAttribute('aria-invalid', 'false');
                        emailField.style.borderColor = '#28a745';
                        if (errorElement) {
                            errorElement.textContent = '✓ Email disponível';
                            errorElement.style.display = 'block';
                            errorElement.style.color = '#28a745';
                        }
                        
                        // Remove mensagem após 3 segundos
                        setTimeout(() => {
                            if (errorElement && errorElement.style.color === 'rgb(40, 167, 69)') {
                                errorElement.style.display = 'none';
                            }
                        }, 3000);
                    }
                } catch (error) {
                    emailField.classList.remove('checking');
                    console.error('Erro ao verificar email:', error);
                    if (errorElement) {
                        errorElement.textContent = '⚠️ Não foi possível verificar o email. Tente novamente.';
                        errorElement.style.display = 'block';
                        errorElement.style.color = '#ffc107';
                    }
                }
            }, 500);
        });

        // Reset da mensagem de sucesso ao focar
        emailField.addEventListener('focus', function() {
            const errorElement = document.getElementById('email-error');
            if (errorElement && errorElement.style.color === 'rgb(40, 167, 69)') {
                errorElement.style.display = 'none';
                errorElement.style.color = '#cc0000';
            }
        });
    }

    // Validação do formulário no envio
    formElement.addEventListener('submit', function(e) {
        
        let isFormValid = true;

        // Validar todos os campos
        inputs.forEach(input => {
            if (input.id !== 'email' && !validateField(input)) {
                isFormValid = false;
            }
        });

        // Validar grupos de radio
        radioGroups.forEach(group => {
            const radios = group.querySelectorAll('input[type="radio"]');
            const isChecked = Array.from(radios).some(radio => radio.checked);
            
            if (!isChecked) {
                const errorId = group.getAttribute('aria-describedby');
                const errorElement = document.getElementById(errorId);
                if (errorElement) {
                    errorElement.textContent = 'Por favor, selecione uma opção';
                    errorElement.setAttribute('aria-live', 'assertive');
                    errorElement.style.display = 'block';
                }
                isFormValid = false;
            }
        });

        // Verifica se o email está com erro (duplicado)
        if (emailField && emailField.getAttribute('aria-invalid') === 'true') {
            isFormValid = false;
            const errorElement = document.getElementById('email-error');
            if (errorElement && errorElement.style.display === 'none') {
                errorElement.textContent = 'Este email já está cadastrado.';
                errorElement.style.color = '#cc0000';
                errorElement.style.display = 'block';
            }
        }

        if (isFormValid) {
            // Atualiza o botão
            if (submitBtn) {
                submitBtn.textContent = 'Cadastrando...';
                submitBtn.disabled = true;
            }
            formElement.submit();
        } else {
            // Focar no primeiro campo com erro
            e.preventDefault();
            const firstError = this.querySelector('[aria-invalid="true"]');
            if (firstError) {
                firstError.focus();
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    });

    // Melhorias de navegação por teclado
    document.addEventListener('keydown', function(e) {
        // Tab para indicar navegação por teclado
        if (e.key === 'Tab') {
            document.body.classList.add('keyboard-navigation');
        }
        
        // Esc para limpar campo focado
        if (e.key === 'Escape' && document.activeElement.classList.contains('form-input')) {
            document.activeElement.value = '';
        }
    });

    document.addEventListener('mousedown', function() {
        document.body.classList.remove('keyboard-navigation');
    });

    // Anunciar mudanças importantes para leitores de tela
    if (submitBtn) {
        submitBtn.addEventListener('click', function() {
            this.setAttribute('aria-pressed', 'true');
            setTimeout(() => {
                this.removeAttribute('aria-pressed');
            }, 100);
        });
    }

    // ===== FUNCIONALIDADE DE ACESSIBILIDADE =====
    const acessibilityBox = document.getElementById("acessibilityBox");
    if (acessibilityBox) {
        const toggleButton = acessibilityBox.querySelector(".acessibility-toggle-btn");
        const zoomInBtn = document.getElementById("zoomInBtn");
        const zoomOutBtn = document.getElementById("zoomOutBtn");

        let zoomLevel = 1.0;

        function adjustZoom(factor) {
            zoomLevel = Math.max(0.8, Math.min(2.0, zoomLevel + factor));
            document.body.style.fontSize = `${zoomLevel * 100}%`;
        }

        if (toggleButton) {
            toggleButton.addEventListener("click", function() {
                const isExpanded = this.getAttribute("aria-expanded") === "true" || false;
                this.setAttribute("aria-expanded", !isExpanded);
                acessibilityBox.classList.toggle("active");
            });
        }

        if (zoomInBtn) {
            zoomInBtn.addEventListener("click", function() {
                adjustZoom(0.2);
            });
        }

        if (zoomOutBtn) {
            zoomOutBtn.addEventListener("click", function() {
                adjustZoom(-0.2);
            });
        }
    }
});