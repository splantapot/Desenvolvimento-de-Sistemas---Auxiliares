from flask import Flask, render_template, request, redirect, session, jsonify, url_for
import backend.database_cursor as myDB
from backend.classes.Usuario import Usuario
from backend.classes.Projeto import Projeto
from backend.classes.Tarefa import Tarefa

app = Flask(__name__)

# Defina a secret_key
app.secret_key = 'log_key'  # Escolha uma string única e secreta

@app.route('/', methods=['GET', 'POST'])
def sys_login():
    if request.method == 'POST':
        email = request.form.get('email')
        senha = request.form.get('senha')

        usuarioEncontrado = myDB.buscarUsuarioPorEmail(email)
        
        if len(usuarioEncontrado) == 0:
            # Erro de credenciais
            return render_template('sys_login.html', error=1)
        elif not usuarioEncontrado[0][3] == senha:
            # Erro de credenciais
            return render_template('sys_login.html', error=1)
        else:
            # Sucesso
            user = Usuario(usuarioEncontrado[0])
            # Armazena o usuário como um dicionário na sessão
            session['user'] = user.to_dict()
            return redirect('/projects')

    return render_template('sys_login.html')

@app.route('/logout')
def sys_logout():
    session.clear()
    return redirect('/')

@app.route('/register', methods=['GET', 'POST'])
def sys_register():
    if request.method == 'POST':
        nome = request.form.get('nome')
        email = request.form.get('email')
        senha = request.form.get('senha')
        confirmar_senha = request.form.get('confirmar_senha')

        usuarioEncontrado = myDB.buscarUsuarioPorEmail(email)

        if senha != confirmar_senha:
            # Erro de senhas diferentes
            return render_template('sys_register.html', error=1, nome=nome, email=email, senha=senha, confirmar_senha=confirmar_senha)
        elif len(usuarioEncontrado) > 0:
            # Erro de email já cadastrado
            return render_template('sys_register.html', error=2, nome=nome, email=email, senha=senha, confirmar_senha=confirmar_senha)
        else:
            # Sucesso
            myDB.cadastrarUsuario(nome, email, senha)
            return redirect('/?s=1')
    
    return render_template('sys_register.html')

@app.route('/projects', methods=['GET','POST'])
def menu_projects():
    # Precisa logar
    user = session.get('user')
    if (not user):
        return redirect('/')
    
    projectsSQL = myDB.buscarProjetosDoUsuario(user['id'])
    projects:list = []
    for project in projectsSQL:
        projects.append(Projeto(project).to_dict())

    if (request.method == 'POST'):
        nome_projeto = request.form.get('nome_projeto')
        descricao = request.form.get('descricao')
        data_inicio = request.form.get('data_inicio')
        data_fim = request.form.get('data_fim')
        status = request.form.get('status')
        id_usuario = request.form.get('id_usuario')
        myDB.cadastrarProjeto(nome_projeto, descricao, data_inicio, data_fim, status, id_usuario)
        return redirect('/projects?s=1')
    else:
        return render_template('menu_projects.html', user=user, projects=projects)

@app.route('/projects/end')
def end_project():
    # Precisa logar
    user = session.get('user')
    if (not user):
        return redirect('/')
    
    id = request.args.get('id')
    if (id):
        myDB.concluirProjeto(id)
    else:
        print('Error: projeto não fornecido')
    return redirect('/projects?c=1')

@app.route('/projects/del')
def del_project():
    # Precisa logar
    user = session.get('user')
    if (not user):
        return redirect('/')
    
    id = request.args.get('id')
    if (id):
        myDB.excluirProjeto(id)
    else:
        print('Error: projeto não fornecido')
    return redirect('/projects?c=1')

@app.route('/projects/i')
def i_project():
    # Precisa logar
    id = request.args.get('id')
    session['project_id'] = id
    return redirect('/tasks')



@app.route('/tasks', methods=['GET','POST'])
def menu_tasks():
    # Precisa logar
    user = session.get('user')
    if (not user):
        return redirect('/')
    id_projeto = session.get('project_id')

    tarefasSQL = myDB.buscarTarefasDoProjeto(id_projeto)
    tarefas:list = []
    for tarefa in tarefasSQL:
        tarefas.append(Tarefa(tarefa).to_dict())

    print(id_projeto)
    print(tarefas)

    if (request.method == 'POST'):
        descricao = request.form.get('descricao')
        data_limite = request.form.get('data_limite')
        status = request.form.get('status')
        id_projeto = request.form.get('id_projeto')
        myDB.cadastrarTarefa(descricao, data_limite, status, id_projeto)

        return redirect('/tasks?s=1')
    elif (id):
        return render_template('menu_tasks.html', user=user, tarefas=tarefas, id_projeto=id_projeto)
    else:
        return redirect('/')
    
@app.route('/tasks/end')
def end_task():
    # Precisa logar
    user = session.get('user')
    if (not user):
        return redirect('/')
    
    id = request.args.get('id')
    if (id):
        myDB.concluirTarefa(id)
    else:
        print('Error: tarefa não fornecida')
    return redirect('/tasks')

@app.route('/tasks/del')
def del_task():
    # Precisa logar
    user = session.get('user')
    if (not user):
        return redirect('/')
    
    id = request.args.get('id')
    if (id):
        myDB.excluirTarefa(id)
    else:
        print('Error: tarefa não fornecida')
    return redirect('/tasks')

# Se iniciado realmente via comando
if __name__ == '__main__':
    app.run(debug=True)