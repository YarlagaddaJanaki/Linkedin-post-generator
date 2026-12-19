
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Literal

from services.chroma_service import ChromaService
from post_generator import generate_post


router = APIRouter(
    prefix="/pdf",
    tags=["PDF-based Generation"]
)

chroma_service = ChromaService()


class PDFGenerateRequest(BaseModel):

    document_id: str = Field(min_length=1)

    topic: str = Field(min_length=1, max_length=500)

    length: Literal["Short", "Medium", "Long"] = "Medium"

    language: str = "English"

    audience: str = "Software Engineers"

    tone: str = "Professional"

    emoji: str = "Low"

    cta: bool = False

    model_name: Literal["Groq", "Gemini"] = "Gemini"

    variation_count: int = Field(default=3, ge=1, le=3)

    requirements: str = Field(default="", max_length=2000)


@router.post("/generate-variations")
def generate_pdf_based_variations(request: PDFGenerateRequest):

    try:

        # Retrieve relevant chunks from the uploaded PDF
        retrieved_documents = chroma_service.similarity_search(
            query=request.topic,
            document_id=request.document_id,
            k=8
        )

        if not retrieved_documents:

            raise HTTPException(
                status_code=404,
                detail="No relevant content found in this PDF for the given topic."
            )

        # Combine retrieved PDF content
        retrieved_context = "\n\n".join(
            document.page_content
            for document in retrieved_documents
        )
        print("\n========== RETRIEVED RESUME CONTENT ==========")
        print(retrieved_context)
        print("==============================================\n")

        styles = [
            "Use a professional, clear and structured writing approach.",

            "Use a conversational, friendly and engaging writing approach.",

            "Use a storytelling approach with an interesting opening."
        ]

        variations = []

        for index in range(request.variation_count):

            generated_post = generate_post(

                length=request.length,

                language=request.language,

                tag=request.topic,

                audience=request.audience,

                tone=request.tone,

                emoji=request.emoji,

                cta=request.cta,

                model_name=request.model_name,

                retrieved_context=retrieved_context,

                variation_style=styles[index],

                requirements=request.requirements

            )

            variations.append({

                "variation_number": index + 1,

                "style": styles[index],

                "content": generated_post

            })

        return {

            "success": True,

            "document_id": request.document_id,

            "topic": request.topic,

            "retrieved_chunks": len(retrieved_documents),

            "variations": variations

        }

    except HTTPException:
        raise

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"PDF-based generation failed: {str(error)}"
        )
