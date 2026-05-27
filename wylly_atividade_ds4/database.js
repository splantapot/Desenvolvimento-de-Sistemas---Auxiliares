const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Conectando ao banco de dados
const db = new sqlite3.Database(path.join(__dirname, 'banco.db'), (err) => {
    if (err) {
        console.error("Erro ao abrir o banco de dados:", err.message);
    } else {
        console.log("Banco de dados conectado com sucesso.");
    }
});

// Função para verificar se o email já está cadastrado
function verificarEmailCadastrado(email, callback) {
    db.get('SELECT * FROM usuarios WHERE email = ?', [email], (err, row) => {
        if (err) {
            return callback(err, null);
        }
        callback(null, row); // Retorna o usuário, ou null se não existir
    });
}

// Função para cadastrar um novo usuário
function cadastrarUsuario(nome, email, senha, callback) {
    db.run('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', [nome, email, senha], function(err) {
        if (err) {
            return callback(err);
        }
        callback(null, this.lastID); // Retorna o ID do novo usuário
    });
}

// Função para fazer login do usuário
function autenticarUsuario(email, senha, callback) {
    db.get('SELECT * FROM usuarios WHERE email = ? AND senha = ?', [email, senha], (err, row) => {
        if (err) {
            return callback(err, null);
        }
        callback(null, row); // Retorna o usuário, ou null se não encontrado
    });
}

// Função para obter os status
function obterStatus(callback) {
    const sql = 'SELECT * FROM status';
    db.all(sql, [], (err, rows) => {
        if (err) {
            callback(err, null);
        } else {
            callback(null, rows);
        }
    });
}

// Função para cadastrar proposta
function cadastrarProposta(usuario_id, titulo, descricao, valor, status_id, callback) {
    const sql = `INSERT INTO propostas (usuario_id, titulo, descricao, valor, status_id)
                 VALUES (?, ?, ?, ?, ?)`;
    db.run(sql, [usuario_id, titulo, descricao, valor, status_id], function(err) {
        callback(err);
    });
}

// Função para listar todas as propostas de um usuário
function listarPropostas(usuario_id, callback) {
    const sql = `SELECT * FROM propostas WHERE usuario_id = ?`;
    db.all(sql, [usuario_id], (err, rows) => {
        if (err) {
            callback(err, null);
        } else {
            callback(null, rows);
        }
    });
}

// Função para obter uma proposta por ID
function obterPropostaPorId(usuario_id, proposta_id, callback) {
    const sql = `SELECT * FROM propostas WHERE usuario_id = ? AND id = ?`;
    db.get(sql, [usuario_id, proposta_id], (err, row) => {
        if (err) {
            callback(err, null);
        } else {
            callback(null, row);
        }
    });
}

// Função para listar todos os status
function listarStatus(callback) {
    const sql = `SELECT * FROM status`;
    db.all(sql, [], (err, rows) => {
        if (err) {
            callback(err, null);
        } else {
            callback(null, rows);
        }
    });
}

// Função para atualizar uma proposta
function atualizarProposta(proposta_id, titulo, descricao, valor, status_id, callback) {
    const sql = `UPDATE propostas SET titulo = ?, descricao = ?, valor = ?, status_id = ?, data_atualizacao = CURRENT_TIMESTAMP WHERE id = ?`;
    db.run(sql, [titulo, descricao, valor, status_id, proposta_id], function(err) {
        callback(err);
    });
}

// Função para excluir uma proposta
function excluirProposta(proposta_id, callback) {
    const sql = `DELETE FROM propostas WHERE id = ?`;
    db.run(sql, [proposta_id], function(err) {
        callback(err);
    });
}

function obterProposta(id, callback) {
    const sql = 'SELECT * FROM propostas WHERE id = ?';
    db.get(sql, [id], callback);
}

