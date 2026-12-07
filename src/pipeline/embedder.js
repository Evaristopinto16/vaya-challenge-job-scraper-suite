import { EmbeddingModel, FlagEmbedding } from 'fastembed';

let embeddingModel = null;

async function getModel() {
  if (!embeddingModel) {
    console.log('[embedder] a carregar modelo local...');
    embeddingModel = await FlagEmbedding.init({
      model: EmbeddingModel.BGESmallENV15, // 384 dimensões
    });
    console.log('[embedder] modelo carregado.');
  }
  return embeddingModel;
}

/**
 * Gera embedding para uma vaga (passage).
 */
export async function generatePassageEmbedding(text) {
  if (!text || text.trim().length === 0) {
    throw new Error('Texto vazio para gerar embedding');
  }
  const model = await getModel();
  const batches = model.passageEmbed([text.slice(0, 8000)]);
  for await (const batch of batches) {
    return Array.from(batch[0]);
  }
  throw new Error('Falha ao gerar embedding');
}

/**
 * Gera embedding para o perfil do utilizador (query).
 */
export async function generateQueryEmbedding(text) {
  if (!text || text.trim().length === 0) {
    throw new Error('Texto vazio para gerar embedding');
  }
  const model = await getModel();
  const embedding = await model.queryEmbed(text.slice(0, 8000));
  return Array.from(embedding);
}