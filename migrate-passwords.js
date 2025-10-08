import mysql from 'mysql2/promise'
import bcrypt from 'bcrypt'

// Configuração da conexão com o banco de dados Azure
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
        
        for (const usuario of usuarios) {
            try {
                // Verificar se a senha já está hasheada (bcrypt hash começa com $2b$ ou $2a$)
                if (usuario.senha.startsWith('$2b$') || usuario.senha.startsWith('$2a$')) {
                    console.log(`   ⏭️  ${usuario.email} - senha já está hasheada`)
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
        
        console.log(`\n   📈 Resumo USUARIOS: ${migrados} migrados, ${erros} erros, ${usuarios.length - migrados - erros} já hasheados`)
        
    } catch (error) {
        console.error('   ❌ Erro ao migrar usuários:', error.message)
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
        
        for (const prestador of prestadores) {
            try {
                // Verificar se a senha já está hasheada
                if (prestador.senha.startsWith('$2b$') || prestador.senha.startsWith('$2a$')) {
                    console.log(`   ⏭️  ${prestador.email} - senha já está hasheada`)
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
        
        console.log(`\n   📈 Resumo PRESTADORES: ${migrados} migrados, ${erros} erros, ${prestadores.length - migrados - erros} já hasheados`)
        
    } catch (error) {
        console.error('   ❌ Erro ao migrar prestadores:', error.message)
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
        
        await connection.execute(`
            INSERT INTO usuarios_backup_senhas (id, email, senha_original)
            SELECT id, email, senha