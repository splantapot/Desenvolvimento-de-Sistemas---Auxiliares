class Tarefa:
    def __init__(self, data: tuple):
        self.id = data[0]
        self.descricao = data[1]
        self.data_limite = data[2]
        self.status = data[3]
        self.id_projeto = data[4]
    
    def __str__(self) -> str:
        return f"{self.id}|{self.descricao}|{self.data_limite}|{self.status}|{self.id_projeto}"
    
    def to_dict(self):
        return {
            "id": self.id,
            "descricao": self.descricao,
            "data_limite": self.data_limite,
            "status": self.status,
            "id_projeto": self.id_projeto
        }
