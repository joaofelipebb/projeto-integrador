document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('updateForm');
    const mensagemDiv = document.getElementById('mensagem');

    const showMessage = (message, isError = false) => {
        mensagemDiv.textContent = message;
        mensagemDiv.classList.add(isError ? 'error-message' : 'success-message');
        mensagemDiv.classList.remove(isError ? 'success-message' : 'error-message');
    };

    // const fetchUserData = async () => {
    //     try {
    //         // Simulação de dados do usuário para preencher o formulário
    //         const data = {
    //             nome_completo: "João Silva",
    //             email: "joao.silva@condo.com",
    //             senha: "senha_segura123", // Em um cenário real, a senha não seria pré-preenchida
    //             telefone: "(11) 99876-5432",
    //             data_nascimento: "1990-05-20",
    //             condominio: "Condomínio Exemplo",
    //             rua: "Rua das Rosas",
    //             numero_casa: "456"
    //         };
            
    //         document.getElementById('user-name').textContent = `Bem-vindo, ${data.nome_completo}!`;
    //         document.getElementById('user-email').innerHTML = `<strong>Email:</strong> ${data.email}`;
    //         document.getElementById('nome').value = data.nome_completo || "";
    //         document.getElementById('email').value = data.email || "";
    //         document.getElementById('senha').value = data.senha || "";
    //         document.getElementById('telefone').value = data.telefone || "";
    //         document.getElementById('data_nascimento').value = data.data_nascimento || "";
    //         document.getElementById('condominio').value = data.condominio || "";
    //         document.getElementById('rua').value = data.rua || "";
    //         document.getElementById('numero_casa').value = data.numero_casa || "";

    //     } catch (error) {
    //         console.error('Erro:', error);
    //         showMessage(error.message, true);
    //     }
    // };

    const handleFormSubmit = async (event) => {
        event.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // Simulação de validação e envio
        let isFormValid = true;
        for (const key in data) {
            if (form.elements[key].required && !data[key]) {
                isFormValid = false;
                break;
            }
        }
        if (!isFormValid) {
            showMessage('Por favor, preencha todos os campos obrigatórios.', true);
            return;
        }

        try {
            // Simulação de sucesso
            const result = { message: 'Atualizado com sucesso!' };
            
            showMessage(result.message);
            document.getElementById('user-name').textContent = `Bem-vindo, ${data.nome}!`;
            document.getElementById('user-email').innerHTML = `<strong>Email:</strong> ${data.email}`;
            form.submit();

        } catch (error) {
            console.error('Erro:', error);
            showMessage('Erro ao conectar com o servidor.', true);
        }
    };

    form.addEventListener('submit', handleFormSubmit);
    // fetchUserData();
    
    // JavaScript para a funcionalidade de acessibilidade
    const acessibilityBox = document.getElementById("acessibilityBox");
    const toggleButton = acessibilityBox.querySelector(".acessibility-toggle-btn");
    const zoomInBtn = document.getElementById("zoomInBtn");
    const zoomOutBtn = document.getElementById("zoomOutBtn");

    let zoomLevel = 1.0;

    function adjustZoom(factor) {
        zoomLevel = Math.max(0.8, Math.min(2.0, zoomLevel + factor));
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