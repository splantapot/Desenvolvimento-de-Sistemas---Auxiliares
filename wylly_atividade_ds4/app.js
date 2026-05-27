const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const session = require('express-session');
const db = require('./database'); // Importando o arquivo database.js

// Criação do aplicativo Express
const app = express();

// Configuração de Body-Parser para aceitar dados em formato URL-encoded e JSON
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Configuração de Sessão
app.use(session({
    secret: 'seu-segredo-aqui',
    resave: false,
    saveUninitialized: true
}));

// Definindo o motor de visualização como EJS
app.set('view engine', 'ejs');

// Definindo o diretório para as views (arquivos EJS e HTML)
app.set('views', path.join(__dirname, 'html'));

// Servindo arquivos estáticos como CSS
app.use('/css', express.static(path.join(__dirname, 'css')));

// Middleware para verificar se o usuário está logado
function verificarAutenticacao(req, res, next) {
    if (req.session.usuarioId) {
        return next();
    } else {
        return res.redirect('/'); // Redireciona para a página de login se não estiver logado
    }
}

// Rota para a página de login (usando EJS)
app.get('/', (req, res) => {
    res.render('usuario_login');  // Renderiza o arquivo usuario_login.ejs
});

// Rota para processar o login (POST)
app.post('/login', (req, res) => {
    const { email, senha } = req.body;

    // Usando a função de autenticação do database.js
    db.autenticarUsuario(email, senha, (err, row) => {
        if (err) {
            return res.status(500).send('Erro no banco de dados.');
        }
        if (row) {
            req.session.usuarioId = row.id; // Salvar o ID do usuário na sessão
            res.redirect('/menu');
        } else {
            res.send('Credenciais inválidas. <a href="/">Voltar</a>');
        }
    });
});

// Rota para a página de cadastro (usuário)
app.get('/cadastro', (req, res) => {
    res.render('usuario_cadastro');  // Renderiza o arquivo usuario_cadastro.ejs
});

// Rota para processar o cadastro do usuário
app.post('/cadastro', (req, res) => {
    const { nome, email, senha, confirmar_senha } = req.body;

    // Verifica se as senhas são iguais
    if (senha !== confirmar_senha) {
        return res.send('As senhas não coincidem.');
    }

    // Usando a função de verificar email do database.js
    db.verificarEmailCadastrado(email, (err, row) => {
        if (err) {
            return res.status(500).send('Erro no banco de dados.');
        }
        if (row) {
            return res.send('Este email já está cadastrado.');
        }

        // Criptografando a senha (você pode usar uma biblioteca como bcrypt para isso)
        const senhaCriptografada = senha;  // Substitua por uma criptografia real!

        // Usando a função de cadastro do database.js
        db.cadastrarUsuario(nome, email, senhaCriptografada, (err, userId) => {
            if (err) {
                return res.status(500).send('Erro ao cadastrar usuário.');
            }
            // Redireciona para a página de login após o cadastro
            res.send('Cadastro realizado com sucesso! <a href="/">Faça login</a>');
        });
    });
});

// Rota de logout
app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).send('Erro ao sair.');
        }
        res.redirect('/');
    });
});

// Rota para o menu principal (apenas para usuários logados)
app.get('/menu', verificarAutenticacao, (req, res) => {
    res.render('menu');  // Renderiza o arquivo menu.ejs
});

// Rota para a página de cadastro de proposta (usando EJS)
app.get('/proposta/cadastro', verificarAutenticacao, (req, res) => {
    // Consultar os status disponíveis no banco
    db.obterStatus((err, status) => {
        if (err) {
            return res.status(500).send('Erro ao obter status.');
        }
        // Renderiza a página de cadastro de proposta com os status
        res.render('proposta_cadastro', { status: status, usuarioId: req.session.usuarioId });
    });
});

// Rota para processar o cadastro da proposta (POST)
app.post('/proposta/cadastro', verificarAutenticacao, (req, res) => {
    const { titulo, descricao, valor, status_id, usuario_id } = req.body;

    // Verificar se todos os campos foram preenchidos
    if (!titulo || !descricao || !valor || !status_id) {
        return res.send('Por favor, preencha todos os campos.');
    }

    // Usando a função de cadastro da proposta do database.js
    db.cadastrarProposta(usuario_id, titulo, descricao, valor, status_id, (err) => {
        if (err) {
            return res.status(500).send('Erro ao cadastrar proposta.');
        }
        res.send('Proposta cadastrada com sucesso! <a href="/menu">Voltar ao menu</a>');
    });
});

