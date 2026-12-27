# Motor único da revista
Desde dezembro de 2026, a pré-visualização do editor, a revisão, o leitor
público e a preparação do PDF usam o mesmo conjunto de ficheiros publicado
em `motor/v1/`, selecionado por `motor-router.js` e `motor/manifest.json`.
O editor continua a guardar os dados da edição pelo mecanismo existente;
não é necessário copiar o código do leitor nem guardar novamente uma edição.
As edições de outubro e novembro de 2026 continuam a usar o motor original
na raiz do repositório, com os seus ficheiros de edição intactos.

A configuração de versões é por **mês de edição**, não por data do último
acesso. Uma alteração de apresentação destinada a futuras edições deve
criar um novo diretório imutável `motor/vN/`, copiar os componentes comuns,
testar a pré-visualização, o leitor, o índice e o documento de impressão, e
acrescentar uma fronteira de edição crescente ao manifesto. Não alterar
uma versão já aplicada a uma edição publicada sem autorização expressa.
O editor consulta esse manifesto sem cache e carrega o mesmo motor que o
leitor; nunca copiar ou publicar código do editor, credenciais, rascunhos
ou dados privados neste diretório. As imagens dos livros são ligadas pelo
identificador do catálogo e mantidas como ligações externas na impressão.

Verificação da v1: edição real de dezembro, três percursos com 74 páginas
iguais no mesmo navegador de teste, impressão igual nas duas origens,
cinco ligações de capa, dois vídeos, e navegação de/para outubro e novembro.
A paginação pode variar noutro navegador por métricas de fontes e de texto;
a pré-visualização e o leitor usam os mesmos cálculos no mesmo ambiente.

O editor verifica a integridade SHA-384 do encaminhador e de cada script /
folha de estilos antes de o executar, pelo que uma mudança de versão do
motor exige publicar os novos ficheiros, atualizar o manifesto e os hashes
confiáveis do encaminhador, e atualizar apenas o hash do mesmo encaminhador
no editor. Esta é uma atualização técnica coordenada; as alterações
editoriais normais (textos, imagens, ordem, áudio, ligações) não precisam
de qualquer atualização de código.
