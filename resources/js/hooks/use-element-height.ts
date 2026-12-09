import { useEffect, useRef, useState } from 'react';

/**
 * The element's current height in pixels, kept up to date as its content
 * grows or shrinks, so a wrapper can animate to it (height: auto can't be
 * transitioned).
 */
export function useElementHeight<T extends HTMLElement>() {
    const ref = useRef<T>(null);
    const [height, setHeight] = useState(0);

    useEffect(() => {
        const element = ref.current;

        if (!element) {
            return;
        }

        if (typeof ResizeObserver === 'undefined') {
            setHeight(element.offsetHeight);

            return;
        }

        const observer = new ResizeObserver(([entry]) => {
            setHeight(
                entry.borderBoxSize?.[0]?.blockSize ??
                    element.getBoundingClientRect().height,
            );
        });

        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    return { ref, height };
}
