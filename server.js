import 'dotenv/config'
import express from 'express'
import bcrypt from 'bcrypt'
import path from 'path'
import { fileURLToPath } from 'url'
import session from 'express-session'
import ejs from 'ejs'
import mysql from 'mysql2/promise'

// CORREÇÃO 1: Porta do servidor web, não do MySQL
const port = process.env.PORT || 3000
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

// Validar variáveis de ambiente
if (!process.env.DB_HOST || !process.env.DB_USER || !process.env.DB_PASSWORD || !process.env.DB_DATABASE) {
    console.error('❌ ERRO: Variáveis de ambiente não configuradas!')
    console.error('   Crie um arquivo .env com as credenciais do banco.')
    console.error('   Exemplo:')
    console.error('   DB_HOST=mysqlunivespsrv.mysql.database.azure.com')
    console.error('   DB_USER=rxxjfxsolg')
    console.error('   DB_PASSWORD=LqsKfSrMGi1$URTU')
    console.error('   DB_DATABASE=condominio')
    process.exit(1)
}

// CORREÇÃO 2: Configuração completa do banco (sem SSL por enquanto)
const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: parseInt(process.env.DB_PORT) || 3306,
    family:4,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
}

// Criar pool de conexões
const pool = mysql.createPool(dbConfig)

// CORREÇÃO 3: Teste de conexão melhorado
async function testConnection() {
    let connection
    try {
        connection = await pool.getConnection()
        console.log('✅ Conectado ao banco de dados MySQL Azure')
        console.log(`   Host: ${process.env.DB_HOST}`)
        console.log(`   Banco: ${process.env.DB_DATABASE}`)
        console.log(`   Porta: ${process.env.DB_PORT}`)
        
        // Testar uma query
        const [result] = await connection.execute('SELECT 1 as test')
        if (result[0].test === 1) {
            console.log('✅ Query de teste executada com sucesso')
        }
        
        connection.release()
    } catch (error) {
        console.error('❌ Erro ao conectar ao banco de dados:', error.message)
        console.error('   Código do erro:', error.code)
        if (error.code === 'ENOTFOUND') {
            console.error('   → Verifique se o host está correto no arquivo .env')
        } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('   → Verifique usuário e senha no arquivo .env')
        } else if (error.code === 'ECONNREFUSED') {
            console.error('   → Verifique se a porta 3306 está correta e acessível')
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.error('   → O banco "condominio" não existe no servidor')
        }
        
        // Não encerrar o app, mas avisar
        console.error('⚠️  O servidor irá iniciar, mas as funcionalidades de banco estarão indisponíveis')
    } finally {
        if (connection) {
            connection.release()
        }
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
    secret: process.env.SESSION_SECRET || 'fallback_secret_change_me',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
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

// CORREÇÃO 4: Middleware para verificar conexão com banco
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
// ROTA DE LOGIN - USUÁRIOS (CORRIGIDA)
// ==================================================
app.post('/login', checkDatabaseConnection, async (req, res) => {
    const { email, password } = req.body

    // Validação básica
    if (!email || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Email e senha são obrigatórios' 
        })
    }

    // Validação de formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
        return res.status(400).json({ 
            success: false, 
            message: 'Formato de email inválido' 
        })
    }

    try {
        // Buscar usuário na tabela usuarios
        const [rows] = await pool.execute(
            'SELECT id, nome_completo, email, senha FROM usuarios WHERE email = ?',
            [email.toLowerCase().trim()]
        )

        if (rows.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Email ou senha incorretos' 
            })
        }

        const user = rows[0]

        // Verificar se a senha está hasheada ou em texto simples
        let passwordMatch = false
        
        if (user.senha.startsWith('$2b$') || user.senha.startsWith('$2a$')) {
            // Senha hasheada - usar bcrypt
            passwordMatch = await bcrypt.compare(password, user.senha)
        } else {
            // Senha em texto simples (temporário - migre as senhas!)
            passwordMatch = password === user.senha
            
            if (passwordMatch) {
                console.warn(`⚠️  Usuário ${user.email} está usando senha em texto simples. Execute a migração!`)
            }
        }
        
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
            tipo: 'usuario'
        }

        console.log(`✅ Login bem-sucedido: ${user.email}`)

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
            message: 'Erro ao processar login. Tente novamente.' 
        })
    }
})

