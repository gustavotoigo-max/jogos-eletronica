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
- **Memória dos símbolos** – combine peça e símbolo ou símbolos iguais, nos níveis fácil (6 pares) e difícil (10 pares).

- **Ciências** – 47 desafios em 4 áreas, todos liberados (dá para pular de um para outro pelos números no topo). Código na pasta `ciencias/`.
  - Química (13): monte o átomo, partes do átomo, quem sou eu, íons, monte moléculas, fórmulas, esquenta e esfria, sólido/líquido/gás, por dentro dos materiais, conduz eletricidade, usina nuclear (fissão e reator), meia-vida, fissão ou fusão.
  - Física (11): gangorra, atrito, ímãs, o ímã puxa, raio de luz no espelho, sombras, som grave e agudo, flutua ou afunda, energia, queda livre (Terra e Lua), pêndulo.
  - Matemática (11): balança misteriosa, frações de pizza, reta numérica, sequências, simetria, ângulos, área e perímetro, gráfico de barras, sólidos e planificações, probabilidade, mapa do tesouro.
  - Terra e Universo (12): planetas em ordem, tamanhos, planeta misterioso, fases da Lua (vista do hemisfério sul), dia e noite, camadas da Terra, placas tectônicas, vulcão, ciclo da água, do pequeno ao gigante, pulo nos planetas, cores das estrelas.

- **Desafios da mente** – 25 desafios para crianças com altas habilidades, gerados na hora (mudam a cada vez) e todos liberados. Inspirados em Canguru de Matemática, OBMEP, Bebras/OBI (pensamento computacional), CS Unplugged e NRICH. Código na pasta `desafios/` (usa o motor de `ciencias/core.js`).
  - Lógica (7): sudoku de formas (4×4 e 6×6), quem tem qual bicho (grade lógica), matriz de figuras, quem pesa mais (balanças), código secreto (cores ⚫⚪), desenho escondido (nonograma), quadrado mágico.
  - Pensamento computacional (7): programe o robô (com repetição), tubos de cores, números binários (cartões de pontos), mensagem secreta (cifra de César), caminho mais curto, ordene as caixas com a balança, truque da paridade.
  - Visão espacial (6): conte os cubos, monte o dado (planificação), dobra e fura, gire a peça, vista de frente, engrenagens.
  - Estratégia e números (5): último palito (Nim contra o robô), travessia do rio, Torre de Hanói, pirâmide de números, quanto vale cada fruta.
  - Para integrar com outras telas: `SCI.open('logica', 'sudoku')` abre um desafio; `SCI.progresso()` devolve as estrelas (`{'area/desafio': 1..3}`); o evento `faisca:progresso` avisa cada nova estrela (com erros e dicas).

- **Turma** – login de alunos e professor, sem servidor. Na Área do professor: cadastrar alunos (com cartões para imprimir) e criar tarefas de circuito ou de blocos com enunciado. Em cada tarefa o professor escolhe se o sistema corrige sozinho (só certo/errado, mostrar onde errou, ou mostrar também a resposta). Alunos e tarefas ficam no arquivo `turma/dados.json`: o professor edita no site, clica em **Baixar dados.json** e sobe o arquivo na pasta `turma/` do GitHub. As senhas ficam no arquivo só como hash, e o andamento de cada aluno fica no navegador dele (o professor não recebe as respostas).

O progresso (estrelas) fica salvo no navegador de cada computador.
