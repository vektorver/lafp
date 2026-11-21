export const config = {
  port: Number(process.env.PORT) || 4100,
  qdrantUrl: process.env.QDRANT_URL || 'http://vectors:6333',
  collection: process.env.RAG_COLLECTION || 'documents',
  vectorSize: Number(process.env.RAG_VECTOR_SIZE) || 1024,
  distance: process.env.RAG_DISTANCE || 'Cosine',
};
