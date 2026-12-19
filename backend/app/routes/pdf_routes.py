
from fastapi import APIRouter, UploadFile, File, HTTPException
from io import BytesIO
from uuid import uuid4

from services.pdf_service import PDFService
#from services.chunking import ChunkingService#
from utils.chunking import ChunkingService
from services.chroma_service import ChromaService


router = APIRouter(
    prefix="/pdf",
    tags=["PDF-based Generation"]
)

pdf_service = PDFService()
chunking_service = ChunkingService()
chroma_service = ChromaService()


@router.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):

    try:
        # 1. Validate uploaded file
        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(
                status_code=400,
                detail="Only PDF files are allowed."
            )

        # 2. Read uploaded PDF
        pdf_bytes = await file.read()

        if not pdf_bytes:
            raise HTTPException(
                status_code=400,
                detail="Uploaded PDF is empty."
            )

        # 3. Convert bytes into file-like object
        uploaded_file = BytesIO(pdf_bytes)

        # 4. Extract text from PDF
        extracted_text = pdf_service.read_pdf(uploaded_file)

        if not extracted_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found in the PDF."
            )

        # 5. Divide extracted text into chunks
        chunks = chunking_service.create_chunks(extracted_text)

        if not chunks:
            raise HTTPException(
                status_code=400,
                detail="Unable to create text chunks from PDF."
            )

        # 6. Generate unique document ID
        document_id = str(uuid4())

        # 7. Store chunks in ChromaDB
        stored_count = chroma_service.add_documents(
            chunks=chunks,
            document_id=document_id
        )

        # 8. Return upload information
        return {
            "success": True,
            "message": "PDF uploaded and processed successfully.",
            "document_id": document_id,
            "filename": file.filename,
            "total_chunks": stored_count
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"PDF processing failed: {str(error)}"
        )
