document.addEventListener('DOMContentLoaded', async function() {
    const conversationsList = document.querySelector('.conversations-list');
    const conversationItems = document.querySelectorAll('.conversation-item');
    const chatHeader = document.getElementById('chat-header');
    const chatMessages = document.getElementById('chat-messages');
    const messageInput = document.getElementById('message-input');
    const sendBtn = document.getElementById('send-btn');
    
    // Foco inicial no campo de texto
    messageInput.focus();

    // Adiciona nova mensagem
    sendBtn.addEventListener('click', function() {
        sendMessage();
    });

    // Permite enviar com a tecla Enter
    messageInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    function sendMessage() {
        const messageText = messageInput.value.trim();
        if (messageText !== "") {
            // Simulação de envio
            const newMessage = document.createElement('div');
            newMessage.className = 'chat-message message-sent';
            newMessage.setAttribute('tabindex', '0');
            newMessage.setAttribute('aria-label', `Mensagem enviada: ${messageText}`);
            newMessage.innerHTML = `<div class="message-content">${messageText}</div>`;
            
            chatMessages.appendChild(newMessage);
            messageInput.value = '';
            
            // Rola a página para o final do chat
            chatMessages.scrollTop = chatMessages.scrollHeight;
            
            // Anuncia para o leitor de tela
            setTimeout(() => {
                newMessage.focus();
            }, 100);
        }
    }

    async function busca_mensagens(id_prestador) {            
        const resposta = await fetch(`/busca_mensagens?id_prestadores=${id_prestador}`);
        const mensagens = await resposta.json();
        return mensagens
    }
        
    
    // Lógica para alternar conversas
    conversationItems.forEach(item => {
        item.addEventListener('click', async function(e) {

            e.preventDefault();

            
            
            // Remove a classe 'active' de todos os itens
            conversationItems.forEach(i => i.classList.remove('active'));
            
            // Adiciona a classe 'active' ao item clicado
            this.classList.add('active');
            
            // Atualiza o cabeçalho do chat
            const prestadorNome = this.childNodes[0].textContent.trim();
            
            chatHeader.textContent = `Chat com ${prestadorNome}`;
            
            // Simulação de carregamento de novas mensagens
            chatMessages.innerHTML = '';

            const mensagens = await busca_mensagens(this.dataset.id);
            console.log(mensagens);
            
            mensagens.forEach(msg => {
                const messageDiv = document.createElement('div');
                messageDiv.className = `chat-message message-${JSON.stringify(msg.direct)}`;
                messageDiv.setAttribute('tabindex', '0');
                messageDiv.setAttribute('aria-label', `Mensagem ${msg.direct === 0 ? 'enviada' : 'recebida'}: ${msg.conteudo}`);
                messageDiv.innerHTML = `<div class="message-content">${msg.conteudo}</div>`;
                chatMessages.appendChild(messageDiv);
            });
            
            chatMessages.scrollTop = chatMessages.scrollHeight;
        });
    });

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