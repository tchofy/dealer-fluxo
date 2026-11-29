#!/usr/bin/env python3
"""
Entra no portal uma vez e guarda só a sessão (cookies) em testes/tema/.cache/state.json, para os testes abrirem telas
sem precisar da senha. A senha é pedida no terminal (sem eco) e não é gravada em lugar nenhum.

    python3 testes/tema/login.py                 # usuário da variável DN_USUARIO (ou perguntado)
    python3 testes/tema/login.py outro.usuario

A sessão expira como qualquer login do portal; quando os testes caírem na tela de login, rode de novo.
Apague testes/tema/.cache/state.json quando terminar (ou deixe expirar).
"""
import getpass, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from portal import navegador, entrar

ESTADO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '.cache', 'state.json')


def main():
    usuario = sys.argv[1] if len(sys.argv) > 1 else (os.environ.get('DN_USUARIO') or input('Usuário do portal: ').strip())
    senha = getpass.getpass(f'Senha do portal para {usuario}: ')
    os.makedirs(os.path.dirname(ESTADO), exist_ok=True)
    # entrar() lê a senha de um arquivo: um temporário só legível pelo dono, apagado logo depois
    fd, tmp = tempfile.mkstemp(prefix='dt-')
    try:
        with os.fdopen(fd, 'w') as f:
            f.write(senha)
        with navegador() as b:
            ctx = entrar(b, usuario, tmp)
            ctx.storage_state(path=ESTADO)
    finally:
        os.remove(tmp)
    os.chmod(ESTADO, 0o600)
    print(f'sessão gravada em {ESTADO}')


if __name__ == '__main__':
    main()
