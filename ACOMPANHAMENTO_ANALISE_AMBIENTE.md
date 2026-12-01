# Acompanhamento da análise do Vox Gallery

## 1º de dezembro de 2026

- Objetivo: revisar os arquivos versionados, descrever os fluxos do aplicativo e verificar se o desenvolvimento pode continuar neste computador.
- Inventário inicial: o repositório Git fica em `voxgallery/vox-gallery`. A branch local é `main`, com referência de acompanhamento `origin/main` e árvore de trabalho limpa antes deste registro.
- Revisão estática concluída: 32 arquivos versionados, incluindo código do aplicativo, manifestos, lockfile, documentação, licença e seis imagens PNG.
- Fluxos identificados: leitura de álbuns do aparelho, etiquetas locais por foto e álbum, catálogo independente de tags, filtro e transcrição de áudio via Wit.ai.
- Ambiente identificado: Windows 11 Enterprise x64, Node.js 24.14.1, npm 11.11.0, Git 2.42.0, Java 11 no PATH e Java 8 no `JAVA_HOME`. O Node instalado atende aos requisitos do lockfile. Android SDK e ADB não apareceram no PATH ou nos locais verificados.
- A primeira tentativa de `npm ci` ficou restrita ao cache do ambiente isolado e retornou `ENOTCACHED`. A segunda baixou os pacotes do registry público e instalou 508 pacotes. O TypeScript passou com `tsc --noEmit`. A CLI Expo 58.1.18 leu a configuração pública como SDK 58.0.0, com Android e iOS.
- Validação local concluída. O Metro exportou o bundle Android com 930 módulos e gerou bytecode Hermes de 2,3 MB em pasta temporária. O servidor Metro respondeu a `/status` em `localhost` com HTTP 200 e `packager-status:running`.

## Inventário funcional

| Arquivo | Papel no projeto |
| --- | --- |
| `index.ts` | Registra a raiz do aplicativo pelo Expo. |
| `App.tsx` | Monta o provedor de área segura, a barra de status e as rotas. |
| `src/routes/index.tsx` | Instancia o contêiner do React Navigation. |
| `src/routes/StackRoutes.tsx` | Empilha as abas principais e a tela de foto `Swipe`. |
| `src/routes/TabRoutes.tsx` | Define as abas Pastas, Tags, Buscar e Sobre. |
| `src/types/navigation.ts` | Tipifica as rotas e os parâmetros de identificação da pasta e da foto inicial. |
| `src/screens/FoldersScreen.tsx` | Lista pastas, abre o detalhe, simula falha com opção de retry e aplica etiqueta por voz ao lote. |
| `src/screens/SwipeScreen.tsx` | Mostra foto, data, indicação da origem e contador. Usa botões de navegação e permite adicionar e remover etiquetas. |
| `src/screens/TagsScreen.tsx` | Carrega, cria e exclui entradas de um catálogo local de etiquetas. |
| `src/screens/FilterScreen.tsx` | Deriva etiquetas das fotos, começa com `Campos do Jordão` selecionado e retorna fotos que contenham qualquer etiqueta escolhida. |
| `src/screens/AboutScreen.tsx` | Exibe equipe, contexto acadêmico, proposta e versão escrita na tela. |
| `src/components/CardFolder.tsx` | Renderiza o cartão clicável com ícone, nome e contagem da pasta. |
| `src/components/TagBadge.tsx` | Renderiza etiqueta com opções de seleção e remoção. |
| `src/components/VoiceButton.tsx` | Renderiza o controle de início e parada de gravação. |
| `src/services/api.ts` | Configura Axios para JSONPlaceholder com timeout de 10 segundos. |
| `src/services/folderService.ts` | Pede permissão, lista fotos e álbuns via API legada do Expo, junta duas pastas de exemplo, mescla tags e mantém um cache em memória. |
| `src/services/storageService.ts` | Persiste o catálogo de tags e mapas de tags de fotos e pastas em três chaves do AsyncStorage. |
| `src/services/voiceService.ts` | Abre o microfone, grava WAV mono a 16 kHz, envia ao Wit.ai, extrai o texto e o devolve para a tela aplicar como etiqueta. |
| `package.json` | Declara Expo SDK 58, React Native 0.88, React 19, dependências e scripts de execução. |
| `package-lock.json` | Fixa versões, requisitos do Node, origens e integridade dos pacotes. |
| `app.json` | Configura identidade do app, ícones, permissões, plugins e vínculo com o projeto EAS. |
| `eas.json` | Define perfis de desenvolvimento, prévia e produção. Prévia e produção geram APK no Android. |
| `tsconfig.json` | Estende a configuração do Expo e habilita o modo estrito. |
| `.gitignore` | Ignora dependências, artefatos, pastas nativas geradas e arquivos locais. |
| `README.md` | Descreve o projeto acadêmico, o GitFlow e o início pelo Expo Go. |
| `LICENSE` | Contém a licença MIT. |
| `assets/android-icon-background.png` | Fundo do ícone adaptativo Android, 512 × 512. |
| `assets/android-icon-foreground.png` | Primeiro plano do ícone adaptativo Android, 512 × 512. |
| `assets/android-icon-monochrome.png` | Camada monocromática do ícone Android, 432 × 432. |
| `assets/favicon.png` | Ícone configurado para web, 48 × 48. |
| `assets/icon.png` | Ícone principal do aplicativo, 1024 × 1024. |
| `assets/splash-icon.png` | Arte de abertura, 1024 × 1024, sem referência no manifesto atual. |

