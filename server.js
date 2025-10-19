import express from 'express'
import bcrypt from 'bcrypt'
import path from 'path'
import { fileURLToPath } from 'url'
import session from 'express-session'
import ejs from 'ejs'
import dotenv from 'dotenv'
import mysql from 'mysql2/promise'

dotenv.config()

const port = process.env.PORT || 3000
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express()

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
    ssl: {
        rejectUnauthorized: false  // Para desenvolvimento - aceita certificados auto-assinados
    }
}

const pool = mysql.createPool(dbConfig)

// configuração do ejs:

app.engine('ejs', ejs.renderFile)
app.set('view engine', 'ejs')
app.set('views',path.join(__dirname,'/views'))

app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(express.static('public'))
app.use(session({
    secret: 'sessionkey$adw3332!',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        sameSite: 'strict'        
    }
}))


// Middlewares
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(express.static('public'))
app.use(session({
    secret: process.env.SESSION_SECRET || 'sessionkey$adw3332!',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
    }
}))


// verificar autenticação
function isAuthenticated(req, res, next) {
    if (req.session.user) {
        return next()
    }
    res.redirect('/login')
}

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

// Rotas do node:

app.get('/home',(req,res)=>{
    // Verificação de login realizado ou não
    if (req.session.authorized){
        res.render('home',{authorized:true})
    }
    else {res.render('home',{authorized:false})}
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
    else {res.render('home',{authorized:false})}
})


app.get('/inserir_prod_serv',(req,res)=>{

    let user = req.session.user
    if (req.session.authorized){
        res.render('inserir_prod_serv', { user })
    } else {
        res.redirect('/')
    }
})

app.post('/new_prod_serv',(req,res)=>{
    try {
        let user = req.session.user
        let valorRaw = req.body.valor
        let prod = {
            nome : user.nome,
            email: user.email,
            telefone : user.telefone,
            categoria : user.produto_servico,
            subcategoria : req.body.produto_servico,
            valor: `R$ ${valorRaw.toString()}`}
        produtos.push(prod)
        console.log(produtos)
        res.redirect('/vitrine')
    } catch(e) {
        res.status(902).send()
    }
})

app.get('/suporte',(req,res)=>{
    if(req.session.authorized){
        res.render('suporte')
    } else {
        res.redirect('/')
    }
})


// Cria os elementos da lista no html:

function listarProdutos(res){
    try{
        let lista = ''
        produtos.forEach(item =>{
        let buttonText = `Entrar em contato com ${item.nome}, prestador de ${item.subcategoria}`;
        let novoitem = `<div class="produto-card">
                        <div>
                            <h4>${item.subcategoria}</h4>
                            <p><strong>Prestador:</strong> ${item.nome}</p>
                            <p><strong>Contato:</strong> ${item.telefone} | ${item.email}</p>
                            <p><strong>Categoria:</strong> ${item.categoria}</p>
                            <p><strong>Valor:</strong> ${item.valor}</p>
                            <p><strong>Avaliação:</strong> <span role="img" aria-label="Avaliação de ${item.avaliacao} de 5 estrelas">⭐</span> ${item.avaliacao}</p>
                        </div>
                        <button class="action-btn" aria-label="${buttonText}">Entrar em Contato</button>
                        </div>
                        `
        lista = lista + novoitem
    })
    return res, lista

    } catch (error) {
        console.error('💥 Erro:', error);
        res.status(509).send()
    }

    }

app.get('/vitrine',(req,res)=>{
    if(req.session.authorized){
        res.render('vitrine', { lista_produtos: listarProdutos(res) })
    } else {
        res.redirect('/')
    }
})

app.get('/logout',(req,res)=>{
    req.session.destroy()
    res.redirect('/home')
})

// Função de erro: (não vai possuir route para evitar bugs ou quedas)

function error_page(res, nxt_page, display_error) {
    res.render('error', {res, nxt_page , display_error })
}

// criação de usuário tipo morador

app.post('/criar_morador', async (req,res)=>{
    try {
        const emailExists = users.find(user => user.email === req.body.email);
        if (emailExists) {
            return res.status(400).json({ 
                error: 'Email já cadastrado',
                message: 'Este email já está em uso. Tente fazer login ou use outro email.'
            });
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(req.body.senha, salt)

        const query = `INSERT INTO usuarios 
            (nome_completo, email, senha, telefone, sexo, data_nascimento, cidade, estado, endereco, interesse) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        
       await connection.execute(query, [ 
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
    } catch (error) {
        console.error('Erro ao criar morador:', error)
        res.status(500).send('Erro ao criar conta. Verifique os dados e tente novamente.')
    } finally {
        connection.release()
    }
})

//  criação de usuário tipo fornecedor

app.post('/criar_fornecedor', async (req,res)=>{
    try {
        const emailExists = users.find(user => user.email === req.body.email);
        if (emailExists) {
            return res.status(400).json({ 
                error: 'Email já cadastrado',
                message: 'Este email já está em uso. Tente fazer login ou use outro email.'
            });
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(req.body.senha, salt)
          const query = `INSERT INTO prestadores 
            (nome_razao_social, tipo_servico, descricao, telefone, email, disponibilidade, referencias, senha) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        
        await connection.execute(query, [
            req.body.nome,
            req.body.produto_servico,
            req.body.descricao,
            req.body.telefone,
            req.body.email,
            JSON.stringify(req.body.dias_disponiveis) || '[]',
            req.body.referencias,
            hashedPassword
        ])
        
        res.redirect('/login')
    } catch (error) {
        console.error('Erro ao criar fornecedor:', error)
        res.status(500).send('Erro ao criar conta. Verifique os dados e tente novamente.')
    } finally {
        connection.release()
    }
})

// Verificação de duplicação

app.post('/check-email', (req, res) => {
    const emailExists = users.find(user => user.email === req.body.email)
    res.json({ available: !emailExists })
})


// login de usuário

app.post('/users/login', async (req, res) => {
    const connection = await pool.getConnection()
    try {
        // Buscar em usuários (moradores)
        let [usuarios] = await connection.execute(
            'SELECT * FROM usuarios WHERE email = ?',
            [req.body.email]
        )
        
        if (usuarios.length === 0) {
            // Buscar em prestadores (fornecedores)
            [usuarios] = await connection.execute(
                'SELECT * FROM prestadores WHERE email = ?',
                [req.body.email]
            )
        }
        
        if (usuarios.length === 0) {
            return res.status(400).render('login', { erro: 'Email ou senha incorretos' })
        }
        
        const user = usuarios[0]
        
        if (await bcrypt.compare(req.body.senha, user.senha)) {
            req.session.user = user
            req.session.authorized = true
            res.redirect('/sistema')
        } else {
            return error_page(res, '/login', 'Senha incorreta');
        }
    } catch (error) {
        console.error('Erro no login:', error)
        res.status(500).send('Erro ao realizar login.')
    } finally {
        connection.release()
    }
})

app.listen(port, ()=>{
    console.log(`App rodando em http://localhost:${port}`)
})
