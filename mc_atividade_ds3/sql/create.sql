CREATE TABLE IF NOT EXISTS Usuario (
    id_usuario INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    senha TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS Projeto (
    id_projeto INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    nome_projeto TEXT NOT NULL,
    descricao TEXT NOT NULL,
    data_inicio TEXT NOT NULL,
    data_fim TEXT NOT NULL,
    status INTEGER NOT NULL,
    id_usuario INTEGER NOT NULL,
    FOREIGN KEY (id_usuario) REFERENCES Usuario(id_usuario)
);

CREATE TABLE IF NOT EXISTS Tarefa (
    id_tarefa INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    descricao TEXT NOT NULL,
    data_limite TEXT UNIQUE NOT NULL,
    status INTEGER NOT NULL,
    id_projeto INTEGER NOT NULL,
    FOREIGN KEY (id_projeto) REFERENCES Projeto(id_projeto)
);

/* STATUS
0 - Cancelada
1 - Em andamento
2 - Concluída
*/