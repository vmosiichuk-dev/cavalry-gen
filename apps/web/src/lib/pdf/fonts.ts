/**
 * pdfmake font loader for Cyrillic support.
 *
 * NotoSans-Regular.ttf and NotoSans-Bold.ttf are served from /static/fonts/
 * and fetched at runtime when a PDF is generated.
 */

function arrayBufferToBase64(buffer: ArrayBuffer): string {
	let binary = '';
	const bytes = new Uint8Array(buffer);
	const len = bytes.byteLength;
	for (let i = 0; i < len; i++) {
		binary += String.fromCharCode(bytes[i]);
	}
	return btoa(binary);
}

export async function loadPdfFonts(pdfMake: Record<string, unknown>): Promise<void> {
	const [regular, bold] = await Promise.all([
		fetch('/fonts/NotoSans-Regular.ttf').then((r) => r.arrayBuffer()),
		fetch('/fonts/NotoSans-Bold.ttf').then((r) => r.arrayBuffer()),
	]);

	const vfs = {
		'NotoSans-Regular.ttf': arrayBufferToBase64(regular),
		'NotoSans-Bold.ttf': arrayBufferToBase64(bold),
	};

	// pdfmake stores VFS internally via addVirtualFileSystem;
	// setting .vfs on the exported object does not register files.
	const addVfs = pdfMake.addVirtualFileSystem as (vfs: Record<string, string>) => void;
	if (typeof addVfs === 'function') {
		addVfs(vfs);
	} else {
		// Fallback for older builds: assign to .vfs and hope the proxy works
		pdfMake.vfs = vfs;
	}

	pdfMake.fonts = {
		NotoSans: {
			normal: 'NotoSans-Regular.ttf',
			bold: 'NotoSans-Bold.ttf',
		},
	};
}

export const fontDescriptors = {
	NotoSans: {
		normal: 'NotoSans-Regular.ttf',
		bold: 'NotoSans-Bold.ttf',
	},
};
