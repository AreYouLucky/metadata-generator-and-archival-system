import {
    MessageCircleQuestion,
    Scissors,
    Webhook,
    Youtube,
} from 'lucide-react';
import ChatPreview from './chat-preview';
import FoldHeading from './fold-heading';
import Reveal from './reveal';
import WelcomeFold from './welcome-fold';

const FEATURES = [
    {
        icon: MessageCircleQuestion,
        title: 'Ask me',
        text: 'Answers come only from the record’s own transcript, frames and metadata, with timestamps you can click.',
    },
    {
        icon: Scissors,
        title: 'Clips',
        text: 'Cut the best part straight from the master. No re-uploading, no editing software.',
    },
    {
        icon: Youtube,
        title: 'YouTube publishing',
        text: 'Connect a channel once, then publish approved videos with their title, description and tags.',
    },
    {
        icon: Webhook,
        title: 'Public API and exports',
        text: 'Token-secured API, signed webhooks, and exports to JSON, SRT, VTT, CSV and more.',
    },
];

/**
 * Chat with the archive, clips and the ways a record leaves the archive, on
 * a pale butter frame with the pine chat window beside it.
 */
export default function WelcomeAskShare() {
    return (
        <WelcomeFold
            id="ask-and-share"
            className="bg-butter-100 bg-linear-to-b from-butter-50 to-butter-100 text-pine-950"
        >
            <div className="relative grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-20 xl:gap-28">
                <div>
                    <FoldHeading
                        title="Ask a question. Jump straight to the moment."
                        description="The archive answers in plain words and points to the exact second it heard it. Then turn that moment into a clip and share it wherever it belongs."
                    />

                    <ul className="mt-10 grid grid-cols-1 gap-x-10 gap-y-8 sm:mt-14 sm:grid-cols-2 fold-short:mt-6 fold-short:gap-y-4">
                        {FEATURES.map((feature, index) => (
                            <li key={feature.title}>
                                <Reveal
                                    delay={index * 100}
                                    className="flex gap-4"
                                >
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-pine-900 text-butter-200">
                                        <feature.icon className="size-5" />
                                    </span>
                                    <div>
                                        <h3 className="font-display text-2xl leading-none font-extrabold uppercase">
                                            {feature.title}
                                        </h3>
                                        <p className="mt-1.5 text-sm text-pine-800/80">
                                            {feature.text}
                                        </p>
                                    </div>
                                </Reveal>
                            </li>
                        ))}
                    </ul>
                </div>

                <Reveal delay={150}>
                    <ChatPreview />
                </Reveal>
            </div>
        </WelcomeFold>
    );
}
