"""Rewrite a passage the author highlighted in an article or minutes ("AI" in the editor's
selection toolbar). Plain text in, plain text out: paragraphs separated by a blank line."""

from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.common import ULID_PATTERN, Usage

RewriteAction = Literal["improve", "rewrite", "shorten", "tone"]
RewriteTone = Literal["formal", "neutral", "friendly", "persuasive"]


class RewriteRequest(BaseModel):
    document_id: str = Field(pattern=ULID_PATTERN)
    kind: Literal["article", "minutes"]
    action: RewriteAction
    tone: RewriteTone | None = None
    text: str = Field(min_length=1, max_length=6000)


class LlmRewrite(BaseModel):
    text: str


class RewriteResult(BaseModel):
    model: str
    text: str
    usage: list[Usage]
