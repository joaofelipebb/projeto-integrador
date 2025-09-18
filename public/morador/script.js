// Validação e acessibilidade em JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const form = document.querySelector('form');
    const inputs = document.querySelectorAll('.form-input, .date-field, .select-field');
    const radioGroups = document.querySelectorAll('[role="radiogroup"]');

    // Função para mostrar mensagem de erro
    function showError(input, message) {
        const errorElement = document.getElementById(input.getAttribute('aria-describedby').split(' ')[0]);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.setAttribute('aria-live', 'assertive');
        }
        input.setAttribute('aria-invalid', 'true');
    }

    // Função para limpar erro
    function clearError(input) {
        const errorElement = document.getElementById(input.getAttribute('aria-describedby').split(' ')[0]);
        if (errorElement) {
            errorElement.textContent = '';
        }
        input.setAttribute('aria-invalid', 'false');
    }

    // Validação em tempo real
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });

        input.addEventListener('input', function() {
            if (this.getAttribute('aria-invalid') === 'true') {
                validateField(this);
            }
        });
    });

    // Função de validação individual de campos
    function validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let message = '';

        if (field.hasAttribute('required') && !value) {
            isValid = false;
            message = 'Este campo é obrigatório';
        } else if (field.type === 'email' && value && !isValidEmail(value)) {
            isValid = false;
            message = 'Por favor, insira um e-mail válido';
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

    // Validação de e-mail
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Validação de telefone
    function isValidPhone(phone) {
        // Aceita números, espaços, hifens e parênteses, com no mínimo 10 dígitos.
        const phoneRegex = /^(?:(?:\+|00)?(55)\s?)?(?:\(?([1-9][0-9])\)?\s?)?(?:((?:9\d|[2-9])\d{3})-?(\d{4}))$/;
        return phoneRegex.test(phone.replace(/[^\d]/g, ''));
    }

    // Validação do formulário no envio
    form.addEventListener('submit', function(e) {
        let isFormValid = true;

        // Validar todos os campos de texto, select, etc.
        inputs.forEach(input => {
            if (!validateField(input)) {
                isFormValid = false;
            }
        });

        // Validar grupos de radio buttons
        radioGroups.forEach(group => {
            const radios = group.querySelectorAll('input[type="radio"]');
            const isChecked = Array.from(radios).some(radio => radio.checked);
            
            if (!isChecked) {
                const errorId = group.getAttribute('aria-describedby');
                const errorElement = document.getElementById(errorId);
                if (errorElement) {
                    errorElement.textContent = 'Por favor, selecione uma opção';
                    errorElement.setAttribute('aria-live', 'assertive');
                }
                isFormValid = false;
            } else {
                // Limpa o erro se uma opção for selecionada
                const errorId = group.getAttribute('aria-describedby');
                const errorElement = document.getElementById(errorId);
                if (errorElement) {
                    errorElement.textContent = '';
                }
            }
        });

        if (!isFormValid) {
            e.preventDefault();
            // Focar no primeiro campo com erro para facilitar a correção
            const firstError = document.querySelector('[aria-invalid="true"], .error-message:not(:empty)');
            if (firstError) {
                const fieldId = firstError.id.replace('-error', '');
                const fieldToFocus = document.getElementById(fieldId) || firstError.closest('.field-group').querySelector('input, select');
                if(fieldToFocus) {
                    fieldToFocus.focus();
                }
            }
        } else {
            // Se o formulário for válido, você pode adicionar uma mensagem de sucesso aqui.
            alert('Cadastro realizado com sucesso!');
        }
    });

    // Melhorias de navegação por teclado
    document.addEventListener('keydown', function(e) {
        // Esc para limpar o campo focado
        if (e.key === 'Escape' && document.activeElement.classList.contains('form-input')) {
            document.activeElement.value = '';
        }
    });
});