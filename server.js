import express from 'express'
import bcrypt from 'bcrypt'
import path from 'path'
import { fileURLToPath } from 'url'
import session from 'express-session'
import ejs from 'ejs'
import dotenv from 'dotenv'
import mysql from 'mysql2/promise'
import 'dotenv/config';
import e from 'express'
import crypto from 'crypto'
import nodemailer from 'nodemailer'


dotenv.config()

const port = process.env.PORT || 3000
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express()

//configuracao email
const transporter = nodemailer.createTransport({
  service: 'gmail', 
  auth: {
    user: "condoservicos@gmail.com", 
    pass: "awgzccglbgganscd"  
  },
  tls: {
    rejectUnauthorized: true  
  }  
});


// configuração do mysql 
const dbConfig = {
    host: process.env.AZURE_MYSQL_HOST,
    user: process.env.AZURE_MYSQL_USER,
    password: process.env.AZURE_MYSQL_PASSWORD,
    database: process.env.AZURE_MYSQL_DATABASE,
    port: parseInt(process.env.AZURE_MYSQL_PORT) || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    connectTimeout: 30000

}
const pool = mysql.createPool(dbConfig)

// configuração do ejs:

app.engine('ejs', ejs.renderFile)
app.set('view engine', 'ejs')
app.set('views',path.join(__dirname,'/views'))

// Middlewares
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))
app.use(session({
    secret: process.env.SESSION_SECRET || 'sessionkey$adw3332!',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: 'strict'
    }
}))

// verificar conexão com banco
async function checkDatabaseConnection(req, res, next) {
    try {
        const connection = await pool.getConnection()
        connection.release()
        next()
    } catch (error) {
        console.error('Erro de conexão com banco:', error.message)
        return res.status(503).json({
            success: false,
            message: 'Serviço temporariamente indisponível. Tente novamente em instantes.'
        })
    }
}

/////////////////////////////////////////////////////////////
////////////////////// Rotas do node: ///////////////////////
/////////////////////////////////////////////////////////////

app.get('/home',(req,res)=>{
    // Verificação de login realizado ou não
    if (req.session.authorized){
        res.redirect('/sistema')
    }
    else {res.render('home')}
})

app.get('/',(req,res)=>{
    if (req.session.authorized){
        res.redirect('/sistema',)
    } else {
        res.redirect('/home')
    }
})

app.get('/cadastro-morador', (req,res)=>{
    res.render('cad_morador')
})

app.get('/cadastro-fornecedor', (req,res)=>{
    res.render('cad_fornecedor')
})

app.get('/login',(req,res)=>{
    if (req.session.authorized){
        res.redirect('/sistema')
    } else {
        res.render('login')
    }
})

app.get('/sistema',(req,res)=>{
    if (req.session.authorized){
        res.render('sistema',{authorized:true,user:req.session.user})
    }
    else {res.redirect('/')}
})

app.get('/update_forn', (req,res)=>{
    let user = req.session.user
    if (req.session.authorized){
        res.render('atualizar_cad_fornecedor',{authorized:true, user})
    }
    else {res.render('home',{authorized:false})}
})

app.get('/update_mora', async (req,res)=>{
    if (req.session.authorized){
        res.render('atualizar_cad_morador',{authorized:true, user : req.session.user})
    }
    else {res.render('home',{authorized:false})}
})

app.get('/update_prod_serv', async (req,res)=>{
    if (req.session.authorized){
        let produto = await buscar_produto(req,res,req.query.id_servicos)
        if (produto != null){
            return res.render('edit_prod',{authorized:true, user : req.session.user, produto})
        } else {
            return error_page(res, '/sistema', 'Não autorizado!')
        }}
    else {
        return res.redirect('/')
    }
})

app.get('/avaliar', async (req,res)=>{
    let user = req.session.user
    if (req.session.authorized && user.tipo === "Morador"){
        res.render('inserir_avaliacao',{user,lista_prestadores: await listarFornecedores(req,res)})
    } else {
        res.redirect('/')
    }
})

app.get('/inserir_prod_serv',(req,res)=>{

    let user = req.session.user
    if (req.session.authorized){
        return res.render('inserir_prod_serv', { user })
    } else {
        return res.redirect('/')
    }
})