// Rota para listar as propostas do usuário (usando EJS)
app.get('/proposta/listar', verificarAutenticacao, (req, res) => {
    const usuarioId = req.session.usuarioId;

    // Consultar todas as propostas do usuário
    db.listarPropostas(usuarioId, (err, propostas) => {
        if (err) {
            return res.status(500).send('Erro ao listar propostas.');
        }
        
        // Consultar os status para associar o nome do status a cada proposta
        db.listarStatus((err, status) => {
            if (err) {
                return res.status(500).send('Erro ao listar status.');
            }

            // Associar o nome do status com cada proposta
            propostas.forEach((proposta) => {
                const statusS = status.find(s => s.id === proposta.status_id);
                proposta.status_nome = statusS ? statusS.nome : 'Desconhecido';
            });

            // Renderiza a página com a lista de propostas
            res.render('proposta_listar', { propostas: propostas });
        });
    });
});

// Rota para a página de edição de proposta (GET)
app.get('/proposta/editar/:id', verificarAutenticacao, (req, res) => {
    const propostaId = req.params.id;

    // Consultar a proposta no banco de dados
    db.obterProposta(propostaId, (err, proposta) => {
        if (err || !proposta) {
            return res.status(404).send('Proposta não encontrada.');
        }

        // Consultar os status disponíveis para o formulário
        db.obterStatus((err, status) => {
            if (err) {
                return res.status(500).send('Erro ao obter status.');
            }

            // Renderiza a página de edição com os dados da proposta e os status
            res.render('proposta_editar', { proposta, status });
        });
    });
});
// Rota para processar a atualização da proposta (POST)
app.post('/proposta/editar/:id', verificarAutenticacao, (req, res) => {
    const propostaId = req.params.id;
    const { titulo, descricao, valor, status_id } = req.body;

    // Verificar se todos os campos foram preenchidos
    if (!titulo || !descricao || !valor || !status_id) {
        return res.send('Por favor, preencha todos os campos.');
    }

    // Atualizar a proposta no banco de dados
    db.atualizarProposta(propostaId, titulo, descricao, valor, status_id, (err) => {
        if (err) {
            return res.status(500).send('Erro ao atualizar proposta.');
        }
        res.redirect('/proposta/listar');  // Redireciona para a lista de propostas
    });
});
// Rota para excluir uma proposta (POST)
app.post('/proposta/excluir/:id', verificarAutenticacao, (req, res) => {
    const propostaId = req.params.id;

    // Excluir a proposta do banco de dados
    db.excluirProposta(propostaId, (err) => {
        if (err) {
            return res.status(500).send('Erro ao excluir proposta.');
        }
        res.redirect('/proposta/listar');  // Redireciona para a lista de propostas após a exclusão
    });
});


// Rota para excluir uma proposta (POST)
app.post('/proposta/excluir/:id', verificarAutenticacao, (req, res) => {
    const propostaId = req.params.id;

    // Excluir a proposta do banco de dados
    db.excluirProposta(propostaId, (err) => {
        if (err) {
            return res.status(500).send('Erro ao excluir proposta.');
        }
        res.redirect('/proposta/listar');
    });
});

// Rota para a página de cadastro de cliente (usando EJS)
app.get('/cliente/cadastro', verificarAutenticacao, (req, res) => {
    res.render('clientes_cadastro');  // Renderiza o arquivo clientes_cadastro.ejs
});

// Rota para processar o cadastro de cliente (POST)
app.post('/cliente/cadastro', verificarAutenticacao, (req, res) => {
    const { nome, email, telefone, endereco } = req.body;

    // Verificar se todos os campos foram preenchidos
    if (!nome || !email || !telefone || !endereco) {
        return res.send('Por favor, preencha todos os campos.');
    }

    // Usando a função de cadastro de cliente no banco de dados
    db.cadastrarCliente(nome, email, telefone, endereco, (err) => {
        if (err) {
            return res.status(500).send('Erro ao cadastrar cliente.');
        }
        res.send('Cliente cadastrado com sucesso! <a href="/cliente/listar">Ver clientes</a>');
    });
});

// Rota para listar os clientes (usando EJS)
app.get('/cliente/listar', verificarAutenticacao, (req, res) => {
    // Consultar todos os clientes
    db.listarClientes((err, clientes) => {
        if (err) {
            return res.status(500).send('Erro ao listar clientes.');
        }
        res.render('clientes_listar', { clientes: clientes });
    });
});

