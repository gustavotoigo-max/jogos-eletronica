# Turma: login, área do professor e tarefas

O site continua sendo só arquivos no GitHub Pages. Os logins, as tarefas e as respostas ficam guardados no **Firebase** (do Google), no plano gratuito (Spark), sem cartão de crédito. Para uma turma, os limites gratuitos sobram (50 mil leituras e 20 mil gravações por dia).

Ninguém se cadastra sozinho: **só você é professor**, e **só você cadastra os alunos**.

Enquanto o Firebase não estiver configurado, o site funciona em **modo de teste**: dá para criar conta de professor, alunos e tarefas, mas tudo fica guardado só no navegador onde foi feito.

## Passo a passo (uns 10 minutos)

1. Entre em <https://console.firebase.google.com> com uma conta Google e clique em **Criar um projeto**. Nome: `oficina-faisca`. Pode desligar o Google Analytics.
2. **Login por e-mail:** no menu da esquerda, vá em **Criação → Authentication → Vamos começar**. Na aba **Método de login**, escolha **E-mail/senha**, ligue só a primeira chave e salve.
3. **Sua conta de professor:** ainda em Authentication, aba **Usuários → Adicionar usuário**. Digite o seu e-mail e uma senha. É com eles que você entra no site.
4. **Liberar o site:** ainda em Authentication, abra **Configurações → Domínios autorizados → Adicionar domínio** e digite `gustavotoigo-max.github.io`.
5. **Banco de dados:** em **Criação → Firestore Database → Criar banco de dados**. Local: `southamerica-east1 (São Paulo)`. Modo: **produção**.
6. **Regras de segurança:** no Firestore, abra a aba **Regras**, apague o que estiver lá e cole o conteúdo do arquivo [`firestore.rules`](firestore.rules). Na linha com `SEU_EMAIL_AQUI`, troque pelo e-mail do passo 3 (mantendo as aspas) e clique em **Publicar**. Esse e-mail fica só no Firebase, não aparece no GitHub.
7. **Chaves do site:** clique na engrenagem ⚙ → **Configurações do projeto** → em "Seus apps", clique no ícone **`</>`** (Web). Apelido: `Oficina Faísca`. **Não** marque o Firebase Hosting. Clique em **Registrar app**. Vai aparecer um bloco `firebaseConfig`; copie os valores de `apiKey`, `authDomain`, `projectId` e `appId` para o arquivo [`config.js`](config.js) (ou mande para o Claude colocar).

Essas chaves podem ficar públicas no GitHub: quem protege os dados são as regras do passo 6.

## Como usar

- **Professor:** no site, botão **Entrar** (canto de cima) → *Sou professor* → e-mail e senha do passo 3. No primeiro acesso, a conta ganha um **código da turma** (4 letras). Não existe botão de criar conta no site.
- **Alunos:** na Área do professor → aba *Alunos* → digite o nome e clique em *Adicionar*. Cada aluno recebe um usuário e uma senha de 6 números. O botão *Imprimir cartões* gera um cartãozinho por aluno.
- O aluno entra com **código da turma + usuário + senha**. Em computador compartilhado, a sessão do aluno termina quando o navegador fecha.
- **Tarefas:** *Tarefa de circuito* ou *Tarefa de blocos* → título, enunciado (o aluno pode ouvir em voz alta) → **Montar**:
  1. *O aluno recebe*: as peças ou blocos que já aparecem para ele (pode deixar vazio);
  2. *Resposta certa*: o circuito funcionando, ou o programa certo (aperte **Rodar** para gravar o que a placa faz).
- **Correção automática** (escolhida em cada tarefa):
  - *Desligada*: o aluno só envia, e você corrige;
  - *Diz se está certo*: mostra só "certo" ou "ainda não";
  - *Mostra onde errou*: circula a peça errada e mostra a tabela de interruptores (circuito), ou os quadrinhos diferentes da meta (blocos);
  - *Mostra onde errou e a resposta*: além disso, deixa o aluno ver a resposta certa (fica marcado para você que ele viu).
- Na tarefa, você vê quem enviou, quantas tentativas, abre a resposta de cada aluno, deixa um recado e marca *Está certo* ou *Pedir para refazer*. O aluno vê o recado na tarefa.

## Como o circuito é corrigido

O sistema compara o circuito do aluno com a sua resposta testando **todas as posições dos interruptores e botões**: em cada uma, a mesma quantidade de lâmpadas, LEDs (por cor), motores e buzzers tem que estar ligada. Também reprova curto-circuito e LED que queima. Assim, o aluno pode montar de um jeito diferente do seu, desde que funcione igual. Medidores (voltímetro e amperímetro) não entram na comparação.
