import { FileRepository, Plugin } from 'ckeditor5';
import type { FileLoader, UploadAdapter, UploadResponse } from 'ckeditor5';
import type { DocumentPicture } from '@/types/documents';

/**
 * Sends photos dropped or pasted into the editor to the document's upload
 * route (through the page's upload mutation), so they are stored privately
 * and shown from the document's own picture URL.
 */
export class DocumentUploadAdapter implements UploadAdapter {
    constructor(
        private loader: FileLoader,
        private send: (file: File) => Promise<DocumentPicture>,
    ) {}

    async upload(): Promise<UploadResponse> {
        const file = await this.loader.file;

        if (!file) {
            throw new Error('No file to upload.');
        }

        const picture = await this.send(file);

        return { default: picture.url };
    }

    abort(): void {
        // The request is short; a cancelled upload simply isn't inserted.
    }
}

/**
 * The editor plugin that hands every upload to DocumentUploadAdapter. A real
 * plugin class: CKEditor constructs plugins with `new`, which an arrow
 * function can't be.
 */
export function documentUploadPlugin(
    send: (file: File) => Promise<DocumentPicture>,
): typeof Plugin {
    return class DocumentUpload extends Plugin {
        static get pluginName() {
            return 'DocumentUpload' as const;
        }

        static get requires() {
            return [FileRepository] as const;
        }

        init(): void {
            this.editor.plugins.get(FileRepository).createUploadAdapter = (
                loader,
            ) => new DocumentUploadAdapter(loader, send);
        }
    };
}
