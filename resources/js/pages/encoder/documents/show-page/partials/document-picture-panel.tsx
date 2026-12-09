import { ImagePlus } from 'lucide-react';
import { useRef } from 'react';
import { Spinner } from '@/components/ui/spinner';
import { formatTimestamp } from '@/lib/utilities';
import type { DocumentPicture, DocumentSource } from '@/types/documents';
import DraggablePicture from './draggable-picture';

type Props = {
    sources: DocumentSource[];
    uploads: DocumentPicture[];
    isUploading: boolean;
    onUpload: (files: File[]) => void;
    onInsert: (url: string, alt: string) => void;
};

/**
 * Pictures for the document, beside the editor: the key frames of each
 * video it was written from, and photos uploaded from the computer. Each
 * can be dragged into the text or clicked to insert at the cursor.
 */
export default function DocumentPicturePanel({
    sources,
    uploads,
    isUploading,
    onUpload,
    onInsert,
}: Props) {
    const input = useRef<HTMLInputElement>(null);

    return (
        <aside
            aria-label="Pictures"
            className="theme-butter grid content-start gap-6 rounded-2xl border border-pine-950/10 bg-white p-5 text-pine-950 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)] xl:sticky xl:top-6 xl:max-h-[calc(100svh-3rem)] xl:overflow-y-auto"
        >
            <header className="grid gap-1">
                <h2 className="font-display text-2xl leading-none font-extrabold uppercase">
                    Pictures
                </h2>
                <p className="text-sm text-pine-700">
                    Drag a picture into the text, or click it to insert it at
                    the cursor. Then drag it to move it, or use its toolbar to
                    resize it and add a caption.
                </p>
            </header>

            <section className="grid gap-3">
                <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold">Your photos</h3>
                    <button
                        type="button"
                        onClick={() => input.current?.click()}
                        disabled={isUploading}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-pine-950/20 px-3 text-xs font-semibold text-pine-900 transition hover:border-pine-900 hover:bg-pine-900 hover:text-white disabled:opacity-50"
                    >
                        {isUploading ? (
                            <Spinner className="size-3.5" />
                        ) : (
                            <ImagePlus className="size-3.5" aria-hidden />
                        )}
                        Upload
                    </button>
                    <input
                        ref={input}
                        type="file"
                        accept="image/jpeg,image/png"
                        multiple
                        hidden
                        onChange={(event) => {
                            onUpload(Array.from(event.target.files ?? []));
                            event.target.value = '';
                        }}
                    />
                </div>
                {uploads.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-pine-950/15 p-4 text-center text-xs text-pine-600">
                        JPEG or PNG, up to 10 MB. You can also drop photos
                        straight into the text.
                    </p>
                ) : (
                    <div className="grid grid-cols-2 gap-2">
                        {uploads.map((picture) => (
                            <DraggablePicture
                                key={picture.id}
                                url={picture.url}
                                label="Uploaded photo"
                                onInsert={onInsert}
                            />
                        ))}
                    </div>
                )}
            </section>

            {sources.map((source) => (
                <section key={source.id} className="grid gap-3">
                    <h3
                        className="truncate text-sm font-semibold"
                        title={source.title}
                    >
                        {source.title}
                    </h3>
                    {source.frames.length === 0 ? (
                        <p className="text-xs text-pine-600">
                            No key frames: this video had no visual analysis.
                        </p>
                    ) : (
                        <div className="grid grid-cols-2 gap-2">
                            {source.frames.map((frame) => (
                                <DraggablePicture
                                    key={frame.id}
                                    url={frame.url}
                                    label={
                                        frame.description ??
                                        `Frame at ${formatTimestamp(frame.time_sec)}`
                                    }
                                    onInsert={onInsert}
                                />
                            ))}
                        </div>
                    )}
                </section>
            ))}
        </aside>
    );
}
