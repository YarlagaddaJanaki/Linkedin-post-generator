
from functools import lru_cache
from uuid import uuid4

from langchain_chroma import Chroma

from services.embedding_service import get_embedding_model


# ---------------- CHROMA DATABASE ---------------- #

@lru_cache(maxsize=1)
def get_chroma_service():

    return Chroma(
        collection_name="linkedin_pdf_documents",
        embedding_function=get_embedding_model(),
        persist_directory="./chroma_db"
    )


# ---------------- CHROMA SERVICE ---------------- #

class ChromaService:

    def __init__(self, db=None):

        self.db = db if db is not None else get_chroma_service()

    # ---------------- STORE PDF CHUNKS ---------------- #

    def add_documents(self, chunks, document_id):

        if not chunks:
            raise ValueError("No text chunks available to store.")

        # Store document ID and chunk index as metadata.
        metadatas = [
            {
                "document_id": document_id,
                "chunk_index": index
            }
            for index in range(len(chunks))
        ]

        # Generate unique IDs for every chunk.
        ids = [
            str(uuid4())
            for _ in chunks
        ]

        self.db.add_texts(
            texts=chunks,
            metadatas=metadatas,
            ids=ids
        )

        return len(chunks)

    # ---------------- RETRIEVE RELEVANT PDF CONTENT ---------------- #

    def similarity_search(
        self,
        query,
        document_id,
        k=8
    ):

        if not query or not query.strip():
            raise ValueError("Search query cannot be empty.")

        if not document_id:
            raise ValueError("Document ID is required.")

        if k < 1:
            raise ValueError("Retrieval count must be at least 1.")

        # Restrict retrieval to the selected uploaded PDF.
        document_filter = {
            "document_id": document_id
        }

        # MMR retrieves relevant but less repetitive chunks.
        results = self.db.max_marginal_relevance_search(
            query=query,
            k=k,
            fetch_k=max(24, k * 3),
            lambda_mult=0.65,
            filter=document_filter
        )

        return results

