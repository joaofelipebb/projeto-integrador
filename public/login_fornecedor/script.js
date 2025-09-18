// JavaScript para melhorar a acessibilidade e validação do formulário
document.addEventListener('DOMContentLoaded', function() {
    
    // Foco automático no primeiro campo após carregamento
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.focus();
    }

    const form = document.querySelector('form');
    const feedbackArea = document.getElementById('feedback-area');
    const submitBtn = document.querySelector('.submit-btn');

    if(form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Adiciona estado de loading
            form.classList.add('loading');
            submitBtn.textContent = 'Entrando...';
            
            // Validação básica
            const email = document.getElementById('email').value.trim();
            const senha = document.getElementById('senha').value;

            let errors = [];

            if (!email) {
                errors.push('Email é obrigatório');
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                errors.push('Email deve ter um formato válido');
            }

            if (!senha) {
                errors.push('Senha é obrigatória');
            } else if (senha.length < 6) {
                errors.push('Senha deve ter pelo menos 6 caracteres');
            }

            // Simula um tempo de resposta da rede
            setTimeout(() => {
                // Remove estado de loading
                form.classList.remove('loading');
                submitBtn.textContent = 'Entrar no Sistema';

                if (errors.length > 0) {
                    feedbackArea.innerHTML = `
                        <div class="error-message" role="alert">
                            <strong>Erros encontrados:</strong>
                            <ul style="margin: 10px 0; padding-left: 20px;">
                                ${errors.map(error => `<li>${error}</li>`).join('')}
                            </ul>
                        </div>
                    `;
                    
                    // Foca no primeiro campo com erro
                    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                        emailInput.focus();
                        emailInput.select();
                    } else {
                        document.getElementById('senha').focus();
                        document.getElementById('senha').select();
                    }
                    
                    // Scroll para a mensagem de erro
                    feedbackArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                } else {
                    // Simula validação de login
                    feedbackArea.innerHTML = `
                        <div class="success-message" role="status">
                            <strong>Dados validados!</strong>
                            <p>Verificando credenciais...</p>
                        </div>
                    `;

                    // Simula redirecionamento após 2 segundos
                    setTimeout(() => {
                        feedbackArea.innerHTML = `
                            <div class="success-message" role="status">
                                <strong>Login realizado com sucesso!</strong>
                                <p>Redirecionando para o sistema...</p>
                            </div>
                        `;
                        // Em uma aplicação real, você redirecionaria o usuário
                        // window.location.href = '/dashboard';
                    }, 1500);
                }
            }, 500); // Atraso de 500ms para simular a verificação
        });
    }

    // Validação de email em tempo real ao sair do campo
    if(emailInput) {
        emailInput.addEventListener('blur', function() {
            const email = this.value.trim();
            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                this.setAttribute('aria-invalid', 'true');
            } else {
                this.setAttribute('aria-invalid', 'false');
            }
        });
    }

    // Limpeza de mensagens de erro ao focar nos campos
    const inputs = document.querySelectorAll('.input-field');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            // Remove mensagens de erro quando o usuário começa a corrigir
            const errorMessages = feedbackArea.querySelector('.error-message');
            if (errorMessages) {
                errorMessages.remove();
            }
        });

        // Melhora o feedback visual para campos inválidos
        input.addEventListener('input', function() {
            if (this.validity.valid) {
                this.setAttribute('aria-invalid', 'false');
            }
        });
    });
    
    // Melhora a experiência com o botão voltar
    const backBtn = document.querySelector('.back-link');
    if(backBtn) {
        backBtn.addEventListener('click', function(e) {
            e.preventDefault();
            // Em uma aplicação real, você pode usar history.back() ou redirecionar
            alert('Ação de "Voltar" acionada.');
        });
    }
});