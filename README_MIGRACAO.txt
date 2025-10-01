MIGRAÇÃO PARA MYSQL

1) DEPENDÊNCIAS
   - Remova sqlite3 se quiser: npm remove sqlite3
   - Instale mysql2:          npm i mysql2 bcrypt
   - (bcrypt já era usado; mantenha)

2) CONFIGURAÇÃO DO BANCO
   - Crie um banco no MySQL, por exemplo: salotti
   - Configure variáveis de ambiente (ou no .env) antes de iniciar:
       DB_HOST=localhost
       DB_USER=root
       DB_PASS=SUASENHA
       DB_NAME=salotti
   - Ao iniciar, o sistema criará as tabelas `comanda` e `config`.
   - Será inserida uma senha de operação padrão "1234" (hash em config.operacao_password_hash).
     Troque-a conforme abaixo.

3) ALTERAR A SENHA DE OPERAÇÃO
   - Rode um script SQL: UPDATE config SET `value` = '<hash-bcrypt>' WHERE `key` = 'operacao_password_hash';
   - Para gerar o hash rapidamente no Node REPL:
       node -e "console.log(require('bcrypt').hashSync(process.argv[1],10))" MINHASENHA
     Copie o hash impresso e aplique no UPDATE acima.

4) EXECUÇÃO
   npm install
   npm start  (ou node index.js)
   Acesse http://localhost:3000/

5) OBSERVAÇÕES DE SEGURANÇA
   - Altere a senha de operação padrão imediatamente.
   - Se quiser reforçar, mova a senha para variável de ambiente e valide pelo servidor,
     ou crie uma tela de "definir senha" protegida por acesso físico.
