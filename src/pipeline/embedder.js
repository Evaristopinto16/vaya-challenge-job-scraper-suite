import { EmbeddingModel, FlagEmbedding } from 'fastembed';

let embeddingModel = null;

async function getModel() {
  if (!embeddingModel) {
    console.log('[embedder] a carregar modelo local (pode demorar na primeira vez)...');
    embeddingModel = await FlagEmbedding.init({
      model: EmbeddingModel.BGESmallENV15, // 384 dimensões
    });
    console.log('[embedder] modelo carregado.');
  }
  return embeddingModel;
}

/**
 * Gera embedding para uma vaga (passage).
 * @param {string} text
 * @returns {Promise<number[]>}
 */
export async function generatePassageEmbedding(text) {
  if (!text || text.trim().length === 0) {
    throw new Error('Texto vazio para gerar embedding');
  }
  const model = await getModel();
  // O passageEmbed retorna um gerador de batches; pegamos no primeiro item
  const batches = model.passageEmbed([text.slice(0, 8000)]);
  for await (const batch of batches) {
    return Array.from(batch[0]); // Converte Float32Array para number[]
  }
  throw new Error('Falha ao gerar embedding');
}

/**
 * Gera embedding para o perfil do utilizador (query).
 * @param {string} text
 * @returns {Promise<number[]>}
 */
export async function generateQueryEmbedding(text) {
  if (!text || text.trim().length === 0) {
    throw new Error('Texto vazio para gerar embedding');
  }
  const model = await getModel();
  const embedding = await model.queryEmbed(text.slice(0, 8000));
  return Array.from(embedding);
}