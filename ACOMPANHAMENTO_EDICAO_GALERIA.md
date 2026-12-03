# Acompanhamento da edição da galeria

## 1º de dezembro de 2026

- Escopo: edição de tags, grade com mais fotos visíveis, navegação por deslize, seleção de fotos específicas, ícones monocromáticos e aplicação de uma tag a partir da tela Tags.
- Abordagem: adaptar os fluxos da galeria e do catálogo com o armazenamento local que o aplicativo já usa e verificar o empacotamento sem instalar o SDK no computador corporativo.
- O APK de referência está acessível. A CLI Expo informou que esta sessão não está autenticada. O empacotamento local poderá validar o código e os assets, e a geração do APK assinado pelo EAS depende de acesso ao projeto Expo.
- Implementados os fluxos de álbum, visualização com deslize, seleção de fotos, edição individual e em lote, renomeação no catálogo e aplicação de uma tag pelo caminho inverso. O acervo nativo é consultado em páginas, e a grade monta as miniaturas conforme a rolagem.
- O lockfile inclui Ionicons e Expo Font, e o npm instalou as dependências na pasta do projeto. A edição dos modais foi validada pelo TypeScript.

## Implementação por arquivo

| Arquivo | Alteração |
| --- | --- |
| `src/screens/FoldersScreen.tsx` | Abre o álbum em uma grade, troca os emojis por ícones e informa o número real de fotos alcançadas pela ação em lote por voz. O modal bloqueia novos comandos durante a transcrição. |
| `src/screens/PhotoCollectionScreen.tsx` | Reutiliza a mesma tela para o álbum e para a escolha de fotos de uma tag. No álbum, o botão Selecionar ou um toque longo inicia a seleção. A ação Editar tags abre o editor para as fotos marcadas. No fluxo inverso, Aplicar tag salva só nas fotos escolhidas e identifica as que já têm a etiqueta. |
| `src/components/PhotoGrid.tsx` | Monta uma grade virtualizada com três colunas no celular e quatro em telas largas, miniaturas quadradas e marcadores acessíveis de seleção. A busca também usa a grade. |
| `src/screens/SwipeScreen.tsx` | Abre pela identidade da foto tocada, usa uma lista horizontal paginada e mantém contador e setas sincronizados com a rolagem. Mostra a foto inteira, o botão Editar tags e o botão de microfone. |
| `src/components/PhotoTagEditor.tsx` | Permite adicionar tags cadastradas ou novas e remover tags de uma ou várias fotos. Mostra a proporção das fotos selecionadas que já têm uma tag. Preserva as demais tags e informa falhas de gravação. |
| `src/screens/TagsScreen.tsx` | O toque no nome da tag abre Escolher fotos. O lápis edita o nome e o ícone de lixeira exclui a entrada do catálogo após confirmação. Renomear uma tag também atualiza as associações. |
| `src/screens/FilterScreen.tsx` | Atualiza fotos e tags ao recuperar o foco, começa com todas as fotos, mostra resultados na grade e abre o visualizador no conjunto filtrado. |
| `src/services/folderService.ts` | Consulta fotos em páginas de 100 e carrega os álbuns sob demanda, sem o limite anterior de fotos ou álbuns. Centraliza consulta, alteração e renomeação de etiquetas. A busca geral evita duplicidade de fotos por ID. |
| `src/services/storageService.ts` | Mantém as três chaves existentes do AsyncStorage. Agrupa alterações de fotos, álbuns e catálogo e serializa as gravações para preservar associações em operações concorrentes. |
| `src/services/voiceService.ts` | Libera o microfone ao finalizar e em falhas de gravação. A integração continua usando Wit.ai. |
| `src/components/CardFolder.tsx` | Usa ícones monocromáticos de álbum e pasta e ocupa a largura do cartão. |
| `src/components/TagBadge.tsx` | Mostra seleção e remoção com estilos acessíveis e ícone de fechar. |
| `src/components/VoiceButton.tsx` | Usa ícones de microfone e parada e aceita bloqueio durante o processamento. |
| `src/routes/TabRoutes.tsx` | Troca os emojis da navegação por ícones Ionicons. |
| `src/routes/StackRoutes.tsx` | Registra as rotas de álbum e de aplicação da tag a várias fotos. |
| `src/types/navigation.ts` | Tipifica a pasta, a tag escolhida, a foto inicial e o filtro da busca. |
| `package.json` e `package-lock.json` | Registram a versão 1.3.0 e as dependências usadas para carregar a fonte Ionicons. |
| `app.json` | Define versão 1.3.0 e `versionCode` 2, com o identificador Android `com.alvinopf.voxgallery`. |
| `src/screens/AboutScreen.tsx` | Exibe a versão definida na configuração do Expo. |
| `ACOMPANHAMENTO_ANALISE_AMBIENTE.md` | Aponta para o acompanhamento desta implementação. |

## Validação

- O TypeScript passou com `tsc --noEmit`. O `npm ci` instalou 516 pacotes pelo lockfile.
- O teste dos serviços com dados simulados verificou 130 fotos em duas páginas, leitura das chaves antigas, aplicação restrita às fotos marcadas, preservação de tags em gravações concorrentes, renomeação, filtro atualizado e nova tentativa após falha de escrita.
- A configuração resolvida pelo Expo foi conferida com versão 1.3.0, SDK 58, identificador Android original e `versionCode` 2. O Metro gerou o bundle Android de 946 módulos com a fonte Ionicons. Os arquivos de código e configuração editados mantiveram encoding, BOM e CRLF.
- O APK fornecido tem versão 1.0.0, `versionCode` 1 e identificador `com.alvinopf.voxgallery`. O SHA-256 do certificado extraído do bloco de assinatura é `e957ec46a500801c2299bfbbe0f5e9b2fffbc1b04fbaf994837ff216916b5828`.

## Build e teste no celular

- O APK assinado e o teste em aparelho ficam pendentes até haver acesso autorizado ao projeto Expo. Para atualizar a instalação anterior e manter os dados locais, conferir se a assinatura do EAS corresponde ao certificado acima.
- O perfil `preview` de `eas.json` já gera APK para distribuição interna. O link do EAS pode ser aberto diretamente no celular.
- Roteiro de teste no aparelho: abrir um álbum, tocar em uma foto que esteja no meio da grade e deslizar para os dois lados. Editar suas tags, selecionar duas fotos específicas e aplicar uma etiqueta. Na aba Tags, tocar no nome da mesma etiqueta, escolher uma terceira foto e aplicar. Renomear a etiqueta, reabrir o aplicativo e conferir o novo nome na Busca e nas três fotos. Validar também a gravação pelo microfone.