app.get('/caixa_entrada/morador', async (req,res)=>{
    let user = req.session.user
    try{
        if(req.session.authorized && user.tipo === "Morador"){
            let prest
            if (req.query.id_prestadores != undefined){
                prest = await procura_prestador(req, res, req.query.id_prestadores)
            }
            let chats = await buscar_chats(req, res)
            let strConversas = ''
            let chatExiste = false
            let strChat = `<div class="chat-header" id="chat-header">
                                Selecione um chat
                            </div>
                            <div class="chat-messages" id="chat-messages" role="log" aria-live="polite">
                            </div>

                            <div class="chat-input" role="form" aria-label="Área de envio de mensagens">
                                <textarea 
                                    id="message-input" 
                                    class="chat-input-field" 
                                    placeholder="Digite sua mensagem..." 
                                    aria-label="Campo para digitar a mensagem"></textarea>
                                <button 
                                    id="send-btn" 
                                    class="send-btn" 
                                    aria-label="Enviar mensagem">
                                    Enviar
                                </button>
                            </div>`

            if (chats.length > 0){
                for(const chat of chats){
                    // Só adiciona 'active' se for o chat selecionado
                    const isActive = prest && chat.id_prestadores === prest.id_prestadores;
                    const activeClass = isActive ? 'active' : '';
                    
                    strConversas += `<a href="#" class="conversation-item ${activeClass}" data-id="${chat.id_prestadores}" tabindex="0" aria-current="${isActive ? 'true' : 'false'}">${chat.nome_razao_social}
                                        <span class="conversation-meta">${chat.tipo_servico}</span>
                                    </a>`
                    
                    if (isActive && !chatExiste){
                        chatExiste = true
                        let mensagens = await busca_mensagens(res, req, chat.id_prestadores)
                        strChat = `<div class="chat-header" id="chat-header">
                                Chat com ${chat.nome_razao_social}
                            </div>
                            <div class="chat-messages" id="chat-messages" role="log" aria-live="polite">
                            `
                        for(const mensagem of mensagens){
                            if (mensagem.direct === 0){
                                strChat += `<div class="chat-message message-0" tabindex="0" aria-label="Mensagem recebida de ${chat.nome_razao_social}">
                                        <div class="message-content">${mensagem.conteudo}</div>
                                    </div>`
                            } else {
                                strChat +=`<div class="chat-message message-1" tabindex="0" aria-label="Mensagem enviada para ${chat.nome_razao_social}">
                                    <div class="message-content">${mensagem.conteudo}</div>
                                </div>`
                            }
                        }
                        strChat += `</div>
                        <div class="chat-input" role="form" aria-label="Área de envio de mensagens">
                            <textarea 
                                id="message-input" 
                                class="chat-input-field" 
                                placeholder="Digite sua mensagem..." 
                                aria-label="Campo para digitar a mensagem"></textarea>
                            <button 
                                id="send-btn" 
                                class="send-btn" 
                                aria-label="Enviar mensagem">
                                Enviar
                            </button>
                        </div>`
                    }
                }
            }

            if (user.tipo === "Morador" && prest != null && chatExiste === false){
                strConversas += `<a href="#" class="conversation-item active" data-id="${prest.id_prestadores}" tabindex="0" aria-current="true">${prest.nome_razao_social}
                                        <span class="conversation-meta">${prest.tipo_servico}</span>
                                    </a>`
                strChat = `<div class="chat-header" id="chat-header">
                                    Chat com ${prest.nome_razao_social}
                                </div>
                                <div class="chat-messages" id="chat-messages" role="log" aria-live="polite">
                                </div>

                                <div class="chat-input" role="form" aria-label="Área de envio de mensagens">
                                    <textarea 
                                        id="message-input" 
                                        class="chat-input-field" 
                                        placeholder="Digite sua mensagem..." 
                                        aria-label="Campo para digitar a mensagem"></textarea>
                                        <input id="id_prestador" type="hidden" value="${prest.id_prestadores}">
                                    <button 
                                        id="send-btn" 
                                        class="send-btn" 
                                        aria-label="Enviar mensagem">
                                        Enviar
                                    </button>
                                </div>`
            }
            
            return res.render('caixa_entrada',{user, strConversas, strChat, id_prestadores : req.query.id_prestadores})
        } else {
            return res.redirect('/')
        }
    } catch(e) {
        console.log(e)
        return res.status(999).send(e)
    }
})

app.get('/caixa_entrada/prestador', async (req,res)=>{
    let user = req.session.user
    try{
        if(req.session.authorized && user.tipo === "Prestador"){
            let chats = await buscar_chats(req, res)
            let strConversas = ''
            let chatExiste = false
            let strChat = `<div class="chat-header" id="chat-header">
                                Selecione um chat
                            </div>
                            <div class="chat-messages" id="chat-messages" role="log" aria-live="polite">
                            </div>

                            <div class="chat-input" role="form" aria-label="Área de envio de mensagens">
                                <textarea 
                                    id="message-input" 
                                    class="chat-input-field" 
                                    placeholder="Digite sua mensagem..." 
                                    aria-label="Campo para digitar a mensagem"></textarea>
                                <button 
                                    id="send-btn" 
                                    class="send-btn" 
                                    aria-label="Enviar mensagem">
                                    Enviar
                                </button>
                            </div>`

            if (chats.length > 0){
                for(const chat of chats){
                    
                    strConversas += `<a href="#" class="conversation-item " data-id="${chat.id_usuarios}" tabindex="0" aria-current="false">${chat.nome_completo}
                                    </a>`
                }
            }
            return res.render('caixa_entrada',{user, strConversas, strChat, id_prestadores : req.query.id_prestadores})
        } else {
            return res.redirect('/')
        }
    } catch(e) {
        console.log(e)
        return res.status(999).send(e)
    }
})

app.get('/vitrine',async (req,res)=>{
    if(req.session.authorized){
        res.render('vitrine', { lista_produtos: await listarProdutos(req, res) , user:req.session.user})
    } else {
        res.redirect('/')
    }
})

