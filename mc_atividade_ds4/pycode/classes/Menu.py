class Menu:
    def __init__(self, data:tuple) -> None:
        self.menu_id = data[0]
        self.gerente_id = data[1]
        self.nome = data[2]
    
    def toJSON(self):
        return {
            "menu_id":self.menu_id,
            "gerente_id":self.gerente_id, 
            "nome":self.nome,
        }