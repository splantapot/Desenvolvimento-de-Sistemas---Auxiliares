from .Database import Database

class Usuario:
    def __init__(self, data:tuple) -> None:
        self.id = data[0]
        self.nome = data[1]
        self.email = data[2]
        self.senha = data[3]
    
    def toJSON(self):
        return {
            "id":self.gerente_id,
            "nome":self.nome,
            "email":self.email,
            "senha":self.senha
        }

    @staticmethod
    def cadastrar(nome, email, senha):
        with Database() as conn:
            cursor = conn.cursor()
            QUERY = '''INSERT INTO usuarios(nome, email, senha) VALUES (?,?,?)'''
            cursor.execute(QUERY, (nome, email, senha))
            conn.commit()

    @staticmethod
    def buscarUsuarioPorEmail(email):
        with Database() as conn:
            cursor = conn.cursor()
            QUERY = '''SELECT * FROM usuarios WHERE email = ?'''
            cursor.execute(QUERY, (email,))
            resultado = cursor.fetchall()
            try:
                return resultado[0] #caso haja
            except:
                return False #caso nao haja
    