app.get('/logout',(req,res)=>{
    req.session.destroy()
    res.redirect('/')
})

app.get('/suporte', (req, res) => {
    // Verifica se o usuário está logado
    if (!req.session.authorized) {
        return res.redirect('/login');
    }
    const user = req.session.user;

    res.render('suporte', { 
        user,
        mensagem: undefined,
        tipo_mensagem: undefined 
    });
});
// ============================================================
// ROTAS DE RECUPERAÇÃO DE SENHA
// ============================================================

// Rota GET - Exibir formulário de recuperação de senha
app.get('/recuperar-senha', (req, res) => {
    if (req.session.authorized) {
        return res.redirect('/sistema')
    }
    res.render('recuperar_senha', { 
        error: null, 
        success: null 
    })
})

// Rota POST - Processar solicitação de recuperação
app.post('/recuperar-senha/solicitar', async (req, res) => {
    let conn
    try {
        conn = await pool.getConnection()
        
        const { tipo_usuario, email, data_nascimento, ultimos_4_digitos_telefone } = req.body

        // Validação básica
        if (!tipo_usuario || !email || !ultimos_4_digitos_telefone) {
            return res.render('recuperar_senha', {
                error: 'Todos os campos obrigatórios devem ser preenchidos.',
                success: null
            })
        }

        // Validar formato dos 4 dígitos
        if (!/^\d{4}$/.test(ultimos_4_digitos_telefone)) {
            return res.render('recuperar_senha', {
                error: 'Os últimos 4 dígitos do telefone devem conter apenas números.',
                success: null
            })
        }

        let usuario = null
        let tipoUsuarioValidado = ''

        // Buscar usuário baseado no tipo
        if (tipo_usuario === 'morador') {
            // Morador: precisa validar data de nascimento também
            if (!data_nascimento) {
                return res.render('recuperar_senha', {
                    error: 'Data de nascimento é obrigatória para moradores.',
                    success: null
                })
            }

            const [moradores] = await conn.execute(
                'SELECT * FROM usuarios WHERE email = ? AND data_nascimento = ?',
                [email, data_nascimento]
            )

            if (moradores.length > 0) {
                usuario = moradores[0]
                tipoUsuarioValidado = 'Morador'
            }
        } else if (tipo_usuario === 'prestador') {
            // Prestador: não precisa de data de nascimento
            const [prestadores] = await conn.execute(
                'SELECT * FROM prestadores WHERE email = ?',
                [email]
            )

            if (prestadores.length > 0) {
                usuario = prestadores[0]
                tipoUsuarioValidado = 'Prestador'
            }
        }

        // Verificar se usuário foi encontrado
        if (!usuario) {
            return res.render('recuperar_senha', {
                error: 'Não foi possível encontrar um usuário com os dados informados.',
                success: null
            })
        }

        // Verificar últimos 4 dígitos do telefone
        const telefoneUsuario = usuario.telefone || ''
        const ultimos4Telefone = telefoneUsuario.slice(-4)

        if (ultimos4Telefone !== ultimos_4_digitos_telefone) {
            return res.render('recuperar_senha', {
                error: 'Os últimos 4 dígitos do telefone não correspondem ao cadastro.',
                success: null
            })
        }

        // Gerar token único e seguro
        const token = crypto.randomBytes(32).toString('hex')
        const expiraEm = new Date(Date.now() + 30 * 60 * 1000) // 30 minutos

        // Verificar se já existe um token não usado para este email
        await conn.execute(
            'DELETE FROM tokens_recuperacao WHERE email = ? AND usado = FALSE',
            [email]
        )

        // Salvar token no banco
        await conn.execute(
            'INSERT INTO tokens_recuperacao (email, token, tipo_usuario, expira_em) VALUES (?, ?, ?, ?)',
            [email, token, tipoUsuarioValidado, expiraEm]
        )

        // Redirecionar para página de redefinição com token
        res.redirect(`/redefinir-senha?token=${token}`)

    } catch (error) {
        console.error('Erro ao processar recuperação de senha:', error)
        return res.render('recuperar_senha', {
            error: 'Erro ao processar solicitação. Tente novamente.',
            success: null
        })
    } finally {
        if (conn) conn.release()
    }
})

// Rota GET - Exibir formulário de nova senha (com token)
app.get('/redefinir-senha', async (req, res) => {
    let conn
    try {
        const { token } = req.query

        if (!token) {
            return res.redirect('/recuperar-senha')
        }

        conn = await pool.getConnection()

        // Validar token
        const [tokens] = await conn.execute(
            'SELECT * FROM tokens_recuperacao WHERE token = ? AND usado = FALSE AND expira_em > NOW()',
            [token]
        )

        if (tokens.length === 0) {
            return res.render('recuperar_senha', {
                error: 'Link inválido ou expirado. Solicite uma nova recuperação de senha.',
                success: null
            })
        }

        res.render('redefinir_senha', {
            token,
            error: null,
            success: null
        })

    } catch (error) {
        console.error('Erro ao validar token:', error)
        return res.redirect('/recuperar-senha')
    } finally {
        if (conn) conn.release()
    }
})

