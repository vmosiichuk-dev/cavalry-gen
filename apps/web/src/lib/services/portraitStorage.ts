/**
 * Portrait storage abstraction.
 *
 * In the POC, custom portraits are kept as base64 data URLs inside the build
 * state and persisted to localStorage. When the app moves to Convex (MVP), this
 * module should be implemented to:
 *
 * 1. Upload a data URL to Convex File Storage on character save.
 * 2. Return the public URL and Convex storage ID.
 * 3. Delete the old storage file when a saved custom portrait is replaced by
 *    another custom portrait.
 *
 * Deletion is intentionally skipped when the user clears the custom portrait or
 * switches to a built-in one — the file remains in Convex storage until the
 * character is saved with a different custom image.
 */

export type PortraitUploadResult = {
	url: string;
	storageId: string;
};

/**
 * Uploads a portrait data URL to the backend storage.
 *
 * TODO (MVP / Convex): Replace with a Convex mutation that calls
 * `ctx.storage.generateUploadUrl()`, POSTs the file, and returns the
 * resulting public URL and storage ID.
 */
export async function uploadPortrait(_dataUrl: string): Promise<PortraitUploadResult> {
	throw new Error('uploadPortrait is not implemented in the POC');
}

/**
 * Deletes a previously uploaded portrait from backend storage.
 *
 * TODO (MVP / Convex): Replace with a Convex mutation that calls
 * `ctx.storage.delete(storageId)`.
 */
export async function deletePortrait(_storageId: string): Promise<void> {
	// Intentionally a no-op in the POC.
}

/**
 * Prepares a build for persistence.
 *
 * In the POC this returns the build unchanged. With Convex, this should:
 * - Upload `build.customPortrait` if it is a data URL.
 * - Replace it with the public URL and store the storage ID.
 * - Delete the previous storage ID if the custom portrait was replaced.
 */
export async function prepareBuildForSave(
	build: import('@cavalry-gen/shared-types').SpectreBuild,
	_previousBuild?: import('@cavalry-gen/shared-types').SpectreBuild
): Promise<import('@cavalry-gen/shared-types').SpectreBuild> {
	return build;
}
