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
    res.redirect('/home')
})

app.get('/cadastro-morador', (req,res)=>{
    res.render('cad_morador')
})

app.get('/cadastro-fornecedor', (req,res)=>{
    res.render('cad_fornecedor')
})

app.get('/login',(req,res)=>{
    res.render('login')
})

app.get('/sistema',(req,res)=>{
    if (req.session.authorized){
        res.render('sistema',{authorized:true,user:req.session.user})
    }
    else {res.render('home',{authorized:false})}
})

app.get('/suporte',(req,res)=>{
    res.render('suporte')
})

app.get('/vitrine',(req,res)=>{
    res.render('vitrine')
})

app.get('/users', (req,res)=>{
    res.json(users)
})

app.get('/logout',(req,res)=>{
    req.session.destroy()
    res.redirect('/home')
})

// criação de usuário tipo morador

app.post('/criar_morador', async (req,res)=>{
    try {
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(req.body.senha, salt)
        const user = { 
            nome: req.body.nome,
            email: req.body.email,
            senha: hashedPassword,
            telefone: req.body.telefone,
            genero: req.body.genero,
            estado: req.body.estado,
            cidade: req.body.cidade,
            endereco: req.body.endereco,
            interesse: req.body.interesse,
            datanasc: req.body.datanasc,
            tipo: "Morador"
         }
        users.push(user) // Quando o BD estiver integrado, deve ser alterada para a função de criação de registro
        res.redirect('/login')
    } catch {
        res.status(500).send()
    }
})

//  criação de usuário tipo fornecedor

app.post('/criar_fornecedor', async (req,res)=>{
    try {
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(req.body.senha, salt)
        const user = { 
            nome: req.body.nome,
            email: req.body.email,
            senha: hashedPassword,
            telefone: req.body.telefone,
            produto_servico: req.body.produto_servico,
            descricao: req.body.descricao,
            dias_disponiveis: req.body.dias_disponiveis||[],
            horarios_disponiveis: req.body.horarios_disponiveis||[],
            referencias: req.body.referencias,
            tipo: "Fornecedor"
         }
        users.push(user) // Quando o BD estiver integrado, deve ser alterada para a função de criação de registro
        res.redirect('/login')
    } catch {
        res.status(500).send()
    }
})

// login de usuário

app.post('/users/login', async (req,res)=>{
    const user = users.find(user => user.email === req.body.email)
    if (user == null) {
        return res.status(400).send('Cannot find user.')
    }
    try {
        if(await bcrypt.compare(req.body.senha, user.senha)){
            req.session.user = user
            req.session.authorized = true
            res.redirect('/sistema')
        } else {
            res.redirect('/login')
        }
    } catch {
        res.status(500).send()
    }
})

app.listen(port, ()=>{
    console.log(`App rodando em http://localhost:${port}`)
})
