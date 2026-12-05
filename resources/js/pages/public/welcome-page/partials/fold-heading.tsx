import { cn } from '@/lib/utils';
import Reveal from './reveal';

type Props = {
    title: string;
    description: string;
    /** The part of `title` to pick out, e.g. its closing phrase. */
    emphasis?: string;
    /** How `emphasis` is marked: butter gradient text (for pine frames) by default. */
    emphasisClassName?: string;
    /** `split` puts the description on the right, level with the title. */
    layout?: 'stacked' | 'split';
    className?: string;
};

/**
 * The heading every section frame opens with: a tall condensed title and a
 * short description. Both take the frame's text colour, so the same heading
 * works on pine, butter and white frames; `emphasis` marks one phrase of the
 * title (butter on pine, a highlighter stroke on white).
 */
export default function FoldHeading({
    title,
    description,
    emphasis,
    emphasisClassName = 'text-butter-gradient',
    layout = 'stacked',
    className,
}: Props) {
    const descriptionClass =
        'leading-relaxed text-pretty text-current/75 sm:text-lg';
    const emphasisStart = emphasis ? title.indexOf(emphasis) : -1;

    return (
        <Reveal
            className={cn(
                'relative',
                layout === 'split'
                    ? 'grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-end lg:gap-20'
                    : 'max-w-2xl',
                className,
            )}
        >
            <div className="space-y-5">
                <h2 className="font-display text-5xl leading-[0.92] font-extrabold tracking-tight text-balance sm:text-6xl xl:text-7xl fold-short:text-5xl">
                    {emphasis && emphasisStart >= 0 ? (
                        <>
                            {title.slice(0, emphasisStart)}
                            <span className={emphasisClassName}>
                                {emphasis}
                            </span>
                            {title.slice(emphasisStart + emphasis.length)}
                        </>
                    ) : (
                        title
                    )}
                </h2>
                {layout === 'stacked' && (
                    <p className={descriptionClass}>{description}</p>
                )}
            </div>
            {layout === 'split' && (
                <p className={cn(descriptionClass, 'lg:pb-2')}>{description}</p>
            )}
        </Reveal>
    );
}