// Função para cadastrar um cliente
function cadastrarCliente(nome, email, telefone, endereco, callback) {
    const sql = 'INSERT INTO clientes (nome, email, telefone, endereco) VALUES (?, ?, ?, ?)';
    db.run(sql, [nome, email, telefone, endereco], callback);
}

// Função para listar todos os clientes
function listarClientes(callback) {
    const sql = 'SELECT * FROM clientes';
    db.all(sql, callback);
}

// Função para obter um cliente pelo ID
function obterCliente(id, callback) {
    const sql = 'SELECT * FROM clientes WHERE id = ?';
    db.get(sql, [id], callback);
}

// Função para atualizar um cliente
function atualizarCliente(id, nome, email, telefone, endereco, callback) {
    const sql = `UPDATE clientes SET nome = ?, email = ?, telefone = ?, endereco = ? WHERE id = ?`;
    db.run(sql, [nome, email, telefone, endereco, id], callback);
}

// Função para excluir um cliente
function excluirCliente(id, callback) {
    const sql = 'DELETE FROM clientes WHERE id = ?';
    db.run(sql, [id], callback);
}

// Função para listar todas as negociações
function listarNegociacoes(callback) {
    const sql = `
        SELECT negociacoes.id, propostas.titulo AS proposta, clientes.nome AS cliente, 
               negociacoes.descricao, status.nome AS status
        FROM negociacoes
        JOIN propostas ON negociacoes.proposta_id = propostas.id
        JOIN clientes ON negociacoes.cliente_id = clientes.id
        JOIN status ON negociacoes.status_id = status.id
    `;
    db.all(sql, [], (err, rows) => {
        callback(err, rows);
    });
}

// Função para obter os detalhes de uma negociação pelo ID
function obterNegociacao(id, callback) {
    const sql = `
        SELECT negociacoes.id, propostas.titulo AS proposta, clientes.nome AS cliente, 
               negociacoes.descricao, status.nome AS status,
               negociacoes.proposta_id, negociacoes.cliente_id, negociacoes.status_id
        FROM negociacoes
        JOIN propostas ON negociacoes.proposta_id = propostas.id
        JOIN clientes ON negociacoes.cliente_id = clientes.id
        JOIN status ON negociacoes.status_id = status.id
        WHERE negociacoes.id = ?
    `;
    db.get(sql, [id], (err, row) => {
        callback(err, row);
    });
}
// Função para cadastrar uma negociação
function cadastrarNegociacao(propostaId, clienteId, descricao, statusId, callback) {
    const sql = `
        INSERT INTO negociacoes (proposta_id, cliente_id, descricao, status_id)
        VALUES (?, ?, ?, ?)
    `;
    db.run(sql, [propostaId, clienteId, descricao, statusId], function(err) {
        callback(err, this.lastID); // this.lastID retorna o ID da última inserção
    });
}

// Função para atualizar uma negociação
function atualizarNegociacao(id, propostaId, clienteId, descricao, statusId, callback) {
    const sql = `
        UPDATE negociacoes
        SET proposta_id = ?, cliente_id = ?, descricao = ?, status_id = ?
        WHERE id = ?
    `;
    db.run(sql, [propostaId, clienteId, descricao, statusId, id], function(err) {
        callback(err);
    });
}

// Função para excluir uma negociação
function excluirNegociacao(id, callback) {
    const sql = "DELETE FROM negociacoes WHERE id = ?";
    db.run(sql, [id], function(err) {
        callback(err);
    });
}


module.exports = {
    verificarEmailCadastrado,
    cadastrarUsuario,
    autenticarUsuario,
    cadastrarProposta,
    obterStatus,
    listarPropostas,
    obterPropostaPorId,
    listarStatus,
    atualizarProposta,
    excluirProposta,
    obterProposta,
    cadastrarCliente,
    listarClientes,
    obterCliente,
    atualizarCliente,
    excluirCliente,
    listarNegociacoes,
    obterNegociacao,
    cadastrarNegociacao,
    atualizarNegociacao,
    excluirNegociacao
};