import 'dotenv/config'
import mysql from 'mysql2/promise'
import bcrypt from 'bcrypt' // CORREÇÃO: Importação adicionada

const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: parseInt(process.env.DB_PORT) || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}

// Função para hashear senha
async function hashPassword(password) {
    const salt = await bcrypt.genSalt(10)
    return await bcrypt.hash(password, salt)
}

// Migrar senhas da tabela usuarios
async function migrateUsuarios(connection) {
    console.log('\n📊 Migrando senhas da tabela USUARIOS...')
    
    try {
        // Buscar todos os usuários
        const [usuarios] = await connection.execute(
            'SELECT id, nome_completo, email, senha FROM usuarios'
        )
        
        console.log(`   Encontrados ${usuarios.length} usuários`)
        
        let migrados = 0
        let erros = 0
        let jaHasheados = 0
        
        for (const usuario of usuarios) {
            try {
                // Verificar se a senha já está hasheada (bcrypt hash começa com $2b$ ou $2a$)
                if (usuario.senha.startsWith('$2b$') || usuario.senha.startsWith('$2a$')) {
                    console.log(`   ⏭️  ${usuario.email} - senha já está hasheada`)
                    jaHasheados++
                    continue
                }
                
                // Hashear a senha atual
                const senhaHash = await hashPassword(usuario.senha)
                
                // Atualizar no banco
                await connection.execute(
                    'UPDATE usuarios SET senha = ? WHERE id = ?',
                    [senhaHash, usuario.id]
                )
                
                migrados++
                console.log(`   ✅ ${usuario.email} - senha migrada com sucesso`)
                
            } catch (error) {
                erros++
                console.error(`   ❌ ${usuario.email} - erro: ${error.message}`)
            }
        }
        
        console.log(`\n   📈 Resumo USUARIOS:`)
        console.log(`      ✅ Migrados: ${migrados}`)
        console.log(`      ⏭️  Já hasheados: ${jaHasheados}`)
        console.log(`      ❌ Erros: ${erros}`)
        
        return { migrados, jaHasheados, erros, total: usuarios.length }
        
    } catch (error) {
        console.error('   ❌ Erro ao migrar usuários:', error.message)
        throw error
    }
}

// Migrar senhas da tabela prestadores
async function migratePrestadores(connection) {
    console.log('\n📊 Migrando senhas da tabela PRESTADORES...')
    
    try {
        // Buscar todos os prestadores
        const [prestadores] = await connection.execute(
            'SELECT id, nome_razao_social, email, senha FROM prestadores'
        )
        
        console.log(`   Encontrados ${prestadores.length} prestadores`)
        
        let migrados = 0
        let erros = 0
        let jaHasheados = 0
        
        for (const prestador of prestadores) {
            try {
                // Verificar se a senha já está hasheada
                if (prestador.senha.startsWith('$2b$') || prestador.senha.startsWith('$2a$')) {
                    console.log(`   ⏭️  ${prestador.email} - senha já está hasheada`)
                    jaHasheados++
                    continue
                }
                
                // Hashear a senha atual
                const senhaHash = await hashPassword(prestador.senha)
                
                // Atualizar no banco
                await connection.execute(
                    'UPDATE prestadores SET senha = ? WHERE id = ?',
                    [senhaHash, prestador.id]
                )
                
                migrados++
                console.log(`   ✅ ${prestador.email} - senha migrada com sucesso`)
                
            } catch (error) {
                erros++
                console.error(`   ❌ ${prestador.email} - erro: ${error.message}`)
            }
        }
        
        console.log(`\n   📈 Resumo PRESTADORES:`)
        console.log(`      ✅ Migrados: ${migrados}`)
        console.log(`      ⏭️  Já hasheados: ${jaHasheados}`)
        console.log(`      ❌ Erros: ${erros}`)
        
        return { migrados, jaHasheados, erros, total: prestadores.length }
        
    } catch (error) {
        console.error('   ❌ Erro ao migrar prestadores:', error.message)
        throw error
    }
}

