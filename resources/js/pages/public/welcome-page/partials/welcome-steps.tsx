import { BadgeCheck, CloudUpload, Globe, ScanEye } from 'lucide-react';
import FoldHeading from './fold-heading';
import Reveal from './reveal';
import WelcomeFold from './welcome-fold';

const STEPS = [
    {
        icon: CloudUpload,
        title: 'Upload',
        text: 'Drag and drop, paste a link or send a whole batch. Every master is checksummed the moment it arrives.',
    },
    {
        icon: ScanEye,
        title: 'Understand',
        text: 'Speech becomes a timestamped transcript with speakers labelled, while shots, key frames, on-screen text and objects are read automatically.',
    },
    {
        icon: BadgeCheck,
        title: 'Review',
        text: 'Encoders polish the drafts. An admin checks rights and classification, then approves the record or sends it back with notes.',
    },
    {
        icon: Globe,
        title: 'Share',
        text: 'Approved records go live in the catalogue, ready to publish to YouTube or deliver through the public API.',
    },
];

/**
 * The four steps every recording goes through, on a butter frame: huge
 * solid pine step numbers along a pine rule.
 */
export default function WelcomeSteps() {
    return (
        <WelcomeFold
            id="how-it-works"
            className="bg-butter-200 bg-linear-to-br from-butter-50 via-butter-100 to-butter-200 text-pine-950"
        >
            <FoldHeading
                title="Upload once. We take it from there."
                description="The software does the heavy lifting: checksums, transcripts, scene detection and first drafts. People make the final call on every record."
                layout="split"
            />

            <ol className="relative -mx-6 mt-12 flex snap-x snap-mandatory scroll-px-6 [scrollbar-width:none] gap-8 overflow-x-auto overflow-y-hidden px-6 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-10 sm:gap-y-14 sm:overflow-visible sm:px-0 sm:pb-0 lg:mt-20 lg:grid-cols-4 fold-short:mt-12 [&::-webkit-scrollbar]:hidden">
                {STEPS.map((step, index) => (
                    <li
                        key={step.title}
                        className="w-[78%] max-w-xs shrink-0 snap-start sm:w-auto sm:max-w-none"
                    >
                        <Reveal delay={index * 120} className="h-full">
                            <div className="border-t-[3px] border-pine-950 pt-4">
                                <div className="flex items-end justify-between gap-3">
                                    <span
                                        aria-hidden
                                        className="font-display text-[7rem] leading-[0.75] font-black text-pine-800 fold-short:text-[5.5rem]"
                                    >
                                        {index + 1}
                                    </span>
                                    <span className="flex size-11 items-center justify-center rounded-full bg-pine-900 text-butter-200">
                                        <step.icon className="size-5" />
                                    </span>
                                </div>
                                <h3 className="mt-5 font-display text-3xl leading-none font-extrabold uppercase">
                                    <span className="sr-only">
                                        Step {index + 1}:{' '}
                                    </span>
                                    {step.title}
                                </h3>
                                <p className="mt-3 text-sm leading-relaxed text-pine-900/80">
                                    {step.text}
                                </p>
                            </div>
                        </Reveal>
                    </li>
                ))}
            </ol>
        </WelcomeFold>
    );
}
