type Props = {
    url: string;
    /** Describes the picture (alt text and tooltip). */
    label: string;
    onInsert: (url: string, alt: string) => void;
};

/**
 * A picture in the side panel: drag it into the document (it lands where it
 * is dropped), or click it to insert it at the cursor.
 */
export default function DraggablePicture({ url, label, onInsert }: Props) {
    return (
        <button
            type="button"
            draggable
            onDragStart={(event) => {
                const figure = document.createElement('figure');
                const image = document.createElement('img');
                figure.className = 'image';
                image.src = url;
                image.alt = label;
                figure.append(image);
                event.dataTransfer.effectAllowed = 'copy';
                event.dataTransfer.setData('text/html', figure.outerHTML);
                event.dataTransfer.setData('text/plain', '');
            }}
            onClick={() => onInsert(url, label)}
            title={`${label} · Drag into the document or click to insert`}
            className="group relative aspect-video cursor-grab overflow-hidden rounded-lg bg-pine-950 ring-1 ring-pine-950/10 transition hover:ring-2 hover:ring-pine-700 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:cursor-grabbing"
        >
            <img
                src={url}
                alt={label}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="size-full object-cover transition group-hover:scale-105"
            />
        </button>
    );
}