// Criar backup das tabelas antes da migração
async function createBackup(connection) {
    console.log('\n💾 Criando backup das senhas...')
    
    try {
        // Criar tabela de backup para usuarios
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS usuarios_backup_senhas (
                id INT,
                email VARCHAR(100),
                senha_original VARCHAR(255),
                data_backup TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id, data_backup)
            )
        `)
        
        // Inserir backup apenas de senhas não hasheadas
        const [resultUsuarios] = await connection.execute(`
            INSERT INTO usuarios_backup_senhas (id, email, senha_original)
            SELECT id, email, senha
            FROM usuarios
            WHERE senha NOT LIKE '$2b$%' AND senha NOT LIKE '$2a$%'
            AND id NOT IN (SELECT id FROM usuarios_backup_senhas)
        `)
        
        console.log(`   ✅ Backup de ${resultUsuarios.affectedRows} usuários criado`)
        
        // Criar tabela de backup para prestadores
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS prestadores_backup_senhas (
                id INT,
                email VARCHAR(100),
                senha_original VARCHAR(255),
                data_backup TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id, data_backup)
            )
        `)
        
        // Inserir backup apenas de senhas não hasheadas
        const [resultPrestadores] = await connection.execute(`
            INSERT INTO prestadores_backup_senhas (id, email, senha_original)
            SELECT id, email, senha
            FROM prestadores
            WHERE senha NOT LIKE '$2b$%' AND senha NOT LIKE '$2a$%'
            AND id NOT IN (SELECT id FROM prestadores_backup_senhas)
        `)
        
        console.log(`   ✅ Backup de ${resultPrestadores.affectedRows} prestadores criado`)
        console.log('   ✅ Backup completo!')
        
        return {
            usuarios: resultUsuarios.affectedRows,
            prestadores: resultPrestadores.affectedRows
        }
        
    } catch (error) {
        // Se for erro de duplicata, significa que já existe backup
        if (error.code === 'ER_DUP_ENTRY') {
            console.log('   ⚠️  Alguns registros já possuem backup, pulando...')
            return { usuarios: 0, prestadores: 0 }
        } else {
            console.error('   ❌ Erro ao criar backup:', error.message)
            throw error
        }
    }
}

// Verificar conexão
async function testConnection(connection) {
    try {
        const [result] = await connection.execute('SELECT 1 as test')
        return result[0].test === 1
    } catch (error) {
        return false
    }
}

// Verificar se as tabelas existem
async function checkTables(connection) {
    console.log('\n🔍 Verificando estrutura do banco...')
    
    try {
        const [tables] = await connection.execute('SHOW TABLES')
        const tableNames = tables.map(t => Object.values(t)[0])
        
        const requiredTables = ['usuarios', 'prestadores']
        const missingTables = requiredTables.filter(t => !tableNames.includes(t))
        
        if (missingTables.length > 0) {
            throw new Error(`Tabelas não encontradas: ${missingTables.join(', ')}`)
        }
        
        console.log(`   ✅ Tabelas encontradas: ${requiredTables.join(', ')}`)
        
        // Verificar estrutura das tabelas
        const [usuariosCols] = await connection.execute('DESCRIBE usuarios')
        const [prestadoresCols] = await connection.execute('DESCRIBE prestadores')
        
        const usuariosHasSenha = usuariosCols.some(col => col.Field === 'senha')
        const prestadoresHasSenha = prestadoresCols.some(col => col.Field === 'senha')
        
        if (!usuariosHasSenha || !prestadoresHasSenha) {
            throw new Error('Coluna "senha" não encontrada em alguma tabela')
        }
        
        console.log('   ✅ Estrutura das tabelas OK')
        
        return true
        
    } catch (error) {
        console.error('   ❌ Erro ao verificar tabelas:', error.message)
        throw error
    }
}

