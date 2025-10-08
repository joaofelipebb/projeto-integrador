import express from 'express'
import bcrypt from 'bcrypt'
import path from 'path'
import { fileURLToPath } from 'url'
import session from 'express-session'
import ejs from 'ejs'
import mysql from 'mysql2/promise'

const port = 3000
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

// Configuração da conexão com o banco de dados Azure
const dbConfig = {
    host: "mysqlsrvunivesp.mysql.database.azure.com",
    user: "mysqladmin",
    password: "{S&gurO2025}",
    database: "condominio",
    port: 3306,
    ssl: {
        rejectUnauthorized: false // Azure MySQL requer SSL
    },
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}

// Criar pool de conexões
const pool = mysql.createPool(dbConfig)

// Testar conexão ao iniciar
async function testConnection() {
    try {
        const connection = await pool.getConnection()
        console.log('✅ Conectado ao banco de dados MySQL Azure')
        connection.release()
    } catch (error) {
        console.error('❌ Erro ao conectar ao banco de dados:', error.message)
    }
}

testConnection()

// Configuração do EJS
app.engine('html', ejs.renderFile)
app.set('view engine', 'html')
app.set('views', path.join(__dirname, '/views'))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static('public'))
app.use(session({
    secret: 'sua_chave_secreta_muito_forte',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Mude para true em produção com HTTPS
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000 // 24 horas
    }
}))

// Middleware para verificar autenticação
function isAuthenticated(req, res, next) {
    if (req.session.user) {
        return next()
    }
    res.redirect('/login')
}

// Rotas principais
app.get('/home', (req, res) => {
    res.render('home')
})

app.get('/', (req, res) => {
    res.redirect('/home')
})

app.get('/cadastro-morador', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'cad_morador', 'index.html'))
})

app.get('/cadastro-fornecedor', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'cad_fornecedor', 'index.html'))
})

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login', 'index.html'))
})

// ==================================================
// ROTA DE LOGIN - VERSÃO COM SENHAS EM TEXTO SIMPLES
// ==================================================
app.post('/login', async (req, res) => {
    const { email, password } = req.body

    // Validação básica
    if (!email || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Email e senha são obrigatórios' 
        })
    }

    try {
        // Buscar usuário na tabela usuarios
        const [rows] = await pool.execute(
            'SELECT id, nome_completo, email, senha FROM usuarios WHERE email = ?',
            [email]
        )

        if (rows.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Email ou senha incorretos' 
            })
        }

        const user = rows[0]

        // Verificar senha com bcrypt
        const passwordMatch = await bcrypt.compare(password, user.senha)
        
        if (!passwordMatch) {
            return res.status(401).json({ 
                success: false, 
                message: 'Email ou senha incorretos' 
            })
        }

        // Login bem-sucedido - criar sessão
        req.session.user = {
            id: user.id,
            nome: user.nome_completo,
            email: user.email,
            tipo: 'usuario' // identificar tipo de usuário
        }

        res.json({ 
            success: true, 
            message: 'Login realizado com sucesso',
            user: {
                nome: user.nome_completo,
                email: user.email,
                tipo: 'usuario'
            }
        })

    } catch (error) {
        console.error('Erro no login:', error)
        res.status(500).json({ 
            success: false, 
            message: 'Erro ao processar login' 
        })
    }
})

// ==================================================
// ROTA DE LOGIN PARA PRESTADORES
// ==================================================
app.post('/login-prestador', async (req, res) => {
    const { email, password } = req.body

    if (!email || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Email e senha são obrigatórios' 
        })
    }

    try {
        // Buscar prestador na tabela prestadores
        const [rows] = await pool.execute(
            'SELECT id, nome_razao_social, email, senha, tipo_servico FROM prestadores WHERE email = ?',
            [email]
        )

        if (rows.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Email ou senha incorretos' 
            })
        }

        const prestador = rows[0]

        // Verificar senha
        if (password !== prestador.senha) {
            return res.status(401).json({ 
                success: false, 
                message: 'Email ou senha incorretos' 
            })
        }

        // Login bem-sucedido
        req.session.user = {
            id: prestador.id,
            nome: prestador.nome_razao_social,
            email: prestador.email,
            tipo: 'prestador',
            tipo_servico: prestador.tipo_servico
        }

        res.json({ 
            success: true, 
            message: 'Login realizado com sucesso',
            user: {
                nome: prestador.nome_razao_social,
                email: prestador.email,
                tipo: 'prestador',
                tipo_servico: prestador.tipo_servico
            }
        })

    } catch (error) {
        console.error('Erro no login prestador:', error)
        res.status(500).json({ 
            success: false, 
            message: 'Erro ao processar login' 
        })
    }
})

// ==================================================
// ROTAS AUXILIARES
// ==================================================

// Logout
app.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ 
                success: false, 
                message: 'Erro ao fazer logout' 
            })
        }
        res.json({ 
            success: true, 
            message: 'Logout realizado com sucesso' 
        })
    })
})

// Verificar sessão
app.get('/check-session', (req, res) => {
    if (req.session.user) {
        res.json({ 
            authenticated: true, 
            user: req.session.user 
        })
    } else {
        res.json({ 
            authenticated: false 
        })
    }
})

// Exemplo de rota protegida
app.get('/dashboard', isAuthenticated, (req, res) => {
    res.json({ 
        message: 'Bem-vindo ao dashboard',
        user: req.session.user 
    })
})

// Buscar todos os prestadores (exemplo de consulta)
app.get('/api/prestadores', async (req, res) => {
    try {
        const [prestadores] = await pool.execute(
            'SELECT id, nome_razao_social, tipo_servico, descricao, telefone, email, disponibilidade FROM prestadores'
        )
        res.json({ success: true, prestadores })
    } catch (error) {
        console.error('Erro ao buscar prestadores:', error)
        res.status(500).json({ success: false, message: 'Erro ao buscar prestadores' })
    }
})

// Buscar avaliações de um prestador
app.get('/api/avaliacoes/:prestadorId', async (req, res) => {
    try {
        const [avaliacoes] = await pool.execute(
            `SELECT a.*, u.nome_completo 
             FROM avaliacoes a 
             JOIN usuarios u ON a.usuario_id = u.id 
             WHERE a.prestador_id = ?
             ORDER BY a.data_avaliacao DESC`,
            [req.params.prestadorId]
        )
        res.json({ success: true, avaliacoes })
    } catch (error) {
        console.error('Erro ao buscar avaliações:', error)
        res.status(500).json({ success: false, message: 'Erro ao buscar avaliações' })
    }
})

app.listen(port, () => {
    console.log(`🚀 App rodando em http://localhost:${port}`)
    console.log(`⚠️  AVISO: Senhas em texto simples detectadas no banco!`)
    console.log(`   Considere migrar para senhas hasheadas para maior segurança.`)
})