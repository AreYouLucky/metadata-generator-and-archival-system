import {
    Collection,
    Plugin,
    UIModel,
    addListToDropdown,
    createDropdown,
} from 'ckeditor5';
import type { ListDropdownItemDefinition } from 'ckeditor5';
import type { RewriteChoice } from '@/types/documents';

export const REWRITE_CHOICES: RewriteChoice[] = [
    { action: 'improve', tone: null, label: 'Improve writing' },
    { action: 'rewrite', tone: null, label: 'Rewrite' },
    { action: 'shorten', tone: null, label: 'Make shorter' },
    { action: 'tone', tone: 'formal', label: 'Tone: formal' },
    { action: 'tone', tone: 'neutral', label: 'Tone: neutral (news)' },
    { action: 'tone', tone: 'friendly', label: 'Tone: friendly' },
    { action: 'tone', tone: 'persuasive', label: 'Tone: persuasive' },
];

/** Where the tone choices start, for the separator above them. */
const FIRST_TONE = REWRITE_CHOICES.findIndex(
    (choice) => choice.action === 'tone',
);

/**
 * Adds "AI" to the editor: a menu (in the toolbar and in the bubble that
 * appears over highlighted text) to improve, rewrite, shorten or change the
 * tone of the selection. The page does the work; this only reports the
 * choice. A plugin class, since CKEditor constructs plugins with `new`.
 */
export function aiAssistPlugin(
    onChoose: (choice: RewriteChoice) => void,
): typeof Plugin {
    return class AiAssist extends Plugin {
        static get pluginName() {
            return 'AiAssist' as const;
        }

        init(): void {
            this.editor.ui.componentFactory.add('aiAssist', (locale) => {
                const dropdown = createDropdown(locale);
                const items = new Collection<ListDropdownItemDefinition>();

                dropdown.buttonView.set({
                    label: '✦ AI',
                    withText: true,
                    tooltip:
                        'Improve, rewrite, shorten or change the tone of the highlighted text',
                });

                REWRITE_CHOICES.forEach((choice, index) => {
                    if (index === FIRST_TONE) {
                        items.add({ type: 'separator' });
                    }

                    items.add({
                        type: 'button',
                        model: new UIModel({
                            label: choice.label,
                            withText: true,
                            choiceIndex: index,
                        }),
                    });
                });

                addListToDropdown(dropdown, items);
                dropdown.on('execute', (event) => {
                    const { choiceIndex } = event.source as unknown as {
                        choiceIndex: number;
                    };
                    onChoose(REWRITE_CHOICES[choiceIndex]);
                });

                return dropdown;
            });
        }
    };
}
