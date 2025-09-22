// Aguarda o conteúdo da página ser totalmente carregado antes de executar o script
document.addEventListener('DOMContentLoaded', () => {

    // Seleciona o link de "Voltar" pelo ID que adicionamos no HTML
    const backLink = document.getElementById('back-link');

    // Verifica se o link realmente existe na página
    if (backLink) {
        // Adiciona um "ouvinte" para o evento de clique
        backLink.addEventListener('click', (event) => {
            // Previne o comportamento padrão do link (que seria navegar para "#")
            event.preventDefault(); 
            
            // Exibe o mesmo alerta que estava antes
            alert('Link para página inicial');
            
            // Aqui você poderia adicionar a lógica real, por exemplo:
            // window.location.href = 'pagina_de_login.html'; 
        });
    }

});