export function createCMSConfig(runtime) {
  const local = runtime.mode === 'local';
  return {
    load_config_file: false,
    backend: local ? { name: 'git-gateway' } : {
      name: 'github', repo: runtime.repository, branch: runtime.branch,
      base_url: runtime.authUrl, auth_endpoint: runtime.authEndpoint,
      commit_messages: { create: 'content: cria {{collection}} {{slug}}', update: 'content: atualiza {{collection}} {{slug}}', uploadMedia: 'content: envia imagem {{path}}' },
    },
    ...(local ? { local_backend: { url: runtime.proxyUrl } } : {}),
    publish_mode: 'simple',
    show_preview_links: false,
    locale: 'pt',
    site_url: runtime.siteUrl || '/',
    display_url: runtime.basePath,
    logo: { src: `${runtime.basePath}assets/images/brands/emepel.jpeg`, show_in_header: true },
    media_folder: 'assets/images/products',
    public_folder: 'assets/images/products',
    slug: { encoding: 'ascii', clean_accents: true, sanitize_replacement: '-' },
    collections: [
      {
        name: 'products', label: 'Produtos', label_singular: 'Produto', folder: 'content/products',
        description: 'Cadastre, revise e organize os produtos da vitrine.',
        create: true, delete: false, format: 'json', extension: 'json', slug: '{{code}}', identifier_field: 'title',
        // Newlines also leave a readable fallback when the optional theme is unavailable.
        summary: '{{title}}\nCódigo: {{code}}\nStatus: {{status}}',
        sortable_fields: [{ field: 'title', label: 'Nome do produto', default_sort: 'asc' }, { field: 'code', label: 'Código' }, { field: 'status', label: 'Exibição no site' }, { field: 'order', label: 'Ordem na vitrine' }],
        view_filters: [{ label: 'Publicados', field: 'status', pattern: '^publicado$' }, { label: 'Rascunhos / em revisão', field: 'status', pattern: '^rascunho$' }, { label: 'Desativados', field: 'status', pattern: '^arquivado$' }],
        editor: { preview: false },
        fields: [
          { name: 'title', label: 'Nome do produto', widget: 'string', hint: 'Use o nome oficial, como ele deve aparecer para o cliente.' },
          { name: 'code', label: 'Código do produto', widget: 'string', pattern: ['^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$', 'Use letras, números, ponto, hífen ou sublinhado, sem espaços.'], hint: 'Código único do fabricante. Não reutilize códigos nem altere os já cadastrados.' },
          { name: 'category', label: 'Categoria', widget: 'relation', collection: 'categories', search_fields: ['title'], value_field: 'slug', display_fields: ['title'] },
          { name: 'brand', label: 'Marca', widget: 'string', required: false },
          { name: 'summary', label: 'Resumo', widget: 'string', required: false, hint: 'Texto curto mostrado na lista de produtos. Informe a apresentação, medida ou característica principal. Obrigatório para publicar.' },
          { name: 'description', label: 'Descrição do produto', widget: 'text', required: false, hint: 'Explique a aplicação e os diferenciais. Use informações conferidas no catálogo oficial. Obrigatória para publicar.' },
          { name: 'image', label: 'Imagem oficial', widget: 'image', required: false, choose_url: false, media_library: { config: { multiple: false, max_file_size: 10000000 } }, hint: 'Escolha uma imagem da biblioteca ou envie uma nova. PNG, JPG ou WebP, até 10 MB. Obrigatória para publicar.' },
          { name: 'image_alt', label: 'Descrição da imagem', widget: 'string', required: false, hint: 'Descreva o produto da foto em uma frase. Ajuda pessoas que usam leitores de tela. Obrigatória para publicar.' },
          { name: 'specifications', label: 'Especificações técnicas', label_singular: 'especificação', widget: 'list', required: false, collapsed: true, summary: '{{fields.label}}: {{fields.value}}', fields: [{ name: 'label', label: 'Característica', widget: 'string' }, { name: 'value', label: 'Valor', widget: 'string' }] },
          { name: 'status', label: 'Exibição no site', widget: 'select', default: 'rascunho', options: [{ label: 'Rascunho — não aparece no site', value: 'rascunho' }, { label: 'Publicado — aparece no site', value: 'publicado' }, { label: 'Desativado — retirado da vitrine', value: 'arquivado' }], hint: 'Escolha Publicado somente após revisar o cadastro. Salvar um rascunho preserva o trabalho sem exibi-lo na vitrine.' },
          { name: 'featured', label: 'Destacar produto', widget: 'boolean', default: false, required: false, hint: 'Dá prioridade ao produto na apresentação da vitrine.' },
          { name: 'order', label: 'Ordem na vitrine', widget: 'number', value_type: 'int', min: 0, default: 100, required: false, hint: 'Números menores aparecem primeiro entre produtos com a mesma prioridade. Mantenha 100 se não precisar ordenar.' },
          { name: 'slug', label: 'Endereço da ficha', widget: 'string', required: false, pattern: ['^[a-z0-9]+(?:-[a-z0-9]+)*$', 'Use letras minúsculas, números e hífens.'], hint: 'Se vazio, o código será usado. Evite alterar o endereço de um produto já divulgado.' },
          { name: 'source_page', label: 'Página do catálogo de referência', widget: 'number', value_type: 'int', min: 1, required: false },
          { name: 'internal_notes', label: 'Observações internas / pendências', widget: 'text', required: false, hint: 'Nunca aparece no site público.' },
        ],
      },
      {
        name: 'categories', label: 'Categorias', label_singular: 'Categoria', folder: 'content/categories',
        description: 'Organize os filtros que ajudam o cliente a encontrar os produtos.',
        create: true, delete: false, format: 'json', extension: 'json', slug: '{{slug}}',
        summary: '{{title}}', sortable_fields: [{ field: 'order', label: 'Ordem no filtro', default_sort: 'asc' }, { field: 'title', label: 'Nome' }], editor: { preview: false },
        fields: [
          { name: 'title', label: 'Nome', widget: 'string' },
          { name: 'slug', label: 'Identificador', widget: 'string', pattern: ['^[a-z0-9]+(?:-[a-z0-9]+)*$', 'Use letras minúsculas, números e hífens.'], hint: 'Exemplo: papeis-higienicos. Não altere se já houver produtos nesta categoria.' },
          { name: 'active', label: 'Categoria ativa no site', widget: 'boolean', default: true, hint: 'Desativar oculta também seus produtos da vitrine, sem apagar os cadastros.' },
          { name: 'order', label: 'Ordem no filtro', widget: 'number', value_type: 'int', min: 0, default: 100 },
        ],
      },
    ],
  };
}
