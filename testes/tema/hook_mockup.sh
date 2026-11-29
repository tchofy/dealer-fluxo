#!/bin/sh
# Hook do Claude Code (PostToolUse, em .claude/settings.json): depois de cada Edit/Write/Bash, refaz
# privado/imagens/icones-mockup.png em segundo plano, só se as tabelas de ícones do tema mudaram
# (mockup_icones.py --se-mudou compara um hash). Log em testes/tema/.cache/mockup.log. flock evita duas gerações ao mesmo tempo.
cd "$(dirname "$0")" || exit 0
mkdir -p .cache ../../privado/imagens
nohup flock -n .cache/mockup.lock python3 mockup_icones.py --se-mudou >.cache/mockup.log 2>&1 &
exit 0
