"""The editor's AI menu: the right task is asked for, and the answer comes back as clean
paragraphs."""

from typing import Any

from app.config import Settings
from app.providers.llm import LlmUsage
from app.schemas.rewrite import LlmRewrite, RewriteRequest
from app.services.rewrite import PassageRewriter

DOCUMENT = "01jdz0000000000000000000dd"


class FakeLlm:
    def __init__(self, text: str) -> None:
        self.text = text
        self.calls: list[dict[str, Any]] = []

    def complete(self, **kwargs: Any) -> tuple[Any, LlmUsage]:
        self.calls.append(kwargs)
        return LlmRewrite(text=self.text), LlmUsage(
            model=kwargs["model"], input_tokens=300, output_tokens=200
        )


def test_a_tone_change_asks_for_that_tone_and_keeps_the_passage() -> None:
    llm = FakeLlm("The council approved the budget.")
    request = RewriteRequest(
        document_id=DOCUMENT, kind="minutes", action="tone", tone="formal", text="They OK'd it."
    )

    result = PassageRewriter(Settings(llm_model="gpt-6.2-sol"), llm).rewrite(request)

    message = llm.calls[0]["messages"][0]
    assert "formal tone" in message
    assert "They OK'd it." in message
    assert "official meeting minutes" in llm.calls[0]["instructions"]
    assert result.text == "The council approved the budget."
    assert [usage.kind for usage in result.usage] == ["llm_input_tokens", "llm_output_tokens"]


def test_paragraphs_are_kept_and_tidied() -> None:
    llm = FakeLlm("  First   paragraph.\n\n\n\nSecond\nparagraph.  ")
    request = RewriteRequest(document_id=DOCUMENT, kind="article", action="improve", text="a\n\nb")

    result = PassageRewriter(Settings(llm_model="gpt-6.2-sol"), llm).rewrite(request)

    assert result.text == "First paragraph.\n\nSecond paragraph."
