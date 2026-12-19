
from functools import lru_cache
import json
import re

from few_shots import FewShotPosts
from prompts.prompt_templates import LINKEDIN_PROMPT
from services.llm_service import LLMService


# ---------------- SERVICES ---------------- #

@lru_cache(maxsize=1)
def get_few_shot():
    return FewShotPosts()


@lru_cache(maxsize=1)
def get_llm_service():
    return LLMService()


# ---------------- POST LENGTH ---------------- #

def get_length_str(length):

    if length == "Short":
        return "1 to 5 lines"

    elif length == "Medium":
        return "6 to 10 lines"

    elif length == "Long":
        return "11 to 15 lines"

    else:
        raise ValueError("Invalid post length")


# ---------------- GENERATE LINKEDIN POST ---------------- #

def generate_post(
    length,
    language,
    tag,
    audience,
    tone,
    emoji,
    cta,
    model_name,
    retrieved_context="",
    variation_style="",
    requirements=""
):

    job_topics = [
        "job searching",
        "job search",
        "looking for job",
        "looking for a job",
        "looking for opportunities",
        "looking for opportunity",
        "open to work",
        "open to opportunities",
        "career opportunity",
        "career opportunities",
        "new opportunity",
        "new opportunities",
        "seeking job",
        "seeking opportunities",
        "hiring",
        "job"
    ]

    if tag.lower().strip() in job_topics:
        tag = "Open To Work"

    prompt = get_prompt(
        length=length,
        language=language,
        tag=tag,
        audience=audience,
        tone=tone,
        emoji=emoji,
        cta=cta,
        retrieved_context=retrieved_context,
        variation_style=variation_style,
        requirements=requirements
    )

    llm = get_llm_service().get_llm(model_name)

    response = llm.invoke(prompt)

    content = response.content

    if isinstance(content, str):

        post = content

    elif isinstance(content, list):

        text_parts = []

        for block in content:

            if isinstance(block, str):
                text_parts.append(block)

            elif isinstance(block, dict):

                if block.get("type") == "text":
                    text_parts.append(block.get("text", ""))

        post = "\n".join(text_parts)

    else:

        raise ValueError("Unexpected LLM response format")

    post = post.strip()

    if "</think>" in post:
        post = post.split("</think>", 1)[1].strip()

    return post


# ---------------- BUILD GENERATION PROMPT ---------------- #

