export const productStatuses = Object.freeze({
  publicado: 'Publicado',
  rascunho: 'Rascunho / em revisão',
  arquivado: 'Desativado',
});

// Read only the summary rendered by Decap, including authenticated drafts.
// Never fetch catalogue JSON separately: that would miss unsaved/private data.
export function parseProductSummary(summary) {
  const match = summary.trim().match(/^([\s\S]+)\nCódigo: ([^\n]+)\nStatus: (publicado|rascunho|arquivado)$/);
  if (!match) return null;
  return { title: match[1], code: match[2], status: match[3], statusLabel: productStatuses[match[3]] };
}

export const productSections = Object.freeze({
  title: { title: 'Informações do produto', hint: 'Comece pelo nome, código e categoria.' },
  summary: { title: 'Conteúdo da vitrine', hint: 'Estas informações ajudam o cliente a conhecer o produto.' },
  status: { title: 'Publicação', hint: 'Revise o cadastro e escolha se ele deve aparecer no site.' },
  slug: { title: 'Informações complementares', hint: 'Endereço da ficha, referência do catálogo e anotações da equipe.' },
});
