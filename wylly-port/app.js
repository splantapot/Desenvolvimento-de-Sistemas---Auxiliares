const express = require('express');
const app = express();
const path = require('path');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose(); // Importa a biblioteca sqlite3
const { enviarEmail } = require('./email.js');
require('dotenv').config();

// Configuração do body-parser
app.use(bodyParser.urlencoded({ extended: true }));

// Servir arquivos estáticos (CSS)
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/images', express.static(path.join(__dirname, 'images')));

// Configuração do banco de dados SQLite
const db = new sqlite3.Database('./users.db', (err) => {
    if (err) {
        console.error("Erro ao conectar ao banco de dados: ", err.message);
    } else {
        console.log("Banco de dados conectado!");
    }
});

// Criar a tabela 'users' caso não exista
db.run(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        senha TEXT NOT NULL
    );
`);

function renderMessage(type, message, link = '/') {
    return `
        <div class="message ${type}">
            ${message}
            <a href="${link}">Voltar</a>
        </div>
    `;
}

// Rota GET para a página principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Rota POST para o login
app.post('/', (req, res) => {
    const { email, senha } = req.body;

    // Verificar se o usuário existe no banco de dados
    const query = 'SELECT * FROM users WHERE email = ?';
    db.get(query, [email], (err, row) => {
        if (err) {
            console.error("Erro ao verificar o usuário: ", err.message);
            return res.send(`
                <div style="padding: 20px; background-color: #f8d7da; color: #842029; border: 1px solid #f5c2c7; border-radius: 5px;">
                    <strong>Erro:</strong> Ocorreu um erro ao verificar o usuário. Tente novamente.
                </div>
                <a href="/" style="display: inline-block; margin-top: 10px; text-decoration: none; color: white; background: #004C99; padding: 10px 20px; border-radius: 5px;">Voltar para Login</a>
            `);
        }
        if (!row) {
            return res.send(`
                <div style="padding: 20px; background-color: #f8d7da; color: #842029; border: 1px solid #f5c2c7; border-radius: 5px;">
                    <strong>Erro:</strong> Usuário não encontrado.
                </div>
                <a href="/" style="display: inline-block; margin-top: 10px; text-decoration: none; color: white; background: #004C99; padding: 10px 20px; border-radius: 5px;">Voltar para Login</a>
            `);
        }

        // Comparar a senha informada
        if (row.senha === senha) {
            res.redirect('/menu');
        } else {
            res.send(`
                <div style="padding: 20px; background-color: #f8d7da; color: #842029; border: 1px solid #f5c2c7; border-radius: 5px;">
                    <strong>Erro:</strong> Senha incorreta.
                </div>
                <a href="/" style="display: inline-block; margin-top: 10px; text-decoration: none; color: white; background: #004C99; padding: 10px 20px; border-radius: 5px;">Voltar para Login</a>
            `);
        }
    });
});

// Rota POST para cadastrar novos usuários
app.post('/cadastrar', (req, res) => {
    const { nome, email, senha } = req.body;

    // Inserir novo usuário na tabela 'users'
    const query = 'INSERT INTO users (nome, email, senha) VALUES (?, ?, ?)';
    db.run(query, [nome, email, senha], function (err) {
        if (err) {
            console.error("Erro ao cadastrar o usuário: ", err.message);
            return res.send(`
                <div style="padding: 20px; background-color: #f8d7da; color: #842029; border: 1px solid #f5c2c7; border-radius: 5px;">
                    <strong>Erro:</strong> Não foi possível cadastrar o usuário. E-mail já existe ou outro erro ocorreu.
                </div>
                <a href="/" style="display: inline-block; margin-top: 10px; text-decoration: none; color: white; background: #004C99; padding: 10px 20px; border-radius: 5px;">Voltar para Login</a>
            `);
        }
        res.send(`
            <div style="padding: 20px; background-color: #d1e7dd; color: #0f5132; border: 1px solid #badbcc; border-radius: 5px;">
                <strong>Sucesso:</strong> Usuário cadastrado com sucesso!
            </div>
            <a href="/" style="display: inline-block; margin-top: 10px; text-decoration: none; color: white; background: #004C99; padding: 10px 20px; border-radius: 5px;">Voltar para Login</a>
        `);
    });
});

// Rota GET para a página do menu
app.get('/menu', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'page.html'));
});

app.post('/contato', (req, res) => {
    const {nome, email, mensagem} = req.body;
    enviarEmail(process.env.APP_EMAIL, process.env.APP_MEU_EMAIL, `Mensagem de: ${email} (${nome})`, mensagem)
    enviarEmail(process.env.APP_EMAIL, email, `Confimação da Mensagem em "Portfólio de Wylly"`, `Para: ${email} \nMensagem: ${mensagem}`)
    res.redirect('/menu')
});

const crypto = require('crypto'); // Para gerar um token seguro
const nodemailer = require('nodemailer'); // Para enviar e-mails

// Exemplo de armazenamento temporário de tokens (substitua por banco de dados em produção)
const resetTokens = {};

// Endpoint para recuperação de senha
app.post('/recuperar-senha', async (req, res) => {
    const { email } = req.body;

    // Verifique se o e-mail está registrado no banco de dados
    const query = 'SELECT * FROM users WHERE email = ?';
    db.get(query, [email], async (err, row) => {
        if (err) {
            console.error("Erro ao verificar o usuário: ", err.message);
            return res.send(renderMessage('error', 'Erro ao verificar o usuário. Tente novamente.'));
        }

        if (!row) {
            return res.send(renderMessage('error', 'E-mail não encontrado.'));
        }

        // Gerar um token único e seguro
        const token = crypto.randomBytes(32).toString('hex');
        resetTokens[token] = { email, expires: Date.now() + 3600000 }; // 1 hora

        // URL para redefinição de senha
        const resetUrl = `${req.protocol}://${req.get('host')}/alterar-senha/${token}`;

        // Configuração do Nodemailer para envio de e-mails
        const transporter = nodemailer.createTransport({
            service: 'Gmail', 
            auth: {
                user: process.env.APP_EMAIL,
                pass: process.env.APP_SENHA,
            },
        });

        try {
            await transporter.sendMail({
                from: process.env.APP_EMAIL,
                to: email,
                subject: 'Redefinição de senha',
                text: `Olá, você solicitou a redefinição de sua senha. Acesse o link para continuar: ${resetUrl}`,
                html: `<p>Olá,</p><p>Você solicitou a redefinição de sua senha. Clique no link abaixo para continuar:</p><a href="${resetUrl}">${resetUrl}</a>`,
            });

            return res.send(renderMessage('success', 'E-mail enviado com sucesso! Verifique sua caixa de entrada.'));
        } catch (error) {
            console.error(error);
            return res.send(renderMessage('error', 'Erro ao enviar o e-mail. Tente novamente mais tarde.'));
        }
    });
});

