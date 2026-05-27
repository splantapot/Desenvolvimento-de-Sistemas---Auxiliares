class MenuPrato:
    def __init__(self, data:tuple) -> None:
        self.rel_id = data[0]
        self.menu_id = data[1]
        self.prato_id = data[2]
        self.preco = data[3]
    
    def toJSON(self):
        return {
            "rel_id":self.rel_id,
            "menu_id":self.menu_id, 
            "prato_id":self.prato_id,
            "preco":self.preco
        }