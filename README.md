# NBAmanage

Simulador de gerenciamento de franquias de basquete em português. Abra `NBAmanage.html` no navegador para jogar. As carreiras ficam salvas localmente no navegador. Use a exportação do menu inicial para fazer backup.

## Gestão

O menu Gestão reúne Finanças e contratos, GM, Mensagens e Liga. Trocas, Draft e Elencos continuam disponíveis na barra principal.

## Desenvolvimento

Edite os arquivos em `src/` e use Node.js para gerar e verificar o jogo.

```sh
node build.cjs
node build.cjs --check
node test.cjs
```

O HTML inclui os scripts e estilos. Os escudos são carregados pela internet. O jogo usa dados simulados e projeções de atletas.
