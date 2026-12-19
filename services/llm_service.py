
import os
from dotenv import load_dotenv

from langchain_groq import ChatGroq
from langchain_google_genai import ChatGoogleGenerativeAI

load_dotenv()


class LLMService:

    def __init__(self):
        self.groq = None
        self.gemini = None

    def get_llm(self, model_name="Gemini"):

        if model_name == "Groq":

            if self.groq is None:
                groq_api_key = os.getenv("GROQ_API_KEY")

                if not groq_api_key:
                    raise ValueError("GROQ_API_KEY is missing")

                self.groq = ChatGroq(
                    model="openai/gpt-oss-20b",
                    temperature=0.7,
                    groq_api_key=groq_api_key
                )

            return self.groq

        elif model_name == "Gemini":

            if self.gemini is None:
                google_api_key = os.getenv("GOOGLE_API_KEY")

                if not google_api_key:
                    raise ValueError("GOOGLE_API_KEY is missing")

                self.gemini = ChatGoogleGenerativeAI(
                    model="gemini-2.5-flash",
                    temperature=0.7,
                    google_api_key=google_api_key
                )

            return self.gemini

        else:
            raise ValueError("Unsupported model. Choose Groq or Gemini.")
