# Resumo do projeto Vox Gallery

## Visão geral atualizada

O **Vox Gallery** é um aplicativo móvel que ajuda a organizar e localizar fotos usando etiquetas.

Atualmente ele consegue:

- Ler fotos e álbuns reais do celular.
- Adicionar etiquetas digitadas.
- Gravar uma etiqueta usando o microfone.
- Enviar o áudio ao Wit.ai para transformar a fala em texto.
- Salvar as etiquetas localmente no aparelho.
- Filtrar fotos pelas etiquetas.
- Aplicar uma etiqueta às fotos carregadas de uma pasta.

O caminho principal é:

`index.ts → App.tsx → rotas → telas → componentes e serviços`

A versão atual está na branch `develop`, sem alterações pendentes, e a checagem do TypeScript passou.

# Arquivos da pasta principal

### `index.ts`

É o primeiro arquivo executado.

Ele registra o componente `App` como o aplicativo principal. Em termos simples: é ele que “liga” o Vox Gallery.

### `App.tsx`

Cria a estrutura principal do aplicativo.

Ele:

- Evita que o conteúdo fique embaixo da barra do celular.
- Define a aparência da barra de status.
- Abre o sistema de navegação.

### `package.json`

É a lista das ferramentas usadas no projeto.

Entre elas:

- Expo e React Native.
- Navegação entre telas.
- Armazenamento local.
- Acesso à galeria.
- Gravação de áudio.
- Acesso a arquivos.
- Axios para comunicação pela internet.

Também guarda comandos como `npm start` e `npm run android`.

### `package-lock.json`

Registra as versões exatas das ferramentas instaladas.

É atualizado automaticamente pelo `npm install` e normalmente não deve ser editado manualmente.

### `app.json`

Contém as configurações do aplicativo.

Define:

- Nome e versão.
- Ícone.
- Orientação vertical.
- Identificação do aplicativo Android.
- Permissões para microfone e galeria.
- Configurações para gravação de áudio.
- Mensagens exibidas ao pedir acesso às fotos.

### `eas.json`

Configura a geração do aplicativo instalável.

Ele permite gerar versões de:

- Desenvolvimento.
- Teste.
- Produção.

No Android, está configurado para gerar um arquivo APK.

### `tsconfig.json`

Define as regras do TypeScript.

A opção `strict` ajuda a encontrar erros no código antes de executar o aplicativo.

### `README.md`

É o documento de apresentação do projeto.

Explica:

- A ideia do Vox Gallery.
- O problema que ele pretende resolver.
- A equipe.
- As tecnologias.
- A organização das pastas.
- Como iniciar o aplicativo.

Uma observação: o README fala em funcionamento totalmente offline, mas a versão atual envia o áudio ao Wit.ai. Portanto, essa parte está desatualizada.

### `.gitignore`

Informa quais arquivos não devem ser enviados ao GitHub.

Por exemplo:

- `node_modules`.
- Arquivos temporários.
- Configurações locais.
- Pastas geradas automaticamente.

### `LICENSE`

Contém as regras legais de uso e distribuição do código.

### Pasta `.git`

Guarda o histórico do Git, as branches e os commits.

É uma pasta interna e não deve ser alterada manualmente.

### Pasta `node_modules`

Guarda todas as ferramentas instaladas pelo `npm install`.

Ela é necessária para executar o projeto, mas não contém o código criado pela equipe.

# Pasta `assets`

### `icon.png`

É o ícone principal do aplicativo.

### `splash-icon.png`

É a imagem preparada para a tela de abertura.

### `favicon.png`

É o pequeno ícone usado quando o projeto é aberto como página web.

### `android-icon-foreground.png`

É a parte da frente do ícone adaptável do Android.

### `android-icon-background.png`

É o fundo do ícone adaptável do Android.

### `android-icon-monochrome.png`

É a versão de uma única cor do ícone Android.

# Pasta `src/routes`

Essa pasta controla a passagem entre as telas.

### `index.tsx`

Cria o ambiente de navegação.

Ele envolve as rotas do aplicativo e permite que uma tela abra outra.

### `StackRoutes.tsx`

Controla dois grandes espaços:

- As telas principais do menu inferior.
- A tela que mostra as fotos de uma pasta.

Também permite voltar da tela da foto para a galeria.

### `TabRoutes.tsx`

Cria o menu inferior com quatro opções:

- **Galeria**
- **Tags**
- **Filtro**
- **Sobre**

Também define os títulos, cores e ícones desse menu.

# Pasta `src/types`

### `navigation.ts`

Define quais telas existem e quais informações podem ser enviadas entre elas.

Por exemplo, ao abrir uma pasta, são enviados:

