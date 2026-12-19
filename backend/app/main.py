
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Literal

from backend.app.database import engine, Base
from backend.app import models
from backend.app.routes.saved_posts import router as saved_posts_router
from backend.app.routes.pdf_routes import router as pdf_router
from backend.app.routes.pdf_generate_routes import router as pdf_generate_router

from post_generator import generate_post, improve_post, analyze_post


# --------------------------------------------------
# Database Initialization
# --------------------------------------------------

Base.metadata.create_all(bind=engine)


# --------------------------------------------------
# FastAPI Application
# --------------------------------------------------

app = FastAPI(
    title="LinkedIn Post Generator API",
    description="Backend API for AI-powered LinkedIn post generation",
    version="1.5.0"
)

app.include_router(saved_posts_router)
app.include_router(pdf_router)
app.include_router(pdf_generate_router)

# --------------------------------------------------
# CORS Configuration
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# Request Models
# --------------------------------------------------

# Single post generation request
class GeneratePostRequest(BaseModel):

    topic: str = Field(
        min_length=1,
        max_length=500
    )

    length: Literal["Short", "Medium", "Long"] = "Medium"

    language: str = "English"

    audience: str = "Software Engineers"

    tone: str = "Professional"

    emoji: str = "Low"

    cta: bool = False

    model_name: Literal["Groq", "Gemini"] = "Gemini"

    retrieved_context: str = ""


# Multiple post variations request
class GenerateVariationsRequest(GeneratePostRequest):

    variation_count: int = Field(
        default=3,
        ge=1,
        le=3
    )


# Improve existing LinkedIn post request
class ImprovePostRequest(BaseModel):

    post: str = Field(
        min_length=1,
        max_length=10000
    )

    requirements: str = Field(
        default="",
        max_length=2000
    )

    model_name: Literal["Groq", "Gemini"] = "Gemini"


# Analyze LinkedIn post request
class AnalyzePostRequest(BaseModel):

    post: str = Field(
        min_length=1,
        max_length=10000
    )

    requirements: str = Field(
        default="",
        max_length=2000
    )

    model_name: Literal["Groq", "Gemini"] = "Gemini"


# --------------------------------------------------
# Home Route
# --------------------------------------------------

@app.get("/")
def home():

    return {
        "message": "LinkedIn Post Generator API is running!"
    }


# --------------------------------------------------
# Health Check
# --------------------------------------------------

@app.get("/health")
def health_check():

    return {
        "status": "healthy"
    }


# --------------------------------------------------
# Generate Single LinkedIn Post
# --------------------------------------------------

@app.post("/generate-post")
def create_post(request: GeneratePostRequest):

    try:

        generated_post = generate_post(

            length=request.length,

            language=request.language,

            tag=request.topic,

            audience=request.audience,

            tone=request.tone,

            emoji=request.emoji,

            cta=request.cta,

            model_name=request.model_name,

            retrieved_context=request.retrieved_context

        )

        return {

            "success": True,

            "topic": request.topic,

            "generated_post": generated_post

        }

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Post generation failed: {str(error)}"
        )


# --------------------------------------------------
# Generate Multiple LinkedIn Post Variations
# --------------------------------------------------

@app.post("/generate-variations")
def create_variations(request: GenerateVariationsRequest):

    styles = [

        "Use a professional, clear and structured writing approach.",

        "Use a conversational, friendly and engaging writing approach.",

        "Use a storytelling approach with an interesting opening."

    ]

    try:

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

                retrieved_context=request.retrieved_context,

                variation_style=styles[index]

            )

            variations.append({

                "variation_number": index + 1,

                "style": styles[index],

                "content": generated_post

            })

        return {

            "success": True,

            "topic": request.topic,

            "variations": variations

        }

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Variation generation failed: {str(error)}"
        )


# --------------------------------------------------
# Improve Existing LinkedIn Post
# --------------------------------------------------

@app.post("/improve-post")
def improve_linkedin_post(request: ImprovePostRequest):

    try:

        improved_content = improve_post(

            post=request.post,

            model_name=request.model_name,

            requirements=request.requirements

        )

        return {

            "success": True,

            "original_post": request.post,

            "requirements": request.requirements,

            "improved_post": improved_content

        }

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Post improvement failed: {str(error)}"
        )


# --------------------------------------------------
# Analyze LinkedIn Post Quality
# --------------------------------------------------

@app.post("/analyze-post")
def analyze_linkedin_post(request: AnalyzePostRequest):

    try:

        result = analyze_post(

            post=request.post,

            model_name=request.model_name,

            requirements=request.requirements

        )

        return {

            "success": True,

            "analysis": result

        }

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Post analysis failed: {str(error)}"
        )
