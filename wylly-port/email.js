const nodemailer = require('nodemailer');
require('dotenv').config();

// Configuração do transporte
const transporter = nodemailer.createTransport({
    service: 'gmail', // Exemplo usando Gmail
    auth: {
        user: process.env.APP_EMAIL, // Seu email
        pass: process.env.APP_SENHA  // Senha ou App Password
    }
});

// Função genérica para criar e enviar email
function enviarEmail(from, to, subject, text) {
    const mailOptions = {
        from,    // Remetente
        to,      // Destinatário
        subject, // Assunto
        text,    // Corpo do email
    };

    // Enviando o email
    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.error('Erro ao enviar email:', error);
            return;
        }
        console.log('Email enviado com sucesso:', info.response);
    });
}

module.exports = { enviarEmail };