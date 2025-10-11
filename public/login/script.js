// JavaScript para melhorar a acessibilidade
document.addEventListener('DOMContentLoaded', function() {
    // Foco automático no primeiro campo após carregamento
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.focus();
    }

    // Validação em tempo real com feedback acessível
    const form = document.querySelector('form');
    const feedbackArea = document.getElementById('feedback-area');
    const submitBtn = document.querySelector('.submit-btn');

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const selectedType = document.querySelector('input[name="user_type"]:checked').value;
        const userTypeDisplay = selectedType === 'morador' ? 'Morador' : 'Fornecedor';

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
            // Simula validação de login (substitua pela lógica real do PHP)
            feedbackArea.innerHTML = `
                <div class="success-message" role="status">
                    <strong>Dados validados!</strong>
                    <p>Verificando credenciais de ${userTypeDisplay}...</p>
                </div>
            `;
            
            submitBtn.disabled = true;
            // Simula redirecionamento após 2 segundos
            setTimeout(() => {
                feedbackArea.innerHTML = `
                    <div class="success-message" role="status">
                        <strong>Login de ${userTypeDisplay} realizado com sucesso!</strong>
                        <p>Redirecionando para o sistema...</p>
                    </div>
                `;
            }, 2000);
            form.submit();
        }
    });

    // Validação de email em tempo real
    emailInput.addEventListener('blur', function() {
        const email = this.value.trim();
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            this.setAttribute('aria-invalid', 'true');
            this.style.borderColor = '#dc3545';
        } else {
            this.setAttribute('aria-invalid', 'false');
            this.style.borderColor = '#6c757d';
        }
    });

    // Limpeza de mensagens de erro ao focar nos campos
    const inputs = document.querySelectorAll('.input-field');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            const errorMessages = feedbackArea.querySelectorAll('.error-message');
            if (errorMessages.length > 0) {
                setTimeout(() => {
                    errorMessages.forEach(msg => msg.remove());
                }, 5000);
            }
        });

        input.addEventListener('input', function() {
            if (this.validity.valid) {
                this.style.borderColor = '#6c757d';
                this.setAttribute('aria-invalid', 'false');
            }
        });
    });

    // Navegação por teclado melhorada
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const messages = feedbackArea.querySelectorAll('.success-message, .error-message');
            messages.forEach(msg => msg.remove());
        }

        if (e.key === 'Enter' && e.target.classList.contains('back-btn')) {
            e.preventDefault();
            window.location.href = '#';
        }
    });

    // Melhora a experiência com o botão voltar
    const backBtn = document.querySelector('.back-link');
    backBtn.addEventListener('click', function(e) {
        e.preventDefault();
        if (confirm('Tem certeza que deseja sair da página de login?')) {
            console.log('Redirecionando para home');
            window.location.href = this.href;
        }
    });

    // Nova funcionalidade: Zoom e descrição de página
    const acessibilityBox = document.getElementById("acessibilityBox");
    const toggleButton = acessibilityBox.querySelector(".acessibility-toggle-btn");
    const zoomInBtn = document.getElementById("zoomInBtn");
    const zoomOutBtn = document.getElementById("zoomOutBtn");

    let zoomLevel = 1.0;

    function adjustZoom(factor) {
        zoomLevel = Math.max(0.8, Math.min(2.0, zoomLevel + factor));
        document.body.style.zoom = zoomLevel;
        document.body.style.fontSize = `${zoomLevel * 100}%`;
    }

    toggleButton.addEventListener("click", function() {
        const isExpanded = this.getAttribute("aria-expanded") === "true" || false;
        this.setAttribute("aria-expanded", !isExpanded);
        acessibilityBox.classList.toggle("active");
    });

    zoomInBtn.addEventListener("click", function() {
        adjustZoom(0.2);
    });

    zoomOutBtn.addEventListener("click", function() {
        adjustZoom(-0.2);
    });
});