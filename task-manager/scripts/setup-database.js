// Script para criar o banco de dados automaticamente
const mysql = require('mysql2/promise');

async function setupDatabase() {
  console.log('🚀 Iniciando configuração do banco de dados...\n');

  // Configuração do ambiente
  require('dotenv').config();

  const config = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  };

  const dbName = process.env.DB_NAME || 'task_manager';

  let connection;

  try {
    // Conectar ao MySQL (sem especificar o banco)
    console.log('📡 Conectando ao MySQL...');
    connection = await mysql.createConnection(config);
    console.log('✅ Conectado ao MySQL com sucesso!\n');

    // Criar o banco de dados se não existir
    console.log(`📦 Criando banco de dados "${dbName}"...`);
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS ${dbName} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    console.log(`✅ Banco de dados "${dbName}" criado/verificado!\n`);

    // Usar o banco de dados
    await connection.query(`USE ${dbName}`);

    // Criar tabela users
    console.log('👤 Criando tabela "users"...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Tabela "users" criada com sucesso!\n');

    // Criar tabela tasks
    console.log('📋 Criando tabela "tasks"...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id),
        INDEX idx_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✅ Tabela "tasks" criada com sucesso!\n');

    // Verificar se as tabelas foram criadas
    const [tables] = await connection.query('SHOW TABLES');
    console.log('📊 Tabelas no banco de dados:');
    tables.forEach((table) => {
      console.log(`   - ${Object.values(table)[0]}`);
    });

    console.log('\n🎉 Configuração completa! Banco de dados pronto para uso!\n');
    console.log('▶️  Agora você pode rodar: npm run dev\n');

  } catch (error) {
    console.error('\n❌ Erro durante a configuração:\n');

    if (error.code === 'ECONNREFUSED') {
      console.error('🔴 MySQL não está rodando!');
      console.error('   Solução:');
      console.error('   - Se instalou via MySQL Installer: Abra "Services" e inicie o serviço MySQL');
      console.error('   - Se instalou via XAMPP: Abra o XAMPP Control Panel e clique em "Start" no MySQL\n');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('🔴 Acesso negado! Verifique suas credenciais no arquivo .env');
      console.error('   DB_USER e DB_PASSWORD devem estar corretos\n');
    } else {
      console.error(error.message);
    }

    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

setupDatabase();
