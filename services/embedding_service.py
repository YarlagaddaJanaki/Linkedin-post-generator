
import os

os.environ["USE_TF"] = "0"
os.environ["USE_TORCH"] = "1"
os.environ["CUDA_VISIBLE_DEVICES"] = ""
from functools import lru_cache

# Force CPU loading on Windows
os.environ.setdefault("CUDA_VISIBLE_DEVICES", "")

from langchain_core.embeddings import Embeddings
from sentence_transformers import SentenceTransformer

MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"


class SentenceTransformerEmbeddings(Embeddings):

    def __init__(self, model: SentenceTransformer):
        self._model = model

    def embed_documents(self, texts: list[str]) -> list[list[float]]:

        vectors = self._model.encode(
            texts,
            show_progress_bar=False,
            convert_to_numpy=True
        )

        return vectors.tolist()

    def embed_query(self, text: str) -> list[float]:

        vector = self._model.encode(
            text,
            show_progress_bar=False,
            convert_to_numpy=True
        )

        return vector.tolist()


@lru_cache(maxsize=1)
def get_embedding_model() -> SentenceTransformerEmbeddings:

    model = SentenceTransformer(
        MODEL_NAME,
        device="cpu",
        model_kwargs={"low_cpu_mem_usage": False}
    )

    return SentenceTransformerEmbeddings(model)