// Rota POST - Salvar nova senha
app.post('/redefinir-senha/salvar', async (req, res) => {
    let conn
    try {
        const { token, nova_senha, confirmar_senha } = req.body

        // Validações
        if (!token || !nova_senha || !confirmar_senha) {
            return res.render('redefinir_senha', {
                token,
                error: 'Todos os campos são obrigatórios.',
                success: null
            })
        }

        if (nova_senha !== confirmar_senha) {
            return res.render('redefinir_senha', {
                token,
                error: 'As senhas não coincidem.',
                success: null
            })
        }

        if (nova_senha.length < 6) {
            return res.render('redefinir_senha', {
                token,
                error: 'A senha deve ter no mínimo 6 caracteres.',
                success: null
            })
        }

        conn = await pool.getConnection()

        // Validar token
        const [tokens] = await conn.execute(
            'SELECT * FROM tokens_recuperacao WHERE token = ? AND usado = FALSE AND expira_em > NOW()',
            [token]
        )

        if (tokens.length === 0) {
            return res.render('redefinir_senha', {
                token,
                error: 'Link inválido ou expirado.',
                success: null
            })
        }

        const tokenData = tokens[0]

        // Hash da nova senha
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(nova_senha, salt)

        // Atualizar senha no banco correto
        if (tokenData.tipo_usuario === 'Morador') {
            await conn.execute(
                'UPDATE usuarios SET senha = ? WHERE email = ?',
                [hashedPassword, tokenData.email]
            )
        } else {
            await conn.execute(
                'UPDATE prestadores SET senha = ? WHERE email = ?',
                [hashedPassword, tokenData.email]
            )
        }

        // Marcar token como usado
        await conn.execute(
            'UPDATE tokens_recuperacao SET usado = TRUE WHERE token = ?',
            [token]
        )

        // Redirecionar para login com mensagem de sucesso
        res.render('login', {
            success: 'Senha redefinida com sucesso! Faça login com sua nova senha.',
            error: null
        })

    } catch (error) {
        console.error('Erro ao redefinir senha:', error)
        return res.render('redefinir_senha', {
            token: req.body.token,
            error: 'Erro ao redefinir senha. Tente novamente.',
            success: null
        })
    } finally {
        if (conn) conn.release()
    }
})

// ============================================================
// FIM DAS ROTAS DE RECUPERAÇÃO DE SENHA
// ============================================================

/////////////////////////////////////////////////////////////
////////////////////// Fim rotas GET ////////////////////////
/////////////////////////////////////////////////////////////

// Função de erro: (não vai possuir route para evitar bugs ou quedas)

function error_page(res, nxt_page, display_error) {
    res.render('error', {res, nxt_page , display_error })
}

// Rota para adicionar produto no BD

app.post('/new_prod_serv',async (req,res)=>{
    let conn = await pool.getConnection()
    try {
            let user = req.session.user

            let prod = {
                prestador_id: user.id_prestadores,
                nome_produto_servico : req.body.produto_servico,
                valor: req.body.valor}
            let [produto_existe] = await conn.execute('SELECT prestador_id, nome_produto_servico FROM produto_servico WHERE prestador_id = ? AND nome_produto_servico = ?',[prod.prestador_id, prod.nome_produto_servico])
            if (produto_existe.length === 0){
                await conn.execute('INSERT INTO produto_servico (prestador_id, nome_produto_servico, valor) VALUES (?, ?, ?)',[prod.prestador_id, prod.nome_produto_servico, prod.valor])
                res.redirect('/vitrine')
            } else {
                return error_page(res, '/inserir_prod_serv', 'Produto já cadastrado!');
            }
    } catch(e) {
        console.log(e)
        res.status(902).send(e)
    }
})

// Rota para adicionar avaliação no BD

app.post('/nova_avaliacao', async (req,res)=>{
    let conn
    let user = req.session.user
    try {
        conn = await pool.getConnection()

        let newAvaliacao = {
            usuario_id : user.id_usuarios,
            prestador_id : req.body.prestador_id,
            data_inicio : req.body.data_inicio,
            data_fim : req.body.data_fim,
            nota: req.body.nota,
            comentario: req.body.comentario
        }

        let [avalExist] = await conn.execute('SELECT usuario_id, prestador_id FROM avaliacoes WHERE usuario_id = ? AND prestador_id = ?', [newAvaliacao.usuario_id, newAvaliacao.prestador_id])

        if (avalExist.length === 0){
            await conn.execute('INSERT INTO avaliacoes (usuario_id, prestador_id, data_inicio, data_fim, nota, comentario) VALUES (?, ?, ?, ?, ?, ?)',[newAvaliacao.usuario_id, newAvaliacao.prestador_id, newAvaliacao.data_inicio, newAvaliacao.data_fim, newAvaliacao.nota, newAvaliacao.comentario])
            res.redirect('/vitrine')
        } else {
            error_page(res, '/vitrine', 'Você já avaliou este prestador!')
        }
    } catch(e) {
        res.status(809).send(e)
        console.log(e)
    } finally {
        if (conn) conn.release()
    }
    
})