// Rota para a página de edição de cliente (GET)
app.get('/cliente/editar/:id', verificarAutenticacao, (req, res) => {
    const clienteId = req.params.id;

    // Consultar os dados do cliente no banco
    db.obterCliente(clienteId, (err, cliente) => {
        if (err || !cliente) {
            return res.status(404).send('Cliente não encontrado.');
        }
        res.render('clientes_editar', { cliente });
    });
});

// Rota para processar a atualização do cliente (POST)
app.post('/cliente/editar/:id', verificarAutenticacao, (req, res) => {
    const clienteId = req.params.id;
    const { nome, email, telefone, endereco } = req.body;

    // Verificar se todos os campos foram preenchidos
    if (!nome || !email || !telefone || !endereco) {
        return res.send('Por favor, preencha todos os campos.');
    }

    // Atualizar o cliente no banco de dados
    db.atualizarCliente(clienteId, nome, email, telefone, endereco, (err) => {
        if (err) {
            return res.status(500).send('Erro ao atualizar cliente.');
        }
        res.redirect('/cliente/listar');  // Redireciona para a lista de clientes
    });
});

// Rota para excluir um cliente (POST)
app.post('/cliente/excluir/:id', verificarAutenticacao, (req, res) => {
    const clienteId = req.params.id;

    // Excluir o cliente do banco de dados
    db.excluirCliente(clienteId, (err) => {
        if (err) {
            return res.status(500).send('Erro ao excluir cliente.');
        }
        res.redirect('/cliente/listar');  // Redireciona para a lista de clientes após a exclusão
    });
});

// Rota para exibir o formulário de cadastro de negociação
app.get('/negociacao/cadastro', verificarAutenticacao, (req, res) => {
    // Obter dados necessários para o formulário (clientes, propostas, status)
    const usuario_id = req.session.usuarioId
    db.listarClientes((err, clientes) => {
        db.listarPropostas(usuario_id, (err, propostas) => {
            db.listarStatus((err, status) => {
                res.render('negociacao_cadastro', { clientes, propostas, status });
            });
        });
    });
});

// Rota para processar o cadastro de negociação (POST)
app.post('/negociacao/cadastro', verificarAutenticacao, (req, res) => {
    const { propostaId, clienteId, descricao, statusId } = req.body;

    db.cadastrarNegociacao(propostaId, clienteId, descricao, statusId, (err) => {
        if (err) {
            return res.status(500).send('Erro ao cadastrar negociação.');
        }
        res.redirect('/negociacoes/listar');
    });
});

// Rota para listar as negociações
app.get('/negociacoes/listar', verificarAutenticacao, (req, res) => {
    db.listarNegociacoes((err, negociacoes) => {
        if (err) {
            return res.status(500).send('Erro ao listar negociações.');
        }
        res.render('negociacao_listar', { negociacoes });
    });
});

// Rota para processar a atualização de negociação
app.get('/negociacao/editar/:id', verificarAutenticacao, (req, res) => {
    const { id } = req.params;
    const usuario_id = req.session.usuarioId
    db.obterNegociacao(id, (err, negociacao) => {
        db.listarClientes((err, clientes) => {
            db.listarPropostas(usuario_id, (err, propostas) => {
                db.listarStatus((err, status) => {
                    res.render('negociacao_editar', { clientes, propostas, status, negociacao});
                });
            });
        });
    })
});

// Rota para processar a atualização de negociação
app.post('/negociacao/editar/:id', verificarAutenticacao, (req, res) => {
    const { id } = req.params;
    const { propostaId, clienteId, descricao, statusId } = req.body;

    db.atualizarNegociacao(id, propostaId, clienteId, descricao, statusId, (err) => {
        if (err) {
            return res.status(500).send('Erro ao atualizar negociação.');
        }
        res.redirect('/negociacoes/listar');
    });
});

// Rota para excluir uma negociação
app.post('/negociacao/excluir/:id', verificarAutenticacao, (req, res) => {
    const { id } = req.params;

    db.excluirNegociacao(id, (err) => {
        if (err) {
            return res.status(500).send('Erro ao excluir negociação.');
        }
        res.redirect('/negociacoes/listar');
    });
});


// Definindo a porta do servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor: http://localhost:${PORT}`);
});
