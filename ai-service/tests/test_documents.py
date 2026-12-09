"""Articles and minutes: what is sent (existing metadata, transcripts within budget) and
what is kept of the answer (only offered photos, no empty blocks)."""

from typing import Any

from app.config import Settings
from app.providers.llm import LlmUsage
from app.schemas.documents import (
    DocumentBlock,
    GenerateDocumentRequest,
    LlmDocument,
    SourceFrame,
    SourceLine,
    SourceQuote,
    SourceVideo,
)
from app.services.documents import DocumentWriter, compact_lines

RECORD_A = "01jdz0000000000000000000aa"
RECORD_B = "01jdz0000000000000000000bb"


class FakeLlm:
    def __init__(self, answer: LlmDocument) -> None:
        self.answer = answer
        self.calls: list[dict[str, Any]] = []

    def complete(self, **kwargs: Any) -> tuple[Any, LlmUsage]:
        self.calls.append(kwargs)
        return self.answer, LlmUsage(model=kwargs["model"], input_tokens=900, output_tokens=700)


def block(type_: str, **fields: Any) -> DocumentBlock:
    return DocumentBlock(
        **{
            "type": type_,
            "text": "",
            "items": [],
            "rows": [],
            "speaker": None,
            "frame_id": None,
            **fields,
        }
    )


def video(record_id: str, lines: int = 3) -> SourceVideo:
    return SourceVideo(
        record_id=record_id,
        title="Council session",
        date="2026-07-10",
        speakers=["Gov. Maria Santos"],
        summary="The council approves the budget.",
        quotes=[SourceQuote(start=12, speaker="Gov. Maria Santos", text="We approve it.")],
        frames=[SourceFrame(id=7, time_sec=5, description="The governor at the podium")],
        transcript=[
            SourceLine(start=float(i), speaker="Gov. Maria Santos", text=f"Line {i}.")
            for i in range(lines)
        ],
    )


def request(*videos: SourceVideo) -> GenerateDocumentRequest:
    return GenerateDocumentRequest(
        document_id="01jdz0000000000000000000dd",
        kind="article",
        videos=list(videos) or [video(RECORD_A)],
    )


def test_one_call_writes_the_document_from_metadata_and_transcript() -> None:
    llm = FakeLlm(
        LlmDocument(title="  Council   approves budget ", blocks=[block("paragraph", text="Lede.")])
    )

    result = DocumentWriter(Settings(llm_model="gpt-6.2-sol"), llm).write(request())

    assert len(llm.calls) == 1
    assert llm.calls[0]["reasoning_effort"] == "medium"
    brief = llm.calls[0]["messages"][0]
    assert "The council approves the budget." in brief
    assert '"We approve it."' in brief
    assert "#7 [0:05] The governor at the podium" in brief
    assert "Gov. Maria Santos: Line 0." in brief
    assert result.title == "Council approves budget"
    assert [usage.kind for usage in result.usage] == ["llm_input_tokens", "llm_output_tokens"]


def test_the_longest_transcript_is_left_out_when_over_budget() -> None:
    llm = FakeLlm(LlmDocument(title="T", blocks=[block("paragraph", text="Lede.")]))
    settings = Settings(llm_model="gpt-6.2-sol", llm_max_transcript_tokens=200)

    DocumentWriter(settings, llm).write(
        request(video(RECORD_A, lines=3), video(RECORD_B, lines=400))
    )

    first, second = llm.calls[0]["messages"][:2]
    assert "Transcript:" in first
    assert "Transcript left out" in second


def test_photos_must_be_offered_frames_used_once_and_empty_blocks_are_dropped() -> None:
    llm = FakeLlm(
        LlmDocument(
            title="T",
            blocks=[
                block("photo", text="The governor speaks.", frame_id=7),
                block("photo", text="Again.", frame_id=7),
                block("photo", text="Made up.", frame_id=99),
                block("paragraph", text="   "),
                block("bullets", items=[" ", "Budget approved "]),
                block("table", rows=[["Action", "Responsible"]]),
            ],
        )
    )

    result = DocumentWriter(Settings(llm_model="gpt-6.2-sol"), llm).write(request())

    assert [(b.type, b.frame_id) for b in result.blocks] == [("photo", 7), ("bullets", None)]
    assert result.blocks[1].items == ["Budget approved"]


def test_lines_are_grouped_by_speaker_and_time() -> None:
    lines = [
        SourceLine(start=0, speaker="A", text="Hello"),
        SourceLine(start=2, speaker="A", text="all."),
        SourceLine(start=4, speaker="B", text="Thanks."),
        SourceLine(start=70, speaker="B", text="Next item."),
    ]

    assert compact_lines(lines, block_seconds=30) == [
        "[0:00] A: Hello all.",
        "[0:04] B: Thanks.",
        "[1:10] B: Next item.",
    ]
