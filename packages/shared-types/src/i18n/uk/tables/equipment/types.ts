import type { ARMOR_FEATURES, EquipmentType, WEAPON_FEATURES } from './constants';

export type { EquipmentType };

export type ArmorFeature = keyof typeof ARMOR_FEATURES;
export type WeaponFeature = keyof typeof WEAPON_FEATURES;

export type EquipmentSpec = {
	label: string;
	value: string | number;
};

export type BaselineEntry = {
	name: string;
	slots: number;
	description?: string;
};

export type EquipmentEntry = BaselineEntry & {
	value: number;
	specs?: EquipmentSpec[];
};

export type WeaponEntry = EquipmentEntry & {
	features: WeaponFeature[];
};

export type ArmorEntry = EquipmentEntry & {
	features?: ArmorFeature[];
};

export type TableEntry = BaselineEntry | EquipmentEntry | ArmorEntry | WeaponEntry;