// route de fetch mensagens do BD
async function busca_mensagens(res, req, id){
    let conn = await pool.getConnection()
    try {
        let user = req.session.user
        if(user.tipo === "Morador"){
            let [mensagens] = await conn.execute('select conteudo, enviada_em, direct from mensagens where id_usuarios= ? and id_prestadores= ? ORDER BY enviada_em',[user.id_usuarios, id])
            return mensagens
        } else{
            let [mensagens] = await conn.execute('select conteudo, enviada_em, direct from mensagens where id_usuarios= ? and id_prestadores= ? ORDER BY enviada_em',[id, user.id_prestadores])
            return mensagens
        }
        } catch(e) {
            console.log(e)
    } finally {
        if (conn) conn.release()
    }
}

app.get('/busca_mensagens', async (req, res)=>{
    let user = req.session.user
    try {
        if(req.session.authorized === true && user.tipo === "Morador"){
            let mensagens = await busca_mensagens(res, req, req.query.id_prestadores)
            return res.json(mensagens)
        } if(req.session.authorized === true && user.tipo === "Prestador"){
            let mensagens = await busca_mensagens(res, req, req.query.id_usuarios)
            return res.json(mensagens)
        } else {
            return error_page(res, '/', 'Você precisa estar logado')
        }
    }catch(e) {
        console.log(e)
    }
})

app.post('/caixa_entrada/morador/enviar_nova_mensagem', async (req,res)=>{
    let user = req.session.user
    if (req.session.authorized === true && user.tipo === "Morador"){
        let conn = await pool.getConnection()
        
        try {
            let newMsg = {
                id_prestadores: req.body.id_prestadores,
                conteudo: req.body.conteudo,
                id_usuarios: user.id_usuarios
            }
            await conn.execute (`INSERT INTO mensagens (id_usuarios, id_prestadores, direct, conteudo) VALUES (?, ?, 0, ?);`,[newMsg.id_usuarios, newMsg.id_prestadores, newMsg.conteudo])
            return res.json("sucesso!")
        } catch(e) {
            console.log(e)
            res.status(506).send(e)
        }
    } else {
        error_page(res, '/', 'Você precisa estar logado como morador!')
    }
})

app.post('/caixa_entrada/prestador/enviar_nova_mensagem', async (req,res)=>{
    let user = req.session.user
    if (req.session.authorized === true && user.tipo === "Prestador"){
        let conn = await pool.getConnection()
        console.log(req.body)
        try {
            let newMsg = {
                id_usuarios: req.body.id_usuarios,
                conteudo: req.body.conteudo,
                id_prestadores: user.id_prestadores
            }
            await conn.execute (`INSERT INTO mensagens (id_usuarios, id_prestadores, direct, conteudo) VALUES (?, ?, 1, ?);`,[newMsg.id_usuarios, newMsg.id_prestadores, newMsg.conteudo])
            return res.json("sucesso!")
        } catch(e) {
            console.log(e)
            res.status(506).send(e)
        }
    } else {
        error_page(res, '/', 'Você precisa estar logado como prestador!')
    }
})

// função de busca de fornecedor para envio de mensagem

async function procura_prestador(req, res, id_prestadores) {
    let conn = await pool.getConnection()
    let user = req.session.user
    
    try{
        if (user.tipo === "Morador" && id_prestadores != null ){
            let [newConversa] = await conn.execute('select id_prestadores, nome_razao_social, tipo_servico FROM prestadores where id_prestadores = ?',[id_prestadores])
            newConversa = newConversa[0]
            return newConversa
            } else {
                return null
            }
        } catch(e) {
            console.log(e)
            res.status(808).send(e)
    } finally {
        if (conn) conn.release()
    }
}

async function buscar_chats (req, res){
    let conn
    let user = req.session.user
    try {
        if(req.session.authorized === true && user.tipo === "Morador"){
            conn = await pool.getConnection()
            let [chats] = await conn.execute('SELECT id_prestadores FROM mensagens WHERE id_usuarios = ? GROUP BY id_prestadores;',[user.id_usuarios])
            
            for (const chat of chats){
                let [chatData] = await conn.execute('select nome_razao_social, tipo_servico from prestadores where id_prestadores= ?',[chat.id_prestadores])
                chatData = chatData[0]
                chat.nome_razao_social = chatData.nome_razao_social
                chat.tipo_servico = chatData.tipo_servico
            }
            return chats
        } if(req.session.authorized === true && user.tipo === "Prestador"){
            conn = await pool.getConnection()
            let [chats] = await conn.execute('SELECT id_usuarios FROM mensagens WHERE id_prestadores = ? GROUP BY id_usuarios;',[user.id_prestadores])
            
            for (const chat of chats){
                let [chatData] = await conn.execute('select nome_completo from usuarios where id_usuarios= ?',[chat.id_usuarios])
                chatData = chatData[0]
                chat.nome_completo = chatData.nome_completo
            }
            return chats
        } else {
            error_page(res, '/', 'Você precisa estar logado')
        }
    } catch(e) {
        console.log(e)
    } finally {
        if (conn) conn.release()
    }
}

