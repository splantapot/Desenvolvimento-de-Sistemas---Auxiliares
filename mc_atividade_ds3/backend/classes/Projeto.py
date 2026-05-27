class Projeto:
    def __init__(self, data: tuple):
        self.id = data[0]
        self.nome_projeto = data[1]
        self.descricao = data[2]
        self.data_inicio = data[3]
        self.data_fim = data[4]
        self.status = data[5]
        self.id_usuario = data[6]
    
    def __str__(self) -> str:
        return f"{self.id}|{self.nome_projeto}|{self.descricao}|{self.data_inicio}|{self.data_fim}|{self.status}|{self.id_usuario}"
    
    def to_dict(self):
        return {
            "id": self.id,
            "nome_projeto": self.nome_projeto,
            "descricao": self.descricao,
            "data_inicio": self.data_inicio,
            "data_fim": self.data_fim,
            "status": self.status,
            "id_usuario": self.id_usuario
        }