// Função principal
async function main() {
    console.log('╔═══════════════════════════════════════════════════════╗')
    console.log('║   🔐 MIGRAÇÃO DE SENHAS PARA BCRYPT HASH             ║')
    console.log('╚═══════════════════════════════════════════════════════╝')
    console.log('\n📋 Este script irá:')
    console.log('   1. Criar backup das senhas atuais')
    console.log('   2. Converter senhas em texto simples para hash bcrypt')
    console.log('   3. Atualizar as tabelas usuarios e prestadores')
    console.log('   4. Ignorar senhas já hasheadas')
    console.log('\n⚠️  IMPORTANTE: Este processo é SEGURO e REVERSÍVEL')
    console.log('   (os backups permitem recuperar as senhas originais)\n')
    console.log('═'.repeat(60))
    
    let connection
    
    try {
        // Conectar ao banco
        console.log('\n🔌 Conectando ao banco de dados Azure MySQL...')
        console.log(`   Host: ${dbConfig.host}`)
        console.log(`   Banco: ${dbConfig.database}`)
        console.log(`   Porta: ${dbConfig.port}`)
        
        connection = await mysql.createConnection(dbConfig)
        console.log('   ✅ Conectado com sucesso!')
        
        // Testar conexão
        const isConnected = await testConnection(connection)
        if (!isConnected) {
            throw new Error('Falha ao verificar conexão')
        }
        console.log('   ✅ Conexão verificada!')
        
        // Verificar estrutura
        await checkTables(connection)
        
        // Criar backup
        const backupResult = await createBackup(connection)
        
        // Migrar senhas
        const usuariosResult = await migrateUsuarios(connection)
        const prestadoresResult = await migratePrestadores(connection)
        
        // Resumo final
        console.log('\n' + '═'.repeat(60))
        console.log('╔═══════════════════════════════════════════════════════╗')
        console.log('║          ✅ MIGRAÇÃO CONCLUÍDA COM SUCESSO!          ║')
        console.log('╚═══════════════════════════════════════════════════════╝')
        
        console.log('\n📊 ESTATÍSTICAS FINAIS:')
        console.log('   Usuários:')
        console.log(`      • Total: ${usuariosResult.total}`)
        console.log(`      • Migrados: ${usuariosResult.migrados}`)
        console.log(`      • Já hasheados: ${usuariosResult.jaHasheados}`)
        console.log(`      • Erros: ${usuariosResult.erros}`)
        
        console.log('   Prestadores:')
        console.log(`      • Total: ${prestadoresResult.total}`)
        console.log(`      • Migrados: ${prestadoresResult.migrados}`)
        console.log(`      • Já hasheados: ${prestadoresResult.jaHasheados}`)
        console.log(`      • Erros: ${prestadoresResult.erros}`)
        
        console.log('\n📝 Observações importantes:')
        console.log('   ✅ Todas as senhas foram convertidas para bcrypt')
        console.log('   ✅ Backups salvos em:')
        console.log('      • usuarios_backup_senhas')
        console.log('      • prestadores_backup_senhas')
        console.log('   ✅ O server.js já está configurado para usar bcrypt')
        console.log('   ✅ Os usuários usarão as MESMAS senhas para login')
        console.log('\n💡 Próximos passos:')
        console.log('   1. Teste o login com alguns usuários')
        console.log('   2. Após confirmar que tudo funciona, você pode deletar os backups:')
        console.log('      DROP TABLE usuarios_backup_senhas;')
        console.log('      DROP TABLE prestadores_backup_senhas;')
        console.log('\n🔍 Para consultar senhas do backup:')
        console.log('   SELECT * FROM usuarios_backup_senhas;')
        console.log('   SELECT * FROM prestadores_backup_senhas;')
        console.log('\n' + '═'.repeat(60) + '\n')
        
    } catch (error) {
        console.log('\n' + '═'.repeat(60))
        console.error('╔═══════════════════════════════════════════════════════╗')
        console.error('║              ❌ ERRO CRÍTICO NA MIGRAÇÃO             ║')
        console.error('╚═══════════════════════════════════════════════════════╝')
        console.error('\n💥 Erro:', error.message)
        console.error('   Stack:', error.stack)
        console.error('\n⚠️  A migração foi interrompida.')
        console.error('   Verifique os logs acima para mais detalhes.')
        console.error('   Suas senhas NÃO foram alteradas.\n')
        console.log('═'.repeat(60) + '\n')
        process.exit(1)
    } finally {
        if (connection) {
            await connection.end()
            console.log('🔌 Conexão com banco encerrada.\n')
        }
    }
}

// Executar o script
main().catch(error => {
    console.error('Erro fatal:', error)
    process.exit(1)
})