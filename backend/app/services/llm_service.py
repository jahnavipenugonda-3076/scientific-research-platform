

from groq import Groq
from app.core.config import settings


def generate_ai_response(
    agent_name: str,
    topic: str,
    instructions: str
):

    if not settings.GROQ_API_KEY:
        raise ValueError("GROQ_API_KEY is missing in .env")

    client = Groq(api_key=settings.GROQ_API_KEY)

    response = client.chat.completions.create(
        model=settings.GROQ_MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a scientific research assistant. "
                    "Never invent citations, papers, statistics "
                    "or experimental results. Clearly state "
                    "uncertainty and limitations."
                )
            },
            {
                "role": "user",
                "content": (
                    f"Agent: {agent_name}\n"
                    f"Topic: {topic}\n"
                    f"Task: {instructions}"
                )
            }
        ],
        temperature=0.3,
        max_tokens=1200
    )

    return response.choices[0].message.content
