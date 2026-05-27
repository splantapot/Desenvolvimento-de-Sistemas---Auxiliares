const usuario = `
    CREATE TABLE IF NOT EXISTS usuario (
        id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
        nome VARCHAR(255) NOT NULL,
        email VARCHAR(200) NOT NULL,
        senha VARCHAR(200) NOT NULL
    ); 
`

const transacao = `
    CREATE TABLE IF NOT EXISTS transacao (
        id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL,
        descricao VARCHAR(1000) NOT NULL,
        valor REAL NOT NULL,
        data VARCHAR(100) NOT NULL,
        categoria_id INTEGER NOT NULL,
        FOREIGN KEY (usuario_id) REFERENCES usuario(id),
        FOREIGN KEY (categoria_id) REFERENCES categoria(id)
    );
`

const relatorio = `
    CREATE TABLE IF NOT EXISTS relatorio (
        id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
        descricao VARCHAR(1000) NOT NULL,
        data VARCHAR(100) NOT NULL
    );
`
const categoria = `
    CREATE TABLE IF NOT EXISTS categoria (
        id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
        descricao VARCHAR(1000) NOT NULL
    );
`

module.exports = {
    usuario,
    transacao,
    relatorio,
    categoria
}