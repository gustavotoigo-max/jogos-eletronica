# Turma: login, área do professor, tarefas e progresso

O site continua no GitHub Pages. Os logins, as tarefas, as respostas e as estrelas de cada aluno ficam no **Firebase** (do Google), no plano gratuito **Spark**, sem cartão de crédito. Para uma turma, os limites gratuitos sobram (50 mil leituras e 20 mil gravações de banco por dia).

- **Só você é professor (administrador).** Quem é professor é definido pelo seu e-mail, nas regras de segurança.
- **Só você cria os logins dos alunos.** Ninguém se cadastra sozinho.
- **O progresso do aluno fica no servidor**: entrou em outro computador, as estrelas aparecem lá.

Enquanto o Firebase não estiver configurado, o site funciona em **modo de teste**: dá para criar conta de professor, alunos e tarefas, mas tudo fica só no navegador onde foi feito.

## Passo a passo (uns 10 minutos, uma vez só)

1. Entre em <https://console.firebase.google.com> com sua conta Google e clique em **Criar um projeto**. Nome: `oficina-faisca`. Pode desligar o Google Analytics.
2. **Login por e-mail:** no menu da esquerda, **Criação → Authentication → Vamos começar**. Na aba **Método de login**, escolha **E-mail/senha**, ligue só a primeira chave e salve.
3. **Sua conta de professor:** ainda em Authentication, aba **Usuários → Adicionar usuário**. Digite o seu e-mail e uma senha (pelo menos 6 caracteres). É com eles que você entra no site.
4. **Liberar o site:** em Authentication → **Configurações → Domínios autorizados → Adicionar domínio**, digite `gustavotoigo-max.github.io`.
5. **Banco de dados:** **Criação → Firestore Database → Criar banco de dados**. Local: `southamerica-east1 (São Paulo)`. Modo: **produção**.
6. **Regras de segurança:** no Firestore, aba **Regras**: apague o que estiver lá e cole o conteúdo do arquivo [`firestore.rules`](firestore.rules). Na linha com `SEU_EMAIL_AQUI`, troque pelo e-mail do passo 3 (mantendo as aspas) e clique em **Publicar**.
7. **Chaves do site:** engrenagem ⚙ → **Configurações do projeto** → em "Seus apps", ícone **`</>`** (Web). Apelido: `Oficina Faísca`. **Não** marque o Firebase Hosting. **Registrar app**. Copie `apiKey`, `authDomain`, `projectId` e `appId` do bloco `firebaseConfig` para o arquivo [`config.js`](config.js) (ou mande para o Claude colocar).

Essas chaves podem ficar públicas no GitHub: quem protege os dados são as regras do passo 6.

## Como usar

**Professor:** botão **Entrar** (canto de cima) → *Sou professor* → e-mail e senha do passo 3. A Área do professor tem quatro abas:

- **Alunos:** digite o nome e, se quiser, o usuário e a senha (pelo menos 6 letras ou números), e clique em **Criar login**. Em branco, o site cria o usuário pelo primeiro nome e uma senha de 6 números. A senha fica visível para você. **Imprimir cartões** gera um cartãozinho por aluno. Também dá para trocar o nome, trocar a senha (**Nova senha**: digite a que quiser ou deixe em branco para o site criar) ou remover o aluno (apaga o login, as respostas e as estrelas dele). A tabela mostra as estrelas de cada um e o último acesso.
- **Tarefas:** três tipos, cada um enviado para **todos** (inclusive quem entrar depois) ou para os **alunos que você marcar**:
  - **Atividades do site:** escolha missões, desafios de blocos, jogos do treino e desafios de ciências. O aluno vê a lista na tarefa, abre cada um com um clique, e a tarefa fica pronta quando ele ganha estrelas em todos.
  - **Tarefa de circuito** e **Tarefa de blocos:** você escreve o enunciado (o aluno pode ouvir em voz alta), monta o que o aluno recebe e a resposta certa, e escolhe a correção automática (desligada, só certo/errado, mostra onde errou, ou mostra também a resposta). Você vê quem enviou, quantas tentativas, abre a resposta de cada aluno, deixa um recado e marca *Está certo* ou *Pedir para refazer*.
- **Andamento:** uma tabela da turma toda: estrelas em cada parte do site e a situação de cada tarefa.
- **Opções:** liga ou desliga o **Vídeo no curto-circuito** (começa desligado). Ligado, o vídeo aparece quando um circuito entra em curto e some no fim; depois o simulador segue normal. Vale para o professor e para todos os alunos com login. O vídeo é o arquivo `turma/curto.mp4` (para trocar, substitua o arquivo com o mesmo nome). Sem esse arquivo, o site toca o vídeo pelo YouTube; se a rede da escola bloquear, segue sem ele.

**Aluno:** **Entrar** → *Sou aluno* → usuário e senha do cartão. As tarefas aparecem na página inicial, com selo de *nova*, *recado* ou *✓*. Tudo o que ele joga (missões, blocos, treino, memória, ciências) é salvo na conta dele. Em computador compartilhado, a sessão termina ao fechar o navegador, e ao sair as estrelas dele somem daquele computador (continuam guardadas no servidor).

## Como o circuito é corrigido

O sistema compara o circuito do aluno com a sua resposta testando **todas as posições dos interruptores e botões**: em cada uma, a mesma quantidade de lâmpadas, LEDs (por cor), motores e buzzers tem que estar ligada. Também reprova curto-circuito e LED que queima. Assim, o aluno pode montar de um jeito diferente do seu, desde que funcione igual. Medidores (voltímetro, amperímetro e osciloscópio) não entram na comparação.

## Segurança (resumo)

- Senhas de login ficam no Firebase Authentication (do Google), nunca no GitHub.
- O aluno só lê as tarefas enviadas para ele, as próprias respostas e as próprias estrelas; não vê nada de outro aluno e não consegue criar contas.
- A senha do aluno fica guardada também no banco, visível só para você, para poder imprimir os cartões e trocar a senha sem precisar de e-mail.