// ==================================================
// ROTA DE LOGIN - PRESTADORES (CORRIGIDA)
// ==================================================
app.post('/login-prestador', checkDatabaseConnection, async (req, res) => {
    const { email, password } = req.body

    if (!email || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Email e senha são obrigatórios' 
        })
    }

    // Validação de formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
        return res.status(400).json({ 
            success: false, 
            message: 'Formato de email inválido' 
        })
    }

    try {
        // Buscar prestador na tabela prestadores
        const [rows] = await pool.execute(
            'SELECT id, nome_razao_social, email, senha, tipo_servico FROM prestadores WHERE email = ?',
            [email.toLowerCase().trim()]
        )

        if (rows.length === 0) {
            return res.status(401).json({ 
                success: false, 
                message: 'Email ou senha incorretos' 
            })
        }

        const prestador = rows[0]

        // Verificar se a senha está hasheada ou em texto simples
        let passwordMatch = false
        
        if (prestador.senha.startsWith('$2b$') || prestador.senha.startsWith('$2a$')) {
            // Senha hasheada - usar bcrypt
            passwordMatch = await bcrypt.compare(password, prestador.senha)
        } else {
            // Senha em texto simples
            passwordMatch = password === prestador.senha
            
            if (passwordMatch) {
                console.warn(`⚠️  Prestador ${prestador.email} está usando senha em texto simples. Execute a migração!`)
            }
        }
        
        if (!passwordMatch) {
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

        console.log(`✅ Login prestador bem-sucedido: ${prestador.email}`)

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
            message: 'Erro ao processar login. Tente novamente.' 
        })
    }
})

// ==================================================
// ROTAS AUXILIARES
// ==================================================

// Logout
app.post('/logout', (req, res) => {
    const userEmail = req.session.user?.email || 'Desconhecido'
    req.session.destroy((err) => {
        if (err) {
            console.error('Erro ao fazer logout:', err)
            return res.status(500).json({ 
                success: false, 
                message: 'Erro ao fazer logout' 
            })
        }
        console.log(`🚪 Logout: ${userEmail}`)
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

// Rota protegida exemplo
app.get('/dashboard', isAuthenticated, (req, res) => {
    res.json({ 
        message: 'Bem-vindo ao dashboard',
        user: req.session.user 
    })
})

// Buscar todos os prestadores
app.get('/api/prestadores', checkDatabaseConnection, async (req, res) => {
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
app.get('/api/avaliacoes/:prestadorId', checkDatabaseConnection, async (req, res) => {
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

// Rota de health check
app.get('/health', async (req, res) => {
    try {
        const connection = await pool.getConnection()
        await connection.execute('SELECT 1')
        connection.release()
        res.json({ 
            status: 'ok', 
            database: 'connected',
            timestamp: new Date().toISOString()
        })
    } catch (error) {
        res.status(503).json({ 
            status: 'error', 
            database: 'disconnected',
            error: error.message,
            timestamp: new Date().toISOString()
        })
    }
})

// Tratamento de erros global
app.use((err, req, res, next) => {
    console.error('Erro não tratado:', err)
    res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
    })
})

// Iniciar servidor
app.listen(port, () => {
    console.log('\n' + '═'.repeat(60))
    console.log('🚀 Servidor iniciado com sucesso!')
    console.log('═'.repeat(60))
    console.log(`📍 URL: http://localhost:${port}`)
    console.log(`🌍 Ambiente: ${process.env.NODE_ENV || 'development'}`)
    console.log(`🗄️  Banco: ${process.env.DB_DATABASE}@${process.env.DB_HOST}`)
    console.log('═'.repeat(60) + '\n')
})

// Tratamento de encerramento gracioso
process.on('SIGTERM', async () => {
    console.log('🛑 SIGTERM recebido. Encerrando servidor...')
    await pool.end()
    process.exit(0)
})

process.on('SIGINT', async () => {
    console.log('\n🛑 SIGINT recebido. Encerrando servidor...')
    await pool.end()
    process.exit(0)
})