## Comportamentos observados no código

- O acesso à mídia carrega até 50 fotos recentes e até 25 fotos de cada um dos primeiros 10 álbuns. A contagem exibida pode representar o total, enquanto o detalhe, a busca e o lote operam sobre as fotos carregadas.
- `getFolders` espera uma chamada demonstrativa ao JSONPlaceholder antes de consultar a galeria e ignora erros dessa chamada. O timeout de 10 segundos pode atrasar a listagem quando a conexão fica indisponível. As fotos de demonstração usam URLs do Unsplash.
- O filtro lê as pastas ao montar, reúne as fotos sem deduplicar por ID e pode ficar desatualizado depois que a tela já aberta perdeu e recuperou o foco. A mesma foto pode entrar por Recentes e pelo álbum de origem.
- Criar ou excluir uma etiqueta no catálogo só altera o catálogo. Nas fotos de exemplo, uma etiqueta original removida na interface pode reaparecer na próxima carga, pois o serviço volta a mesclar o conjunto fixo com os dados persistidos.
- O código guarda fotos no acervo do sistema e etiquetas no AsyncStorage do app. A função de voz depende de internet e usa um token Wit.ai embutido no cliente. O valor do token não é necessário para a análise. O upload é de áudio WAV.
- Existem rotas e configurações para Android, iOS e web. O manifesto de dependências não inclui `react-dom` nem `react-native-web`, e a leitura dos álbuns e a gravação WAV usam APIs nativas.
- A tag local `v1.2.0` aponta para o commit `6fd8e7c`. `app.json`, `package.json` e a tela Sobre ainda registram `1.0.0`. A comparação local entre `origin/develop` e `main` indicou árvores com o mesmo conteúdo.

## Continuidade neste computador

| Atividade | Resultado |
| --- | --- |
| Editar e validar o código | Viável. Node, npm, Git e VS Code estão instalados. A instalação reproduzível, a checagem de tipos e o bundle Android passaram. |
| Abrir no Android físico pelo Expo Go | Viável com Expo Go compatível com SDK 58 e comunicação entre celular e computador. Álbuns, microfone, transcrição e persistência ainda precisam de teste no aparelho. |
| Usar emulador ou compilar APK neste Windows | Requer preparar o SDK Android, as ferramentas do emulador quando aplicável e um JDK compatível com o Gradle, com 17 como referência inicial. O Expo SDK 58 usa `compileSdkVersion` 37. |
| Gerar APK pelo EAS | Os perfis de prévia e produção já pedem APK. O build depende de acesso ao projeto Expo vinculado e da assinatura Android. O perfil de desenvolvimento está declarado e `expo-dev-client` está ausente das dependências. |
| Compilar ou simular iOS | Para execução local do Xcode ou do simulador, é necessário macOS. O Windows pode iniciar um build remoto pelo EAS com os acessos e credenciais necessários. |

O computador tem um Ryzen 5 PRO 5650G com 6 núcleos e 12 processadores lógicos, virtualização habilitada, cerca de 16 GB de RAM e 150 GiB livres no disco C:. A RAM livre na amostragem foi de cerca de 1 GiB. Um celular físico permite testar o produto sem carregar um emulador nessa máquina.

Na pasta do repositório, `npm.cmd start` inicia o Expo com as dependências já instaladas. Em um Android físico, com a versão compatível do Expo Go e os dois aparelhos na mesma rede, o QR Code inicia a validação da galeria. O roteiro é conceder acesso às fotos, abrir um álbum real, salvar uma tag manual, reabrir o app para conferir a persistência, procurar a tag e gravar uma tag curta para testar o microfone e a transcrição. A tentativa em rede local e a integração com Wit.ai ficaram sem validação em aparelho.

Referências de ambiente: [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/), [React Native no Windows](https://reactnative.dev/docs/set-up-your-environment), [Expo Go e compatibilidade de versão](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/) e [Expo Build](https://docs.expo.dev/build/setup/).

## Arquivo criado

`ACOMPANHAMENTO_ANALISE_AMBIENTE.md` foi criado para registrar a revisão, o inventário, os testes e o roteiro de continuidade. A instalação gerou `node_modules`, que consta no `.gitignore`. A comparação com `HEAD` confirmou que os arquivos versionados da aplicação continuam com o conteúdo original.

A implementação posterior foi registrada no [acompanhamento da edição da galeria](ACOMPANHAMENTO_EDICAO_GALERIA.md).
