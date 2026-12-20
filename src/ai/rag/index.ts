// RAG (Retrieval-Augmented Generation) helper template.
// Replace with your vector store (pgvector, Pinecone, Qdrant, etc.) when needed.

export interface RetrievedChunk {
  id: string;
  content: string;
  score: number;
}

export async function searchKnowledgeBase(_query: string, _topK = 5): Promise<RetrievedChunk[]> {
  return [];
}
