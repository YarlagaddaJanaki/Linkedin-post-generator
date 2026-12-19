
from functools import lru_cache
from uuid import uuid4

from langchain_chroma import Chroma
from services.embedding_service import get_embedding_model


@lru_cache(maxsize=1)
def get_chroma_service():

    return Chroma(
        collection_name="linkedin_pdf_documents",
        embedding_function=get_embedding_model(),
        persist_directory="./chroma_db"
    )


class ChromaService:

    def __init__(self, db=None):
        self.db = db if db is not None else get_chroma_service()

    def add_documents(self, chunks, document_id):

        if not chunks:
            raise ValueError("No text chunks available to store.")

        metadatas = [
            {"document_id": document_id}
            for _ in chunks
        ]

        ids = [str(uuid4()) for _ in chunks]

        self.db.add_texts(
            texts=chunks,
            metadatas=metadatas,
            ids=ids
        )

        return len(chunks)

    def similarity_search(self, query, document_id, k=3):

        return self.db.similarity_search(
            query,
            k=k,
            filter={"document_id": document_id}
        )
