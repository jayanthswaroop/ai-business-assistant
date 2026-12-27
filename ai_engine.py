from google import genai

from config import GEMINI_API_KEY


def ask_ai(question):
    if not GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY is not configured")

    client = genai.Client(api_key=GEMINI_API_KEY)
    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=question,
    )

    return response.text