def get_prompt(
    length,
    language,
    tag,
    audience,
    tone,
    emoji,
    cta,
    retrieved_context="",
    variation_style="",
    requirements=""
):

    length_str = get_length_str(length)

    prompt = LINKEDIN_PROMPT.format(
        topic=tag,
        audience=audience,
        tone=tone,
        length=length_str,
        language=language,
        emoji=emoji,
        cta="Yes" if cta else "No"
    )

    # ---------------- DOCUMENT CONTEXT ---------------- #

    if retrieved_context:

        prompt += f"""

DOCUMENT-BASED GENERATION:

The user has uploaded a document.

Use the retrieved document content as the primary source
of factual information.

Identify information relevant to the requested topic.

For career-related topics, prioritize:

- Technical skills
- Projects and technologies
- Certifications
- Achievements
- Education
- Relevant experience
- Professional interests

For project-related topics, focus on project details,
technologies, features and learning outcomes.

IMPORTANT:

- Do not simply summarize the entire document.
- Do not include unrelated information.
- Do not invent personal information or achievements.
- Do not exaggerate experience or qualifications.
- Use first-person language for personal branding
  and Open To Work posts.
- Only include details supported by the document.

UPLOADED DOCUMENT CONTENT:
--------------------------------

{retrieved_context}

--------------------------------

"""

    else:

        prompt += """

Generate an engaging LinkedIn post based on the user's topic.

Do not invent specific personal achievements,
certifications, companies or experiences.

For Open To Work topics, use first-person language.

"""

    # ---------------- ADDITIONAL REQUIREMENTS ---------------- #

    if requirements and requirements.strip():

        prompt += f"""

USER'S ADDITIONAL REQUIREMENTS:

{requirements.strip()}

Follow these instructions carefully while generating
the LinkedIn post.

IMPORTANT:

1. Give priority to the user's additional instructions.
2. Keep the original topic and intended meaning.
3. Use relevant information from the uploaded document.
4. Highlight the requested skills, projects or achievements
   only when supported by the document.
5. Never invent personal information.
6. Maintain the selected tone, language and length.
7. Make the post natural and suitable for LinkedIn.

"""

    # ---------------- VARIATION STYLE ---------------- #

    if variation_style:

        prompt += f"""

ADDITIONAL WRITING STYLE INSTRUCTION:

{variation_style}

IMPORTANT:

- Keep the user's selected tone.
- Keep the selected audience, language and length.
- Preserve the original topic and meaning.
- Change the writing approach and structure.
- Make this version noticeably different.
- Do not invent facts, achievements or experiences.

"""

    # ---------------- FEW-SHOT EXAMPLES ---------------- #

    examples = get_few_shot().get_filtered_posts(
        length,
        language,
        tag
    )

    if len(examples) > 0:

        prompt += "\n\nWriting Style Examples:\n"

        for i, example in enumerate(examples):

            prompt += f"""

Example {i + 1}:

{example['text']}

"""

            if i == 1:
                break

    # ---------------- FINAL OUTPUT INSTRUCTIONS ---------------- #

    prompt += """

FINAL OUTPUT RULES:

Return ONLY the final LinkedIn post.

Do NOT include reasoning, thinking process, analysis,
planning, explanations or drafts.

Do NOT include <think> or </think> tags.

Do NOT repeat the prompt instructions.

Do NOT say "Here is your LinkedIn post".

Start directly with the final LinkedIn post.

Your entire response must contain only the text
that should be published on LinkedIn.

"""

    return prompt


# ---------------- IMPROVE LINKEDIN POST ---------------- #

def improve_post(post, model_name="Gemini", requirements=""):

    if not post or not post.strip():
        raise ValueError("Please provide a LinkedIn post to improve.")

    requirements = requirements.strip() if requirements else ""

    prompt = f"""

You are an expert LinkedIn content editor.

Your task is to improve the following LinkedIn post.

DEFAULT IMPROVEMENT GOALS:

1. Grammar and spelling.
2. Sentence clarity and readability.
3. Professionalism and vocabulary.
4. Engagement and overall flow.
5. Opening hook, where appropriate.
6. Formatting and paragraph structure.

USER'S SPECIFIC IMPROVEMENT REQUIREMENTS:

{requirements if requirements else "No additional requirements provided. Follow the default improvement goals."}

IMPORTANT RULES:

- Give priority to the user's specific requirements.
- Preserve the original meaning and intent.
- Do not invent achievements, skills, projects,
  certifications, companies, dates or experiences.
- Do not introduce unsupported facts.
- Keep the original language.
- Maintain a natural and authentic writing style.
- Retain relevant hashtags where appropriate.

ORIGINAL LINKEDIN POST:
------------------------
{post}
------------------------

Return ONLY the improved LinkedIn post.

Do not explain the changes.
Do not include analysis or reasoning.
Do not say "Here is your improved post".

Start directly with the improved post.

"""

    llm = get_llm_service().get_llm(model_name)

    response = llm.invoke(prompt)

    content = response.content

    if isinstance(content, str):

        improved = content

    elif isinstance(content, list):

        text_parts = []

        for block in content:

            if isinstance(block, str):
                text_parts.append(block)

            elif isinstance(block, dict):

                if block.get("type") == "text":
                    text_parts.append(block.get("text", ""))

        improved = "\n".join(text_parts)

    else:

        raise ValueError("Unexpected LLM response format")

    improved = improved.strip()

    if "</think>" in improved:
        improved = improved.split("</think>", 1)[1].strip()

    return improved


