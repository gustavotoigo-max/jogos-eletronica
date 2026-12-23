# Oficina Faísca

Jogos de eletrônica para crianças, em um único arquivo `index.html` (abre direto no navegador, sem instalar nada).

- **Missões** – 14 circuitos guiados com dicas animadas (lâmpada, interruptor, polaridade do LED, resistor, motor, série × paralelo, campainha, condutores, portas E e OU, voltímetro, amperímetro, osciloscópio e capacitor).
- **Simulador** – simulador de circuitos em tempo real (análise nodal modificada com passo de tempo, Newton-Raphson para diodos, LEDs e transistores).
  - Fontes: pilha 3V, bateria 9V, fonte de bancada com tensão e limite de corrente ajustáveis, gerador de funções (seno, quadrada, triângulo; frequência, amplitude e deslocamento) e fonte de corrente.
  - Peças: LEDs, lâmpada, motor, buzzer, resistor (série E12), capacitor, capacitor eletrolítico (estoura se invertido), indutor, diodo, diodo Zener, transistor NPN, potenciômetro, sensor de luz (LDR), interruptor, botão e materiais.
  - Medição: voltímetro, amperímetro e osciloscópio de até 4 canais (tempo/div e volts/div automáticos ou manuais, máx, mín, pico a pico e frequência).
  - Painel de propriedades para ajustar cada peça, pausa, reinício e câmera lenta (até 1000× mais lento) para ver o capacitor carregar.
  - 7 exemplos prontos: pilha e lâmpada, LED piscando, carga e descarga do capacitor, retificador com filtro, transistor como chave, divisor com potenciômetro e filtro RC.
- **Código em blocos** – programe uma placa com LEDs, matriz 5×5, ventilador, som e botão. desenho na tela (pontos, desenho livre, números, mover desenho). 11 desafios + modo livre; quando o tempo conta, a meta mostra os segundos de cada passo.
- **Treino do computador** – clique, duplo clique, arrastar, botão direito, rodinha, digitação, setas e atalhos (Ctrl+C/V/Z).
- **Memória dos símbolos** – combine peça e símbolo ou símbolos iguais, nos níveis fácil (6 pares sorteados entre os 10 a cada partida) e difícil (10 pares).

- **Ciências** – 47 desafios em 4 áreas, todos liberados (dá para pular de um para outro pelos números no topo). Código na pasta `ciencias/`.
  - Química (13): monte o átomo, partes do átomo, quem sou eu, íons, monte moléculas, fórmulas, esquenta e esfria, sólido/líquido/gás, por dentro dos materiais, conduz eletricidade, usina nuclear (fissão e reator), meia-vida, fissão ou fusão.
  - Física (11): gangorra, atrito, ímãs, o ímã puxa, raio de luz no espelho, sombras, som grave e agudo, flutua ou afunda, energia, queda livre (Terra e Lua), pêndulo.
  - Matemática (11): balança misteriosa, frações de pizza, reta numérica, sequências, simetria, ângulos, área e perímetro, gráfico de barras, sólidos e planificações, probabilidade, mapa do tesouro. Balança, pizza, sequências, simetria e ângulos são sorteados a cada vez.
  - Terra e Universo (12): planetas em ordem, tamanhos, planeta misterioso, fases da Lua (vista do hemisfério sul), dia e noite, camadas da Terra, placas tectônicas, vulcão, ciclo da água, do pequeno ao gigante, pulo nos planetas, cores das estrelas.