async function buscar_produto(req,res,id_servicos) {
    
    const conn = await pool.getConnection()
    const user = req.session.user
    try{
        let [prod_serv] = await conn.execute('select * from produto_servico where id_servicos=?',[id_servicos])
        prod_serv = prod_serv[0]
        if (prod_serv.prestador_id === user.id_prestadores && req.session.authorized ===true){
            return prod_serv
        } else {
            prod_serv = null
            return null
        }
    } catch(e) {
        return console.log(e)
    } finally {
        if (conn) conn.release()
    }

}

// Cria os elementos de lista no ejs:
    
async function listarProdutos(req,res) {
    let conn;
    try {
        conn = await pool.getConnection()
        let produtos = []
        let user = req.session.user

        if (user.tipo === 'Morador'){
            [produtos] = await conn.execute('SELECT * FROM produto_servico LIMIT 20;')
        } else {
            [produtos] = await conn.execute('SELECT * FROM produto_servico WHERE prestador_id = ? LIMIT 20;', [user.id_prestadores])
        }
        
        let lista = ''

        
        if (produtos && produtos.length > 0) {
            
            for (const item of produtos) {
                let [prestadores] = await conn.execute('SELECT * FROM prestadores WHERE id_prestadores = ?;',[item.prestador_id])

                let avalRaw = await conn.execute('select avg(nota) from avaliacoes where prestador_id = ?;',[item.prestador_id])

                let aval = parseFloat(avalRaw[0][0]['avg(nota)']).toFixed(2)

                if (isNaN(aval)){
                    item.avaliacaoStr = '<p><strong>Avaliação:</strong> <span role="img" aria-label="Avaliação de 5 estrelas">Sem avaliação.</span></p> '
                } else {
                    item.avaliacao = aval
                    item.avaliacaoStr = `<p><strong>Avaliação:</strong> <span role="img" aria-label="Avaliação de ${item.avaliacao} de 5 estrelas">⭐</span> ${item.avaliacao}</p>`
                }
                
                if (prestadores && prestadores.length > 0) {
                    const prest = prestadores[0];
                    
                    let buttonText = `Entrar em contato com ${prest.nome_razao_social}, prestador de ${prest.tipo_servico}`;
                    let novoitem = `<div class="produto-card" data-id_servicos="${item.id_servicos}">
                        <div>
                            <h4>${item.nome_produto_servico}</h4>
                            <p><strong>Prestador:</strong> ${prest.nome_razao_social}</p>
                            <p><strong>Contato:</strong> ${prest.telefone} | ${prest.email}</p>
                            <p><strong>Categoria:</strong> ${prest.tipo_servico}</p>
                            <p><strong>Valor:</strong> R$ ${parseFloat(item.valor).toFixed(2)}</p>
                            ${item.avaliacaoStr}
                        </div>`
                        
                    if (user.tipo === "Morador"){
                        novoitem += `<a href="/caixa_entrada/morador?id_prestadores=${prest.id_prestadores}">
                                        <button class="action-btn" aria-label="${buttonText}">Entrar em Contato</button></a>
                        </div>`;
                    } else {
                        novoitem += `</div>`
                    }
                    
                    lista += novoitem;
                } else {
                    console.warn(`Prestador não encontrado para email: ${item.email}`);
                }
            }
        } else {
            lista = '<p>Nenhum produto encontrado.</p>';
        }
        
        return res, lista;
        
    } catch (error) {
        console.error('💥 Erro ao listar produtos:', error);
        res.status(905).send(e)
        throw error;
    } finally {
        if (conn) conn.release();
    }
}

async function listarFornecedores(req,res) {
    let conn

    try {
        conn = await pool.getConnection()

        let [prestadores] = await conn.execute('select id_prestadores, nome_razao_social from prestadores')

        let fornecedoresLista = ''

        for (const item of prestadores) {
            let novoitemFornecedor = `<option value="${item.id_prestadores}">${item.nome_razao_social}</option>
            `
            
            fornecedoresLista += novoitemFornecedor
        }
        return fornecedoresLista

    } catch (error) {
        console.error('💥 Erro ao listar produtos:', error);
        res.status(915).send(e)
        throw error;
    } finally {
        if (conn) conn.release();
    }
}

// criação de usuário tipo morador

app.post('/criar_morador', async (req,res)=>{
    let conn
    try {
        conn = await pool.getConnection()

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(req.body.senha, salt)
        
        let [max_id] = await conn.execute('select max(id_usuarios) from usuarios')
        let id_user = max_id[0]['max(id_usuarios)'] + 1

        if (max_id.length === 0){
            id_user = 1
        } else {

        const query = 'INSERT INTO usuarios (id_usuarios, nome_completo, email, senha, telefone, sexo, data_nascimento, cidade, estado, endereco, interesse) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'

        await conn.execute(query, [
            id_user, 
            req.body.nome,
            req.body.email,
            hashedPassword,
            req.body.telefone,
            req.body.genero,
            req.body.datanasc,
            req.body.cidade,
            req.body.estado,
            req.body.endereco,
            req.body.interesse
            ])
            res.redirect('/login')
        }
        
    } catch (error) {
        console.error('Erro ao criar morador:', error)
        res.status(500).send('Erro ao criar conta. Verifique os dados e tente novamente.')
    } finally {
        conn.release()
    }
})

