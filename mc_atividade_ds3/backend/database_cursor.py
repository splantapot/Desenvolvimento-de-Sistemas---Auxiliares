import sqlite3

BANCO_PATH:str = './banco.db'

#load
# conn = sqlite3.connect('./banco.db')
# cursor = conn.cursor()

# Cadastros
def cadastrarUsuario(nome:str, email:str, senha:str):
    conn = sqlite3.connect(BANCO_PATH) #
    cursor = conn.cursor() #
    QUERY:str = '''INSERT INTO Usuario(nome, email, senha) VALUES (?, ?, ?);'''
    cursor.execute(QUERY, (nome, email, senha))
    conn.commit()
    conn.close() #

def cadastrarProjeto(nome_projeto:str, descricao:str, data_inicio:str, data_fim:str, status:int, id_usuario:int):
    conn = sqlite3.connect(BANCO_PATH)
    cursor = conn.cursor()
    QUERY:str = '''INSERT INTO Projeto(nome_projeto, descricao, data_inicio, data_fim, status, id_usuario) VALUES (?,?,?,?,?,?);'''
    cursor.execute(QUERY, (nome_projeto, descricao, data_inicio, data_fim, status, id_usuario))
    conn.commit()
    conn.close()

def cadastrarTarefa(descricao:str, data_limite:str, status:int, id_projeto:int):
    conn = sqlite3.connect(BANCO_PATH)
    cursor = conn.cursor()
    QUERY:str = '''INSERT INTO Tarefa(descricao, data_limite, status, id_projeto) VALUES (?,?,?,?);'''
    cursor.execute(QUERY, (descricao, data_limite, status, id_projeto))
    conn.commit()
    conn.close()

# Atualizar

def concluirProjeto(id_projeto:int):
    conn = sqlite3.connect(BANCO_PATH)
    cursor = conn.cursor()
    QUERY:str = '''UPDATE Projeto SET status = 2 WHERE id_projeto = ?'''
    cursor.execute(QUERY, (id_projeto,))
    conn.commit()
    conn.close()

def concluirTarefa(id_tarefa:int):
    conn = sqlite3.connect(BANCO_PATH)
    cursor = conn.cursor()
    QUERY:str = '''UPDATE Tarefa SET status = 2 WHERE id_tarefa = ?;'''
    cursor.execute(QUERY, (id_tarefa,))
    conn.commit()
    conn.close()

# Excluir

def excluirProjeto(id_projeto:int):
    conn = sqlite3.connect(BANCO_PATH)
    cursor = conn.cursor()
    QUERY:str = '''DELETE FROM Projeto WHERE id_projeto = ?;'''
    cursor.execute(QUERY, (id_projeto,))
    conn.commit()
    conn.close()

def excluirTarefa(id_projeto:int):
    conn = sqlite3.connect(BANCO_PATH)
    cursor = conn.cursor()
    QUERY:str = '''DELETE FROM Tarefa WHERE id_tarefa = ?;'''
    cursor.execute(QUERY, (id_projeto,))
    conn.commit()
    conn.close()

# Buscar

def buscarUsuarioPorEmail(email:str):
    conn = sqlite3.connect(BANCO_PATH)
    cursor = conn.cursor()
    QUERY:str = '''SELECT * FROM Usuario WHERE email = ?;'''
    cursor.execute(QUERY, (email,))
    resultados = cursor.fetchall()
    conn.close()
    return resultados

def buscarProjetosDoUsuario(id:str):
    conn = sqlite3.connect(BANCO_PATH)
    cursor = conn.cursor()
    QUERY:str = '''SELECT * FROM Projeto WHERE id_usuario = ?;'''
    cursor.execute(QUERY, (id,))
    resultados = cursor.fetchall()
    conn.close()
    return resultados

def buscarTarefasDoProjeto(id_projeto:str):
    conn = sqlite3.connect(BANCO_PATH)
    cursor = conn.cursor()
    QUERY:str = '''SELECT * FROM Tarefa WHERE id_projeto = ?;'''
    cursor.execute(QUERY, (id_projeto,))
    resultados = cursor.fetchall()
    conn.close()
    return resultados