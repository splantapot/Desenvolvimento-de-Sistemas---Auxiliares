from flask import Flask, render_template, redirect, session, request, jsonify
from pycode.classes import Database, Usuario
import os, requests
from dotenv import load_dotenv

#Load .env
load_dotenv()

SENDGRID_API_KEY = os.getenv('API_KEY')
MEU_EMAIL = 'mariaclara07.sm@gmail.com'

def criar_tabela_usuarios():
    with Database() as db:
        db.execute('''
            CREATE TABLE IF NOT EXISTS usuarios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nome TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                senha TEXT NOT NULL,
                data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        print("Tabela 'usuarios' criada com sucesso!")

criar_tabela_usuarios()

app = Flask(__name__)
app.secret_key = 'log_key'

#rota principal
@app.route('/', methods=['GET','POST'])
def pageLogin():
    if (request.method == 'POST'):
        email = request.form.get('email')
        senha = request.form.get('senha')
        user = Usuario.buscarUsuarioPorEmail(email)
        if (user):
            myUser = Usuario(user)
            print(senha)
            print(myUser.senha)
            print(senha == myUser.senha)
            if (senha == myUser.senha):
                return render_template('portfolio.html')
        return redirect('/?e=1')
    
    return render_template('login.html')

@app.route('/add', methods=['GET','POST'])
def pageCadastro():
    if (request.method == 'POST'):
        nome = request.form.get('nome')
        email = request.form.get('email')
        senha = request.form.get('senha')
        user = Usuario.buscarUsuarioPorEmail(email)
        if (not user):
            Usuario.cadastrar(nome, email, senha)
            return redirect('/')
        else:
            return redirect('/add?e=1')
    return render_template('cadastro.html')

@app.route('/logout')
def pageLogout():
    session.clear()
    return redirect('/')

@app.route('/reset-senha', methods=['GET', 'POST'])
def resetSenha():
    if request.method == 'POST':
        email = request.form.get('email')
        user = Usuario.buscarUsuarioPorEmail(email)

        if user:
            # Aqui você pode adicionar lógica para enviar um e-mail de redefinição de senha
            return redirect('/reset-senha?success=1')
        else:
            return redirect('/reset-senha?error=1')

    return render_template('reset_senha.html')

@app.route('/send-email', methods=['POST'])
def send_email():
    # Verificar que a requisição está enviando JSON
    if request.is_json:
        data = request.get_json()  # Obter os dados JSON
        subject = data['subject']
        to_email = data['to_email']
        message = data['message']

        # Definir os dados do e-mail
        email_data = {
            "personalizations": [{
                "to": [{"email": to_email}],
                "subject": subject
            }],
            "from": {"email": MEU_EMAIL},
            "content": [{
                "type": "text/plain",
                "value": message
            }]
        }

        # Enviar e-mail via SendGrid
        response = requests.post(
            "https://api.sendgrid.com/v3/mail/send",
            headers={"Authorization": f"Bearer {SENDGRID_API_KEY}"},
            json=email_data
        )

        if response.status_code == 202:
            return jsonify({"message": "E-mail enviado com sucesso!"}), 200
        else:
            return jsonify({"error": "Erro ao enviar e-mail."}), 500
    else:
        return jsonify({"error": "A requisição precisa ser em formato JSON."}), 400

if __name__ == '__main__':
    app.run(debug=True)