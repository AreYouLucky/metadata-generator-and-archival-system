"""Write an article or minutes from videos the archive has already processed.

Token budget: the brief is built from what Laravel already stored for each video (summary,
chapters, quotes, keywords, subjects, speakers, analysed frames) plus its transcript. When
all of it is over LLM_MAX_TRANSCRIPT_TOKENS, the longest transcripts are left out first and
those videos are written from their metadata alone; there is no extra condense call. One
structured call with the main model writes the document.
"""

from app.config import Settings, get_settings
from app.providers.llm import LlmProvider, get_llm_provider
from app.schemas.documents import (
    DocumentBlock,
    GenerateDocumentRequest,
    GenerateDocumentResult,
    LlmDocument,
    SourceLine,
    SourceVideo,
)
from app.services.metadata import estimate_tokens, format_time, render, truncate, usage_records

TITLE_MAX = 250
FRAMES_PER_VIDEO = 30


def compact_lines(lines: list[SourceLine], block_seconds: float) -> list[str]:
    """Blocks of about `block_seconds`, each "[m:ss] Speaker: text". A new block also starts
    when the speaker changes, so minutes can say who said what."""
    blocks: list[str] = []
    current: list[str] = []
    block_start: float | None = None
    block_speaker: str | None = None

    for line in lines:
        text = " ".join(line.text.split())
        if not text:
            continue
        speaker = (line.speaker or "").strip() or None
        starts_new = block_start is None or (
            speaker != block_speaker or line.start - block_start >= block_seconds
        )
        if starts_new:
            if current and block_start is not None:
                blocks.append(_block(block_start, block_speaker, current))
            current, block_start, block_speaker = [], line.start, speaker
        current.append(text)

    if current and block_start is not None:
        blocks.append(_block(block_start, block_speaker, current))
    return blocks


def _block(start: float, speaker: str | None, texts: list[str]) -> str:
    who = f"{speaker}: " if speaker else ""
    return f"[{format_time(start)}] {who}{' '.join(texts)}"


def pick_frames(video: SourceVideo, limit: int = FRAMES_PER_VIDEO) -> list[str]:
    """Up to `limit` described frames, spread over the whole video, as "#id [m:ss] text"."""
    frames = sorted(video.frames, key=lambda frame: frame.time_sec)
    if len(frames) > limit:
        step = len(frames) / limit
        frames = [frames[int(index * step)] for index in range(limit)]
    return [
        f"#{frame.id} [{format_time(frame.time_sec)}] {' '.join(frame.description.split())[:300]}"
        for frame in frames
    ]


class DocumentWriter:
    def __init__(self, settings: Settings | None = None, llm: LlmProvider | None = None) -> None:
        self.settings = settings or get_settings()
        self.llm = llm or get_llm_provider(self.settings)

    def write(self, request: GenerateDocumentRequest) -> GenerateDocumentResult:
        model = self.settings.llm_model
        transcripts = self._transcripts_within_budget(request.videos)
        briefs = [
            render(
                "document_video.j2",
                number=index,
                total=len(request.videos),
                video=video,
                chapters=[f"[{format_time(c.start)}] {c.title}" for c in video.chapters],
                quotes=[
                    f'[{format_time(q.start)}] {q.speaker + ": " if q.speaker else ""}"{q.text}"'
                    for q in video.quotes
                ],
                frames=pick_frames(video),
                transcript=transcripts[index - 1],
            )
            for index, video in enumerate(request.videos, start=1)
        ]

        answer, usage = self.llm.complete(
            model=model,
            instructions=render("document_system.j2", kind=request.kind),
            messages=[
                *briefs,
                render(
                    "document_request.j2",
                    kind=request.kind,
                    project=request.project,
                    video_count=len(request.videos),
                    instructions=(request.instructions or "").strip() or None,
                ),
            ],
            schema=LlmDocument,
            reasoning_effort=self.settings.llm_document_reasoning_effort,
            max_output_tokens=self.settings.llm_document_max_output_tokens,
        )

        frame_ids = {frame.id for video in request.videos for frame in video.frames}
        return GenerateDocumentResult(
            model=model,
            title=truncate(" ".join(answer.title.split()), TITLE_MAX) or "Untitled",
            blocks=clean_blocks(answer.blocks, frame_ids),
            usage=usage_records([usage]),
        )

    def _transcripts_within_budget(self, videos: list[SourceVideo]) -> list[list[str] | None]:
        """Each video's transcript blocks, or None where it had to be left out (the longest
        go first) to keep the whole brief under the transcript budget."""
        blocks = [
            compact_lines(video.transcript, self.settings.llm_block_seconds) for video in videos
        ]
        sizes = [estimate_tokens("\n".join(video_blocks)) for video_blocks in blocks]
        kept: list[list[str] | None] = [video_blocks or None for video_blocks in blocks]

        total = sum(sizes)
        for index in sorted(range(len(videos)), key=lambda i: sizes[i], reverse=True):
            if total <= self.settings.llm_max_transcript_tokens:
                break
            kept[index] = None
            total -= sizes[index]
        return kept


def clean_blocks(blocks: list[DocumentBlock], frame_ids: set[int]) -> list[DocumentBlock]:
    """Drop empty blocks and photos of frames that weren't offered (or used twice)."""
    cleaned: list[DocumentBlock] = []
    used_frames: set[int] = set()

    for block in blocks:
        text = block.text.strip()
        items = [item.strip() for item in block.items if item.strip()]
        rows = [[cell.strip() for cell in row] for row in block.rows if any(c.strip() for c in row)]

        if block.type == "photo":
            if (
                block.frame_id is None
                or block.frame_id not in frame_ids
                or block.frame_id in used_frames
            ):
                continue
            used_frames.add(block.frame_id)
        elif block.type in ("bullets", "numbered"):
            if not items:
                continue
        elif block.type == "table":
            if len(rows) < 2:
                continue
        elif not text:
            continue

        cleaned.append(
            block.model_copy(
                update={
                    "text": text,
                    "items": items,
                    "rows": rows,
                    "speaker": (block.speaker or "").strip() or None,
                    "frame_id": block.frame_id if block.type == "photo" else None,
                }
            )
        )
    return cleaned
