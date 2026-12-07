# Biblioteca Universal na Revista do Podcast

Estado: leitor preparado; falta integrar os campos no editor privado antes de ativar a secção.

A secção chama-se **Biblioteca Universal — Edição Digital de Livros em Domínio Público**.
Cada capa ocupa uma página inteira, sem margens editoriais, títulos repetidos ou créditos
sobre a imagem. As páginas de apresentação são opcionais e surgem depois da capa.
A imagem de fundo do texto é independente da capa.

## Dados da edição

O novo campo é um array `libraryBooks`. Não o converter em episódios regulares,
extras, trailers ou novidades. Cada entrada identifica o livro pelo `id` exato
do catálogo da Biblioteca Universal.

| Campo | Função |
| --- | --- |
| id | Identificador da obra em classicos/catalogo.json |
| title, author | Metadados do livro, conservados no rascunho |
| cover | Capa; por omissão usa books/{id}/cover.jpg da Biblioteca Universal |
| bookCover | Imagem opcional para o fundo do texto, compatível com RevistaTheme |
| backgroundAdjustments | Ajustes já existentes para o fundo do texto |
| text, hasText | Texto de apresentação opcional; vazio nunca cria uma página |
| textAuthor | Autor do texto, quando existir |
| hasAudio | false desativa o áudio; nos restantes casos usa o episódio associado ao livro |
| podcastEpisode | Cópia dos dados do episódio da Biblioteca Universal para recuperação offline |

O leitor obtém a ligação diretamente de `podcastEpisode.audioUrl` (ou da página
`podcastEpisode.url` quando só existir essa ligação). Não pesquisa um episódio pelo
título, não carrega ficheiros áudio novos e não usa o campo genérico `audio` de
uma entrada importada para substituir a associação da Biblioteca Universal.

Sem texto, o leitor áudio fica sobre a parte inferior da página da capa. Com texto,
fica no fim da apresentação. Sem áudio, não mostra um leitor ou aviso vazio.
A capa liga à leitura do livro na Biblioteca Universal. A ligação do livro e a
ligação do episódio permanecem clicáveis no PDF.

O índice, a leitura ampliada, a revisão partilhada e o PDF usam o mesmo renderizador.
A secção só existe nas edições que contenham livros selecionados. Nenhuma edição
ou rascunho de conteúdo é alterado por esta preparação.

## Integração pendente no editor privado

O editor atual é o Site `appgprj_6ae48cab37dc8191b174e71ea51c91f2`.
O código da sua versão atual não esteve acessível nesta sessão: o helper de abertura
falhou e o acesso Git estava bloqueado pelo ambiente de execução. Não substituir
o Site por uma versão antiga do editor público nem mudar as suas permissões.

Quando o acesso estiver disponível:

1. Abrir o código atual desse mesmo Site e preservar rascunhos, publicação,
   colaboração, compressão de imagens e definições existentes.
2. Acrescentar um grupo próprio com seleção da obra no catálogo, capa, imagem de
   fundo, texto opcional e seleção de áudio opcional. Guardar os metadados e
   `podcastEpisode` do livro selecionado como cópia de recuperação.
3. Incluir `libraryBooks` em criação, importação, exportação, recuperação, gravação,
   revisão partilhada, limpeza de imagens e publicação, sem perder campos.
4. Atualizar o leitor usado pela pré-visualização privada e a lista de cores dos
   separadores. Usar `RevistaLibrary.load` antes de paginar.
5. Validar visualmente os três casos: capa apenas; capa e áudio; capa e texto com
   fundo próprio, com e sem áudio. Confirmar também o PDF e a persistência após
   recarregar e mudar de edição.
6. Só concluir e ativar a funcionalidade depois de publicar a atualização do
   editor e do leitor e confirmar o funcionamento de ponta a ponta.

## Validação executada

`node --test --test-isolation=none tests/library-books.test.cjs tests/pdf-export.test.cjs tests/section-colors.cjs`

26 testes passaram. O ambiente não permitiu executar a revisão visual em navegador.
