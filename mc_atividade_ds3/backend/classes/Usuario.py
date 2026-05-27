class Usuario:
    def __init__(self, data: tuple):
        self.id = data[0]
        self.nome = data[1]
        self.email = data[2]
        self.senha = data[3]
    
    def __str__(self) -> str:
        return f"{self.id}|{self.nome}|{self.email}|{self.senha}"
    
    def to_dict(self):
        return {
            "id": self.id,
            "nome": self.nome,
            "email": self.email,
            "senha": self.senha
        }