import { createCMSConfig } from './config.js';
import { installPanelTheme } from './theme.js';

const status = document.getElementById('panel-status');
const message = document.getElementById('panel-message');

async function boot() {
  const response = await fetch('runtime.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Configuração do painel indisponível. Execute o build do site.');
  const runtime = await response.json();
  const loopback = ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname);
  if (runtime.mode === 'local' && !loopback) throw new Error('A edição local só pode ser acessada neste computador.');
  if (runtime.mode !== 'local' && !runtime.authUrl) {
    message.textContent = 'O painel está preparado, mas a autenticação de produção ainda precisa ser configurada. Nenhuma edição anônima é permitida. Solicite a ativação ao responsável pelo site.';
    return;
  }
  window.CMS_MANUAL_INIT = true;
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'vendor/decap-cms.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('Não foi possível carregar o editor. Recarregue a página.'));
    document.head.append(script);
  });
  const portuguese = window.CMS.getLocale('pt');
  window.CMS.registerLocale('pt', {
    ...portuguese,
    app: { ...portuguese.app, header: { ...portuguese.app.header, content: 'Catálogo', media: 'Imagens' } },
    collection: {
      ...portuguese.collection,
      sidebar: { ...portuguese.collection.sidebar, collections: 'Gerenciar', searchAll: 'Buscar por nome ou código' },
      collectionTop: { ...portuguese.collection.collectionTop, newButton: 'Adicionar %{collectionLabel}', newButtonAriaLabel: 'Adicionar %{collectionLabel}', sortBy: 'Ordenar', filterBy: 'Filtrar', ascending: 'Crescente', descending: 'Decrescente' },
      entries: { ...portuguese.collection.entries, loadingEntries: 'Carregando cadastros…', cachingEntries: 'Preparando a busca…', noEntries: 'Nenhum cadastro encontrado.' },
    },
    editor: {
      ...portuguese.editor,
      editorToolbar: { ...portuguese.editor.editorToolbar, backCollection: 'Voltar para %{collectionLabel}', publish: 'Salvar alterações', publishing: 'Salvando…', published: 'Salvo', publishNow: 'Salvar agora', publishAndCreateNew: 'Salvar e criar outro', publishAndDuplicate: 'Salvar e duplicar', duplicate: 'Duplicar cadastro' },
      editorWidgets: { ...portuguese.editor.editorWidgets, image: { ...portuguese.editor.editorWidgets.image, choose: 'Selecionar imagem', chooseDifferent: 'Trocar imagem' } },
    },
    mediaLibrary: { ...portuguese.mediaLibrary, mediaLibraryModal: { ...portuguese.mediaLibrary.mediaLibraryModal, mediaAssets: 'Biblioteca de imagens', close: 'Fechar biblioteca', search: 'Buscar imagem pelo código…', upload: 'Enviar imagem', chooseSelected: 'Usar esta imagem' } },
    ui: { ...portuguese.ui, toast: { ...portuguese.ui.toast, entrySaved: 'Cadastro salvo. A exibição no site depende do status escolhido.', entryPublished: 'Cadastro salvo. A exibição no site depende do status escolhido.', onFailToPersist: 'Não foi possível salvar: %{details}', onFailToPublishEntry: 'Não foi possível salvar: %{details}' } },
  });
  window.CMS.registerEventListener({
    name: 'preSave',
    handler: ({ entry }) => {
      const data = entry.get('data');
      if (entry.get('collection') === 'products' && data.get('status') === 'publicado') {
        if (!data.get('image') || !data.get('image_alt') || !data.get('description') || !data.get('summary')) {
          throw new Error('Para publicar, preencha imagem oficial, descrição da imagem, resumo e descrição do produto.');
        }
        if (!/\.(png|jpe?g|webp)$/i.test(data.get('image'))) throw new Error('Use uma imagem oficial PNG, JPG ou WebP.');
      }
      return data;
    },
  });
  window.CMS.init({ config: createCMSConfig(runtime) });
  installPanelTheme(runtime);
  status.hidden = true;
}

boot().catch((error) => { message.textContent = error.message; status.hidden = false; });
