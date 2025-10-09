import 'dotenv/config'
import mysql from 'mysql2/promise'

const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: parseInt(process.env.DB_PORT) || 3306,
    
    // CORREÇÃO: Habilitando SSL, mas desativando a verificação de certificado
    ssl: {
        rejectUnauthorized: false
    },
    // -------------------------------------------------------------------
    
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}

async function testConnection() {
    console.log('╔═══════════════════════════════════════════════════════╗')
    console.log('║        🔍 TESTE DE CONEXÃO - AZURE MYSQL              ║')
    console.log('╚═══════════════════════════════════════════════════════╝\n')
    
    console.log('📋 Configurações:')
    console.log(`  Host: ${dbConfig.host}`)
    console.log(`  Banco: ${dbConfig.database}`)
    console.log(`  Usuário: ${dbConfig.user}`)
    console.log(`  Porta: ${dbConfig.port}`)
    
    // Log ajustado para refletir a nova configuração SSL
    const sslStatus = dbConfig.ssl && dbConfig.ssl.rejectUnauthorized === false ? 'Habilitado (Verificação Ignorada)' : 'Desabilitado';
    console.log(`  SSL: ${sslStatus}\n`) 
    
    let connection
    
    try {
        console.log('🔌 Tentando conectar...')
        connection = await mysql.createConnection(dbConfig)
        console.log('✅ Conexão estabelecida com sucesso!\n')
        
        // Teste 1: Query simples
        console.log('🔍 Teste 1: Query básica SELECT...')
        const [rows] = await connection.execute('SELECT DATABASE() as db, VERSION() as version, NOW() as now')
        console.log('✅ Query executada!')
        console.log(`  Banco atual: ${rows[0].db}`)
        console.log(`  Versão MySQL: ${rows[0].version}`)
        console.log(`  Horário servidor: ${rows[0].now}\n`)
        
        // Teste 2: Listar tabelas
        console.log('📊 Teste 2: Verificando tabelas...')
        const [tables] = await connection.execute('SHOW TABLES')
        console.log(`✅ Encontradas ${tables.length} tabelas:`)
        tables.forEach(table => {
            console.log(`  • ${Object.values(table)[0]}`)
        })
        console.log('')
        
        // Teste 3: Verificar tabelas principais
        console.log('🔍 Teste 3: Verificando estrutura das tabelas principais...')
        
        const tablesToCheck = ['usuarios', 'prestadores', 'avaliacoes']
        
        for (const tableName of tablesToCheck) {
            try {
                const [columns] = await connection.execute(`DESCRIBE ${tableName}`)
                console.log(`  ✅ ${tableName} (${columns.length} colunas):`)
                columns.forEach(col => {
                    const key = col.Key ? ` [${col.Key}]` : ''
                    console.log(`    - ${col.Field} (${col.Type})${key}`)
                })
            } catch (error) {
                console.log(`  ❌ ${tableName} - não encontrada ou erro: ${error.message}`)
            }
        }
        console.log('')
        
        // Teste 4: Contar registros
        console.log('📈 Teste 4: Contando registros...')
        
        try {
            const [usuarios] = await connection.execute('SELECT COUNT(*) as total FROM usuarios')
            console.log(`  Usuários: ${usuarios[0].total}`)
        } catch (error) {
            console.log(`  ❌ Erro ao contar usuários: ${error.message}`)
        }
        
        try {
            const [prestadores] = await connection.execute('SELECT COUNT(*) as total FROM prestadores')
            console.log(`  Prestadores: ${prestadores[0].total}`)
        } catch (error) {
            console.log(`  ❌ Erro ao contar prestadores: ${error.message}`)
        }
        
        try {
            const [avaliacoes] = await connection.execute('SELECT COUNT(*) as total FROM avaliacoes')
            console.log(`  Avaliações: ${avaliacoes[0].total}`)
        } catch (error) {
            console.log(`  ❌ Erro ao contar avaliações: ${error.message}`)
        }
        console.log('')
        
        // Teste 5: Verificar senhas (se estão hasheadas)
        console.log('🔐 Teste 5: Verificando formato das senhas...')
        
        try {
            const [usuarios] = await connection.execute(
                'SELECT email, LEFT(senha, 4) as senha_inicio, LENGTH(senha) as senha_tamanho FROM usuarios LIMIT 5'
            )
            
            console.log('  Usuários (amostra):')
            usuarios.forEach(u => {
                const isHashed = u.senha_inicio.startsWith('$2b$') || u.senha_inicio.startsWith('$2a$')
                const status = isHashed ? '✅ Hasheada' : '⚠️  Texto simples'
                console.log(`    ${u.email}: ${status} (${u.senha_tamanho} chars)`)
            })
        } catch (error) {
            console.log(`  ❌ Erro ao verificar senhas: ${error.message}`)
        }
        
        try {
            const [prestadores] = await connection.execute(
                'SELECT email, LEFT(senha, 4) as senha_inicio, LENGTH(senha) as senha_tamanho FROM prestadores LIMIT 5'
            )
            
            console.log('  Prestadores (amostra):')
            prestadores.forEach(p => {
                const isHashed = p.senha_inicio.startsWith('$2b$') || p.senha_inicio.startsWith('$2a$')
                const status = isHashed ? '✅ Hasheada' : '⚠️  Texto simples'
                console.log(`    ${p.email}: ${status} (${p.senha_tamanho} chars)`)
            })
        } catch (error) {
            console.log(`  ❌ Erro ao verificar senhas: ${error.message}`)
        }
        console.log('')
        
        // Teste 6: Verificar se há backups
        console.log('💾 Teste 6: Verificando tabelas de backup...')
        try {
            const [backupUsuarios] = await connection.execute('SELECT COUNT(*) as total FROM usuarios_backup_senhas')
            console.log(`  ✅ usuarios_backup_senhas: ${backupUsuarios[0].total} registros`)
        } catch (error) {
            console.log('  ⚠️  usuarios_backup_senhas: Não encontrada (ainda não foi feita migração)')
        }
        
        try {
            const [backupPrestadores] = await connection.execute('SELECT COUNT(*) as total FROM prestadores_backup_senhas')
            console.log(`  ✅ prestadores_backup_senhas: ${backupPrestadores[0].total} registros`)
        } catch (error) {
            console.log('  ⚠️  prestadores_backup_senhas: Não encontrada (ainda não foi feita migração)')
        }
        console.log('')
        
        // Resumo final
        console.log('═'.repeat(60))
        console.log('╔═══════════════════════════════════════════════════════╗')
        console.log('║            ✅ TODOS OS TESTES CONCLUÍDOS!             ║')
        console.log('╚═══════════════════════════════════════════════════════╝')
        console.log('\n✅ Banco de dados está acessível e funcionando')
        console.log('✅ Você pode iniciar o servidor com: node server.js')
        console.log('✅ Se houver senhas em texto simples, execute: node migrate-passwords.js')
        console.log('\n' + '═'.repeat(60) + '\n')
        
    } catch (error) {
        console.log('\n' + '═'.repeat(60))
        console.error('╔═══════════════════════════════════════════════════════╗')
        console.error('║             ❌ ERRO NA CONEXÃO!                      ║')
        console.error('╚═══════════════════════════════════════════════════════╝')
        console.error('\n💥 Detalhes do erro:')
        console.error(`  Código: ${error.code}`)
        console.error(`  Mensagem: ${error.message}`)
        
        console.error('\n🔧 Possíveis soluções:\n')
        
        if (error.code === 'ENOTFOUND') {
            console.error('  ❌ HOST NÃO ENCONTRADO')
            console.error('  → Verifique se o host está correto no .env:')
            console.error(`    DB_HOST="${dbConfig.host}"`)
            console.error('  → Verifique sua conexão com a internet')
            console.error('  → Confirme que o servidor Azure está ativo')
            
        } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('  ❌ ACESSO NEGADO')
            console.error('  → Verifique o usuário no .env:')
            console.error(`    DB_USER="${dbConfig.user}"`)
            console.error('  → Verifique a senha no .env:')
            console.error('    DB_PASSWORD="***" (não mostrada por segurança)')
            console.error('  → Confirme as credenciais no portal Azure')
            
        } else if (error.code === 'ECONNREFUSED') {
            console.error('  ❌ CONEXÃO RECUSADA')
            console.error('  → Verifique se a porta está correta:')
            console.error(`    DB_PORT="${dbConfig.port}"`)
            console.error('  → Verifique se o firewall do Azure permite sua conexão (IP Público)')
            console.error('  → Confirme que o servidor MySQL está rodando')
            
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.error('  ❌ BANCO DE DADOS NÃO ENCONTRADO')
            console.error('  → Verifique o nome do banco no .env:')
            console.error(`    DB_DATABASE="${dbConfig.database}"`)
            console.error('  → Confirme que o banco existe no servidor Azure')
            
        } else if (error.code === 'ETIMEDOUT' || error.code === 'ECONNRESET') {
            console.error('  ❌ TIMEOUT / CONEXÃO RESETADA')
            console.error('  → O servidor pode estar sobrecarregado')
            console.error('  → Verifique as regras de firewall no Azure (o IP pode ter mudado)')
            
        } else {
            console.error('  ❌ ERRO DESCONHECIDO')
            console.error('  → Stack completo:')
            console.error(error.stack)
        }
        
        console.error('\n📝 Verifique o arquivo .env e o Firewall do Azure.')
        
        console.error('\n' + '═'.repeat(60) + '\n')
        process.exit(1)
        
    } finally {
        if (connection) {
            await connection.end()
            console.log('🔌 Conexão encerrada.')
        }
    }
}

// Executar o teste
testConnection()