- Identificação da pasta.
- Nome da pasta.
- Posição inicial da foto.

Isso ajuda o TypeScript a impedir erros de navegação.

# Pasta `src/components`

São pequenas partes visuais usadas pelas telas.

### `CardFolder.tsx`

Cria o cartão de uma pasta.

Mostra:

- Ícone.
- Nome da pasta.
- Quantidade de fotos.

### `TagBadge.tsx`

Cria a pequena etiqueta visual com nomes como “Família” ou “Praia”.

Também pode:

- Mostrar que uma etiqueta está selecionada.
- Permitir sua remoção pelo botão `×`.

### `VoiceButton.tsx`

Cria o botão de gravação de voz.

Quando não está gravando, ele aparece azul. Durante a gravação, fica vermelho e mostra a opção de parar.

# Pasta `src/screens`

Aqui ficam as telas completas do aplicativo.

### `FoldersScreen.tsx`

É a tela principal da galeria.

Ela:

- Carrega os álbuns e fotos.
- Mostra as pastas em cartões.
- Abre uma pasta.
- Mostra carregamento e erros.
- Permite gravar uma etiqueta para uma pasta.

No modo de voz, um toque começa a gravação e outro toque para. Depois, a etiqueta reconhecida é aplicada às fotos carregadas da pasta.

### `SwipeScreen.tsx`

Mostra uma foto de cada vez.

Permite:

- Avançar e voltar.
- Ver data e localização.
- Ver as etiquetas da foto.
- Adicionar uma etiqueta digitada.
- Adicionar uma etiqueta por voz.
- Remover uma etiqueta.

Apesar do nome “Swipe”, a navegação ainda usa botões, não o gesto de arrastar.

### `TagsScreen.tsx`

É a tela de gerenciamento das etiquetas.

Permite:

- Ver as etiquetas cadastradas.
- Criar uma etiqueta.
- Excluir uma etiqueta.
- Salvar a lista no aparelho.

Essa lista é separada das etiquetas já aplicadas às fotos.

### `FilterScreen.tsx`

É a tela de busca por etiquetas.

Ela:

- Reúne as fotos das pastas.
- Descobre quais etiquetas existem.
- Permite selecionar uma ou mais.
- Exibe as fotos que possuem pelo menos uma das etiquetas selecionadas.

### `AboutScreen.tsx`

É a tela de informações do projeto.

Mostra:

- Nome e versão.
- Integrantes da equipe.
- Instituição.
- Curso e disciplinas.
- Professor.
- Proposta extensionista.

# Pasta `src/services`

Os serviços realizam o trabalho por trás das telas.

### `api.ts`

Prepara uma conexão com o JSONPlaceholder.

Atualmente essa conexão é usada apenas como teste. O Vox Gallery ainda não possui um servidor próprio para guardar fotos ou etiquetas.

### `storageService.ts`

Salva as etiquetas localmente no celular.

Guarda três tipos de informação:

- Lista geral de etiquetas.
- Etiquetas de cada foto.
- Etiquetas de cada pasta.

Ele não modifica o arquivo original da foto.

### `folderService.ts`

É o principal organizador das fotos.

Ele:

- Pede acesso à galeria.
- Cria uma pasta com até 50 fotos recentes.
- Consulta até dez álbuns.
- Carrega até 25 fotos de cada álbum.
- Coloca as fotos recentes primeiro.
- Junta as etiquetas salvas com as fotos.
- Fornece pastas e fotos de demonstração.
- Salva uma etiqueta nas fotos carregadas de uma pasta.

### `voiceService.ts`

Controla o reconhecimento de voz real.

Ele:

1. Pede permissão para usar o microfone.
2. Começa a gravação.
3. Cria um arquivo WAV.
4. Envia o áudio ao Wit.ai.
5. Recebe o texto reconhecido.
6. Limpa a pontuação.
7. Entrega o texto para ser salvo como etiqueta.

Como utiliza o Wit.ai, o reconhecimento de voz precisa de internet. A credencial desse serviço também está escrita diretamente no arquivo, o que merece cuidado se o repositório for público.

## Resumo final

Cada grupo tem uma responsabilidade simples:

- **Arquivos principais:** iniciam e configuram o aplicativo.
- **`routes`:** ligam uma tela à outra.
- **`screens`:** são as telas completas.
- **`components`:** são peças visuais reutilizáveis.
- **`services`:** acessam galeria, microfone, internet e armazenamento.
- **`types`:** evitam erros ao navegar entre telas.
- **`assets`:** guardam os ícones e imagens do aplicativo.

O projeto atual já possui galeria real, etiquetas manuais, reconhecimento de voz testado no celular, armazenamento local e filtro por etiquetas.
