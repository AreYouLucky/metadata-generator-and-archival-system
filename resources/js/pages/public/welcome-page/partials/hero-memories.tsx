import { Cake, GraduationCap, Landmark } from 'lucide-react';

const MEMORIES = [
    {
        icon: Cake,
        caption: 'Lola’s 80th',
        tile: 'bg-butter-200 text-pine-900',
        position: '-left-20 -top-4 w-24 -rotate-[9deg]',
        delay: '0s',
    },
    {
        icon: GraduationCap,
        caption: 'Class of ’26',
        tile: 'bg-pine-200 text-pine-900',
        position: '-left-18 top-[44%] w-22 rotate-[6deg]',
        delay: '-2s',
    },
    {
        icon: Landmark,
        caption: 'Town hall',
        tile: 'bg-butter-300 text-pine-950',
        position: '-right-22 -top-12 w-22 rotate-[8deg]',
        delay: '-1s',
    },
];

/**
 * Instant-photo prints fanned out behind the hero player, like memories
 * pulled from the archive. Decorative; large screens only.
 */
export default function HeroMemories() {
    return (
        <div aria-hidden className="pointer-events-none hidden lg:block">
            {MEMORIES.map((memory) => (
                <div
                    key={memory.caption}
                    className={`absolute ${memory.position}`}
                >
                    <div
                        className="animate-float rounded-md bg-white p-1.5 pb-0 shadow-lg shadow-black/30"
                        style={{ animationDelay: memory.delay }}
                    >
                        <div
                            className={`flex aspect-square items-center justify-center rounded-sm ${memory.tile}`}
                        >
                            <memory.icon className="size-1/3" />
                        </div>
                        <p className="truncate px-0.5 py-1 text-center font-display text-[11px] font-bold text-pine-800">
                            {memory.caption}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}
