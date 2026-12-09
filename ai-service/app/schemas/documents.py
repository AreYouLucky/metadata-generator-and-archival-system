"""Articles and minutes written from videos the archive has already processed.

Laravel sends what each video already has (its transcript, the active metadata's summary,
chapters, quotes and keywords, confirmed subjects, named speakers and the analysed key
frames), so nothing is transcribed, condensed or looked at again: one call writes the
document. The answer comes back as blocks; Laravel turns them into editor HTML."""

from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.common import ULID_PATTERN, Usage
from app.schemas.descriptive import EventContext

DocumentKind = Literal["article", "minutes"]
BlockType = Literal["heading", "paragraph", "bullets", "numbered", "quote", "table", "photo"]


class SourceChapter(BaseModel):
    start: float = Field(ge=0)
    title: str = Field(max_length=250)


class SourceQuote(BaseModel):
    start: float = Field(ge=0)
    speaker: str | None = Field(default=None, max_length=120)
    text: str = Field(max_length=1000)


class SourceFrame(BaseModel):
    """An analysed key frame the document may use as a photo."""

    id: int = Field(ge=1)
    time_sec: float = Field(ge=0)
    description: str = Field(max_length=2000)


class SourceLine(BaseModel):
    start: float = Field(ge=0)
    speaker: str | None = Field(default=None, max_length=120)
    text: str


class SourceVideo(BaseModel):
    record_id: str = Field(pattern=ULID_PATTERN)
    title: str = Field(max_length=250)
    date: str | None = Field(default=None, pattern=r"^\d{4}-\d{2}-\d{2}$")
    series: str | None = Field(default=None, max_length=250)
    location: str | None = Field(default=None, max_length=250)
    speakers: list[str] = Field(default=[], max_length=100)
    summary: str = Field(default="", max_length=10000)
    keywords: list[str] = Field(default=[], max_length=50)
    subjects: list[str] = Field(default=[], max_length=50)
    chapters: list[SourceChapter] = Field(default=[], max_length=200)
    quotes: list[SourceQuote] = Field(default=[], max_length=20)
    frames: list[SourceFrame] = Field(default=[], max_length=60)
    transcript: list[SourceLine] = Field(default=[], max_length=20000)


class GenerateDocumentRequest(BaseModel):
    document_id: str = Field(pattern=ULID_PATTERN)
    kind: DocumentKind
    project: EventContext | None = None
    videos: list[SourceVideo] = Field(min_length=1, max_length=20)
    instructions: str | None = Field(default=None, max_length=2000)


class DocumentBlock(BaseModel):
    """One piece of the document. Every field is always present (strict structured output);
    the ones a type doesn't use are empty or null."""

    type: BlockType
    # heading, paragraph and quote text; the caption of a photo.
    text: str
    # bullets and numbered items.
    items: list[str]
    # table rows, the header row first.
    rows: list[list[str]]
    # who said a quote.
    speaker: str | None
    # the key frame a photo shows: one of the listed frame ids.
    frame_id: int | None


class LlmDocument(BaseModel):
    title: str
    blocks: list[DocumentBlock]


class GenerateDocumentResult(BaseModel):
    model: str
    title: str
    blocks: list[DocumentBlock]
    usage: list[Usage]
