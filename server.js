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
         })
        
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
            res.status(400).render('login', { erro: 'Email ou senha incorretos' })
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