- **Desafios da mente** – 35 desafios para crianças com altas habilidades, gerados na hora (mudam a cada vez) e todos liberados. Inspirados em Canguru de Matemática, OBMEP, Bebras/OBI (pensamento computacional), CS Unplugged e NRICH. Código na pasta `desafios/` (usa o motor de `ciencias/core.js`); os dez mais novos ficam em `desafios/mais.js`.
  - Lógica (10): sudoku de formas (4×4 e 6×6), quem tem qual bicho (grade lógica com pistas de "ou", até 5 crianças), matriz de figuras, quem pesa mais (balanças), código secreto (cores ⚫⚪), desenho escondido (nonograma), quadrado mágico, apague as luzes, moeda falsa (poucas pesagens), contas no quadrado (tipo KenKen).
  - Pensamento computacional (10): programe o robô (com repetição), tubos de cores, números binários (cartões de pontos), mensagem secreta (cifra de César), caminho mais curto, ordene as caixas com a balança, truque da paridade, portas lógicas (E, OU, NÃO e a porta misteriosa), máquina de ordenar (rede de ordenação), esconde-esconde (busca pela metade).
  - Visão espacial (8): conte os cubos, monte o dado (planificação), dobra e fura, gire a peça, vista de frente, engrenagens, mapa colorido (vizinhos de cores diferentes), um traço só (desenhar sem tirar o lápis).
  - Estratégia e números (7): último palito (Nim contra o robô), travessia do rio, Torre de Hanói, pirâmide de números, quanto vale cada fruta, jarras de água, rainhas em paz.
  - Para integrar com outras telas: `SCI.open('logica', 'sudoku')` abre um desafio; `SCI.progresso()` devolve as estrelas (`{'area/desafio': 1..3}`); o evento `faisca:progresso` avisa cada nova estrela (com erros e dicas).

- **Máquinas e usinas** – simulador de engrenagens, polias, correias e motor, com 20 desafios todos liberados. Código na pasta `maquinas/` (usa o motor de `ciencias/core.js`).
  - Simulador (`maquinas/motor.js`): placa com furos onde se encaixam engrenagens (10, 20 e 30 dentes), polias, correia e correia cruzada; duas peças no mesmo eixo giram juntas (engrenagem dupla). Os dentes ficam sempre encaixados, engrenagens em triângulo travam, e o motor tem velocidade e sentido ajustáveis e força limitada (para quando a carga é pesada demais).
  - Engrenagens e motor (8): ligue a roda-gigante, para que lado gira, levante a caixa pesada, ventilador bem rápido, engrenagem dupla, na velocidade certa, a máquina travou e oficina livre.
  - Polias e correias (5): correia, correia cruzada, roda veloz, correia + engrenagem e polia móvel (talha de 1, 2 e 4 cordas).
  - Pressão (3): macaco hidráulico (cargas sorteadas e bombadas contadas: só o menor pistão que aguenta o peso resolve), máquina a vapor (fogo, manômetro, válvula de segurança) e pressão da água.
  - Usinas de energia (4): hidrelétrica, eólica e nuclear (montar as peças e depois operar: comporta, caixa de engrenagens e ângulo das pás, barras de controle) e de onde vem a energia.

- **Turma** – login de verdade com servidor (Firebase, plano gratuito). Só o professor (administrador) cria os logins dos alunos. Na Área do professor: criar e imprimir logins, enviar tarefas para todos ou para alunos escolhidos (atividades do próprio site, como missões e ciências, ou circuitos e programas montados pelo professor, com correção automática opcional), ver as respostas, deixar recado e acompanhar o andamento da turma. As estrelas do aluno ficam salvas no servidor e aparecem em qualquer computador. Na aba Opções, o professor pode ligar um vídeo que aparece quando um circuito entra em curto (desligado por padrão, `turma/curto.js`). Com `?teste` no fim do endereço, o login usa contas de teste guardadas só no navegador. Código na pasta `turma/`; configuração em [`turma/COMO-CONFIGURAR.md`](turma/COMO-CONFIGURAR.md).

Sem login, o progresso (estrelas) fica salvo no navegador de cada computador. Com login de aluno, fica salvo também no servidor.

Logo, favicon, ícones do app instalável e a imagem de compartilhamento ficam na pasta `marca/` (veja `marca/README.md`).
