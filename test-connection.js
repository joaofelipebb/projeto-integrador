import mysql from 'mysql2/promise'

const dbConfig = {
    host: "mysqlsrvunivesp.mysql.database.azure.com",
    user: "mysqladmin",
    password: "{S&gurO2025}",
    database: "condominio",
    port: 3306,
    ssl: {
        rejectUnauthorized: false
    }
}

async function testConnection() {
    console.log('🔍 Testando conexão com Azure MySQL...\n')
    console.log('📋 Configurações:')
    console.log(`   Host: ${dbConfig.host}`)
    console.log(`   Banco: ${dbConfig.database}`)
    console.log(`   Porta: ${dbConfig.port}`)
    console.log(`   SSL: Habilitado\n`)
    
    let connection
    
    try {
        console.log('🔌 Conectando...')
        connection = await mysql.createConnection(dbConfig)
        console.log('✅ Conexão estabelecida com sucesso!\n')
        
        // Testar uma query simples
        console.log('🔍 Testando query SELECT...')
        const [rows] = await connection.execute('SELECT DATABASE() as db, VERSION() as version')
        console.log('✅ Query executada com sucesso!')
        console.log(`   Banco atual: ${rows[0].db}`)
        console.log(`   Versão MySQL: ${rows[0].version}\n`)
        
        // Verificar tabelas
        console.log('📊 Verificando tabelas...')
        const [tables] = await connection.execute('SHOW TABLES')
        console.log(`✅ Encontradas ${tables.length} tabelas:`)
        tables.forEach(table => {
            console.log(`   • ${Object.values(table)[0]}`)
        })
        
        // Contar registros nas tabelas principais
        console.log('\n📈 Contando registros...')
        
        const [usuarios] = await connection.execute('SELECT COUNT(*) as total FROM usuarios')
        console.log(`   Usuários: ${usuarios[0].total}`)
        
        const [prestadores] = await connection.execute('SELECT COUNT(*) as total FROM prestadores')
        console.log(`   Prestadores: ${prestadores[0].total}`)
        
        const [avaliacoes] = await connection.execute('SELECT COUNT(*) as total FROM avaliacoes')
        console.log(`   Avaliações: ${avaliacoes[0].total}`)
        
        console.log('\n' + '═'.repeat(60))
        console.log('✅ TODOS OS TESTES PASSARAM!')
        console.log('   Sua aplicação está pronta para se conectar ao banco.')
        console.log('═'.repeat(60) + '\n')
        
    } catch (error) {
        console.error('\n' + '═'.repeat(60))
        console.error('❌ ERRO NA CONEXÃO!')
        console.error('═'.repeat(60))
        console.error('\n💥 Detalhes do erro:')
        console.error(`   Código: ${error.code}`)
        console.error(`   Mensagem: ${error.message}`)
        
        console.error('\n🔧 Possíveis soluções:')
        
        if (error.code === 'ENOTFOUND') {
            console.error('   • Verifique se o host está correto')
            console.error('   • Confirme que tem acesso à internet')
        } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('   • Verifique o usuário e senha')
            console.error('   • Confirme as permissões no Azure')
        } else if (error.code === 'ECONNREFUSED') {
            console.error('   • Verifique se o servidor MySQL está ativo')
            console.error('   • Confirme a porta 3306')
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.error('   • Verifique se o banco "condominio" existe')
            console.error('   • Confirme o nome do banco')
        }
        
        console.error('\n')
        process.exit(1)
        
    } finally {
        if (connection) {
            await connection.end()
            console.log('🔌 Conexão encerrada.\n')
        }
    }
}

testConnection()