app.get('/alterar-senha/:token', (req, res) => {
    const { token } = req.params;
    // Verificar se o token é válido e não expirou
    const tokenData = resetTokens[token];
    if (!tokenData || tokenData.expires < Date.now()) {
        // Token inválido ou expirado
        return res.send(renderMessage('error', 'Token inválido ou expirado.', '/'));
    }

    // Token válido, renderiza o formulário de alteração de senha
    res.sendFile(path.join(__dirname, 'views', 'alterar-senha.html'));
});

// Endpoint para redefinir a senha
// Endpoint para redefinir a senha
app.post('/alterar-senha/:token', (req, res) => {
    const { token } = req.params;
    const { novaSenha } = req.body;

    // Verificar se o token é válido e não expirou
    const tokenData = resetTokens[token];
    if (!tokenData || tokenData.expires < Date.now()) {
        return res.status(400).json({ message: 'Token inválido ou expirado.' });
    }

    // Buscar o usuário no banco de dados com o e-mail associado ao token
    const query = 'SELECT * FROM users WHERE email = ?';
    db.get(query, [tokenData.email], (err, row) => {
        if (err) {
            console.error("Erro ao buscar o usuário no banco de dados:", err.message);
            return res.status(500).json({ message: 'Erro ao buscar o usuário no banco de dados.' });
        }

        if (!row) {
            return res.status(404).json({ message: 'Usuário não encontrado.' });
        }

        // Atualizar a senha do usuário no banco de dados
        const updateQuery = 'UPDATE users SET senha = ? WHERE email = ?';
        db.run(updateQuery, [novaSenha, tokenData.email], function(err) {
            if (err) {
                console.error("Erro ao atualizar a senha:", err.message);
                return res.status(500).json({ message: 'Erro ao atualizar a senha.' });
            }

            // Remover o token após o uso
            delete resetTokens[token];

            // Retornar uma resposta de sucesso
            return res.send(`
                <div style="padding: 20px; background-color: #d1e7dd; color: #0f5132; border: 1px solid #badbcc; border-radius: 5px;">
                    <strong>Sucesso:</strong> Senha alterada com sucesso!
                </div>
                <a href="/" style="display: inline-block; margin-top: 10px; text-decoration: none; color: white; background: #004C99; padding: 10px 20px; border-radius: 5px;">Voltar para Login</a>
            `);
        });
    });
});

// Iniciar o servidor
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
