# Primeiro acesso (automático)

Não é mais necessário criar usuários manualmente no Dashboard.

1. Abra o app → `/login`
2. Se ainda faltar conta, aparece **"Primeira vez? Crie sua conta"**
3. Clique em **Rodrigo** ou **Victoria**
4. Preencha e-mail, senha e confirmar senha → **Criar conta**
5. Se o Supabase pedir confirmação de e-mail, abra o link recebido e depois faça login

Cada perfil só pode ser criado **uma vez**. Quando as duas contas existirem, só aparece o login.

## Supabase: confirmação de e-mail (recomendado desligar para casal)

**Authentication → Providers → Email → desmarque "Confirm email"**

Assim entram direto após criar a conta, sem precisar clicar no e-mail.

Se mantiver confirmação ativa, o app mostra a tela "Confirme seu e-mail" após o cadastro.