//  criação de usuário tipo fornecedor

app.post('/criar_prestador', async (req,res)=>{
    let conn
    try {
        conn = await pool.getConnection()

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(req.body.senha, salt)
        
        let [max_id] = await conn.execute('select max(id_prestadores) from prestadores')
        let id_user = max_id[0]['max(id_prestadores)'] + 1

        if (max_id.length === 0){
            id_user = 1
        } else {
        
            const query = `INSERT INTO prestadores (id_prestadores, nome_razao_social, tipo_servico, descricao, telefone, email, disponibilidade, referencias, senha) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
            
            await conn.execute(query, [
                id_user,
                req.body.nome,
                req.body.produto_servico,
                req.body.descricao,
                req.body.telefone,
                req.body.email,
                JSON.stringify(req.body.dias_disponiveis) || '[]',
                req.body.referencias,
                hashedPassword
            ])
        }
        
        res.redirect('/login')
    } catch (error) {
        console.error('Erro ao criar prestador:', error)
        res.status(500).send('Erro ao criar conta. Verifique os dados e tente novamente.')
    } finally {
        conn.release()
    }
})

// Atualizar cadastros

app.post('/update_mora/send', async (req, res)=>{
    let conn = await pool.getConnection()

    let atualUser = req.session.user

    if (atualUser.tipo === "Morador") {
        try {
            const salt = await bcrypt.genSalt(10)
            const hashedPassword = await bcrypt.hash(req.body.senha, salt)

            let newUser = {
                nome : req.body.nome,
                email: req.body.email,
                tel : req.body.telefone,
                senha : hashedPassword,
                dataNasc : req.body.data_nascimento,
                endereco : req.body.endereco,
                cidade : req.body.cidade,
                estado : req.body.estado
            }
            
            conn.execute('UPDATE usuarios SET nome_completo = ?, email = ?, senha = ?, telefone = ?, data_nascimento = ?, endereco = ?, cidade = ?, estado = ? WHERE id_usuarios = ?',[newUser.nome, newUser.email, newUser.senha, newUser.tel, newUser.dataNasc, newUser.endereco, newUser.cidade, newUser.estado, atualUser.id_usuarios])

            req.session.user.nome = newUser.nome
            req.session.user.email = newUser.email
            req.session.user.telefone = newUser.tel
            req.session.user.datanasc = newUser.dataNasc
            req.session.user.endereco = newUser.endereco
            req.session.user.cidade = newUser.cidade
            req.session.user.estado = newUser.estado

            res.redirect('/')
    } catch(e) {
        console.log(e)
        res.status(405).send(e)
    }finally{
        if (conn) conn.release()
    }}
})

app.post('/update_forn/send', async (req, res)=>{
    let conn = await pool.getConnection()

    let atualUser = req.session.user

    if (atualUser.tipo === "Prestador") {
        try {
            const salt = await bcrypt.genSalt(10)
            const hashedPassword = await bcrypt.hash(req.body.senha, salt)

            let newPrest = {
                nome_razao_social : req.body.nome_razao_social,
                tipo_servico: req.body.tipo_servico,
                descricao: req.body.descricao,
                email: req.body.email,
                tel : req.body.telefone,
                disponibilidade : req.body.disponibilidade,
                referencias : req.body.referencias,
                senha : hashedPassword,
            }

            console.log(newPrest)
            
            conn.execute('UPDATE prestadores SET nome_razao_social = ?, email = ?, senha = ?, tipo_servico = ?, telefone = ?, disponibilidade = ?, referencias = ? WHERE id_prestadores = ?',[newPrest.nome_razao_social, newPrest.email, newPrest.senha, newPrest.tipo_servico, newPrest.tel, newPrest.disponibilidade, newPrest.referencias, atualUser.id_prestadores])

            req.session.user.nome_razao_social = newPrest.nome_razao_social
            req.session.user.email = newPrest.email
            req.session.user.telefone = newPrest.tel
            req.session.user.tipo_servico = newPrest.tipo_servico
            req.session.user.disponibilidade = newPrest.disponibilidade
            req.session.user.referencias = newPrest.referencias

            return res.redirect('/')
    } catch(e) {
        console.log(e)
        return res.status(405).send(e)
    }finally{
        if (conn) conn.release()
    }}
})

app.post('/update_prod_serv/send', async (req,res) =>{
    let conn = await pool.getConnection()
    let produto = req.body
    let user = req.session.user

    if (user.tipo === "Prestador") {
        try {          
            conn.execute('UPDATE produto_servico SET nome_produto_servico = ?, valor = ? WHERE id_servicos = ? and prestador_id = ?',[produto.nome_produto_servico, produto.valor, produto.id_servicos, user.id_prestadores])

            res.redirect('/vitrine')
    } catch(e) {
        console.log(e)
        res.status(405).send(e)
    }finally{
        if (conn) conn.release()
    }}
})

app.post('/update_prod_serv/send/delete', async (req,res) =>{
    let conn = await pool.getConnection()
    let produto = req.body
    let user = req.session.user

    if (user.tipo === "Prestador") {
        try {          
            conn.execute('delete from produto_servico WHERE id_servicos = ? and prestador_id = ?',[produto.id_servicos, user.id_prestadores])

            res.redirect('/vitrine')
    } catch(e) {
        console.log(e)
        res.status(405).send(e)
    }finally{
        if (conn) conn.release()
    }}
})

// Verificação de duplicação

app.post('/check-email', async (req, res) => {
    let conn
    try{
        conn = await pool.getConnection()
        const [rows] = await conn.execute('SELECT EMAIL FROM usuarios WHERE EMAIL = ?',[req.body.email])
        const emailExists = rows.length > 0
        res.json({ available: !emailExists })
    } catch(e) {
        console.log(e)
        res.status(489).send(e)
    } finally {
        if (conn) conn.release()
    }
})

// login de usuário

app.post('/users/login', async (req, res) => {
    const connection = await pool.getConnection()
    try {
        
        // Buscar em usuários (moradores)
        let [usuarios] = await connection.execute('SELECT * FROM usuarios WHERE email = ?',[req.body.email])
        
        if (usuarios.length > 0){
            usuarios[0].tipo = "Morador"                
        }
        
        // Buscar em prestadores (fornecedores)
        if (usuarios.length === 0) {
            [usuarios] = await connection.execute('SELECT * FROM prestadores WHERE email = ?',[req.body.email])
            if (usuarios.length > 0) {
                usuarios[0].tipo = "Prestador"
            }
        }

        
        if (usuarios.length === 0) {
            return error_page(res, '/', 'Usuário não encontrado!')
        }
        
        const user = usuarios[0]
        
        if (await bcrypt.compare(req.body.senha, user.senha)) {
            req.session.user = user
            req.session.authorized = true

            req.session.save((err) => {
                if (err) {
                    console.error('Erro ao salvar sessão:', err)
                    return res.status(500).send('Erro ao criar sessão')}
                })

            res.redirect('/sistema')
        } 

        else {
            return error_page(res, '/login', 'Senha incorreta');
        }
    } catch (error) {
        console.error('Erro no login:', error)
        res.status(500).send('Erro ao realizar login.')
    } finally {
        connection.release()
    }
})

// POST - Envio de e-mail suporte
app.post('/suporte/enviar', async (req, res) => {
  try {
    // Verifica se o usuário está logado
    if (!req.session.authorized) {
      return res.status(401).json({
        status: 'error',
        message: 'Você precisa estar logado para enviar uma mensagem.'
      });
    }

    const user = req.session.user;
    const { mensagem } = req.body;

    // Validação básica
    if (!mensagem || mensagem.trim() === '') {
      console.log('❌ Mensagem vazia');
      return res.status(400).json({
        status: 'error',
        message: 'Por favor, escreva uma mensagem.'
      });
    }

    // Define tipo de usuário e pega informações da sessão
    const tipo_usuario = user.tipo; // "Morador" ou "Prestador"
    const nome = user.tipo === "Morador" 
      ? user.nome_completo 
      : user.nome_razao_social;
    const email = user.email;

    // Assunto do e-mail
    const assunto = tipo_usuario === 'Morador'
      ? '📩 Suporte - Morador'
      : '📩 Suporte - Prestador de Serviço';

    // Log para debug
    console.log('📤 Tentando enviar email...');
    console.log('De:', nome, '-', email);
    console.log('Tipo:', tipo_usuario);

    // Corpo do e-mail
    const mailOptions = {
      from: '"Condoserviços - Suporte" <condoservicos@gmail.com>',
      to: "condoservicos@gmail.com", // ✅ Email hardcoded aqui
      replyTo: email,
      subject: `${assunto} - ${nome}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px;">
            Nova Mensagem de Suporte
          </h2>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Tipo de Usuário:</strong> ${tipo_usuario}</p>
            <p><strong>Nome:</strong> ${nome}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>ID:</strong> ${user.tipo === "Morador" ? user.id_usuarios : user.id_prestadores}</p>
          </div>
          
          <div style="background-color: #fff; padding: 20px; border-left: 4px solid #007bff; margin: 20px 0;">
            <h3 style="color: #333; margin-top: 0;">Mensagem:</h3>
            <p style="color: #666; line-height: 1.6; white-space: pre-wrap;">${mensagem}</p>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #999; font-size: 12px;">
            <p>Este email foi enviado através do formulário de suporte do Condoserviços.</p>
            <p>Data: ${new Date().toLocaleString('pt-BR')}</p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email enviado! Message ID:', info.messageId);

    return res.status(200).json({
      status: 'success',
      message: 'Sua mensagem foi enviada com sucesso! Entraremos em contato em breve.'
    })

  } catch (error) {
    console.error('❌ Erro ao enviar email:', error.message);
    console.error('Stack completo:', error.stack);

    return res.status(500).json({
      status: 'error',
      message: 'Ocorreu um erro ao enviar sua mensagem. Por favor, tente novamente mais tarde.'
    });
  }
});

app.listen(port, ()=>{
    console.log(`App rodando em http://localhost:${port}`)
})