# ---------------- ANALYZE LINKEDIN POST ---------------- #

def analyze_post(post, model_name="Gemini", requirements=""):

    if not post or not post.strip():
        raise ValueError("Please provide a LinkedIn post to analyze.")

    requirements = requirements.strip() if requirements else ""

    prompt = f"""

You are an expert LinkedIn content strategist.

Analyze the following LinkedIn post objectively.

LINKEDIN POST:
------------------------
{post}
------------------------

Evaluate these five quality areas:

1. Hook strength
2. Readability
3. Engagement potential
4. Structure and clarity
5. Hashtag relevance

Give each category an integer score from 0 to 100.

Also provide:

- strengths: exactly 3 positive observations.
- improvements: exactly 3 specific suggestions.
- summary: a short overall assessment.

USER REQUIREMENTS:
------------------------
{requirements if requirements else "No specific requirements were provided. Evaluate general post quality only."}
------------------------

"""

    if requirements:

        prompt += """

Additionally, evaluate how well the post satisfies
the user's requirements.

Return a requirement_score from 0 to 100 and exactly
3 requirement_feedback observations.

"""

    else:

        prompt += """

Set requirement_score to null.
Return requirement_feedback as an empty list.

"""

    prompt += """

Return ONLY valid JSON in exactly this structure:

{
    "scores": {
        "hook_strength": 80,
        "readability": 85,
        "engagement": 75,
        "structure": 80,
        "hashtags": 70
    },
    "requirement_score": 80,
    "requirement_feedback": [
        "Feedback 1",
        "Feedback 2",
        "Feedback 3"
    ],
    "strengths": [
        "Strength 1",
        "Strength 2",
        "Strength 3"
    ],
    "improvements": [
        "Suggestion 1",
        "Suggestion 2",
        "Suggestion 3"
    ],
    "summary": "Short assessment"
}

IMPORTANT:

- All quality scores must be integers from 0 to 100.
- Be honest and objective.
- Do not invent information about the author.
- Return JSON only, without Markdown code fences.

"""

    llm = get_llm_service().get_llm(model_name)

    response = llm.invoke(prompt)

    content = response.content

    if isinstance(content, list):

        content = "\n".join(
            block.get("text", "") if isinstance(block, dict)
            else str(block)
            for block in content
        )

    if not isinstance(content, str):
        raise ValueError("Unexpected AI response format.")

    content = content.strip()

    content = re.sub(r"^```(?:json)?\s*", "", content)
    content = re.sub(r"\s*```$", "", content)

    try:

        result = json.loads(content)

    except json.JSONDecodeError:

        raise ValueError(
            "AI returned an invalid analysis format. Please try again."
        )

    category_scores = result.get("scores", {})

    required_categories = [
        "hook_strength",
        "readability",
        "engagement",
        "structure",
        "hashtags"
    ]

    for category in required_categories:

        score = category_scores.get(category)

        if (
            not isinstance(score, (int, float))
            or isinstance(score, bool)
            or not 0 <= score <= 100
        ):

            raise ValueError(
                f"Invalid score returned for {category}."
            )

    quality_score = round(
        sum(
            category_scores[key]
            for key in required_categories
        ) / 5
    )

    requirement_score = result.get("requirement_score")

    if requirements:

        if (
            not isinstance(requirement_score, (int, float))
            or isinstance(requirement_score, bool)
            or not 0 <= requirement_score <= 100
        ):

            raise ValueError(
                "Invalid requirement score returned by AI."
            )

        overall_score = round(
            (0.7 * quality_score) +
            (0.3 * requirement_score)
        )

    else:

        requirement_score = None
        overall_score = quality_score

    result["quality_score"] = quality_score
    result["requirement_score"] = requirement_score
    result["overall_score"] = overall_score

    return result
