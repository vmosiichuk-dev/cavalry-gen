// TODO: Implement reactive Spectre build state store.
//
// Key: 'cavalry-gen:spectre-build'
//
// Shape: SpectreBuild from @cavalry-gen/shared-types
//
// Responsibilities:
// - Runes for every build field
// - Methods for each roll type (rollCharacteristic, rollCulture, etc.)
// - $effect to sync to URL (urlState.ts)
// - $effect to sync to localStorage (LocalStorage<T>)
// - Load from URL on mount
//
// See docs/01-TECHNICAL-DESIGN.md §6.2, §6.3, §6.4
