"""Rework a highlighted passage: improve, rewrite, shorten or change its tone. One short call
with the main model (low reasoning); facts and quotes must stay as they are."""

from app.config import Settings, get_settings
from app.providers.llm import LlmProvider, get_llm_provider
from app.schemas.rewrite import LlmRewrite, RewriteRequest, RewriteResult
from app.services.metadata import render, usage_records

# A reworked passage is about as long as the original; this leaves room to spare.
MAX_OUTPUT_TOKENS = 4000


class PassageRewriter:
    def __init__(self, settings: Settings | None = None, llm: LlmProvider | None = None) -> None:
        self.settings = settings or get_settings()
        self.llm = llm or get_llm_provider(self.settings)

    def rewrite(self, request: RewriteRequest) -> RewriteResult:
        model = self.settings.llm_model
        answer, usage = self.llm.complete(
            model=model,
            instructions=render("rewrite_system.j2", kind=request.kind),
            messages=[
                render(
                    "rewrite_request.j2",
                    action=request.action,
                    tone=request.tone or "neutral",
                    text=request.text.strip(),
                )
            ],
            schema=LlmRewrite,
            reasoning_effort=self.settings.llm_reasoning_effort,
            max_output_tokens=MAX_OUTPUT_TOKENS,
        )
        paragraphs = [" ".join(part.split()) for part in answer.text.strip().split("\n\n")]
        return RewriteResult(
            model=model,
            text="\n\n".join(part for part in paragraphs if part),
            usage=usage_records([usage]),
        )
