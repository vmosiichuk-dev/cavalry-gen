export const ARMOR_FEATURES = {
	Компактний: 'Поміщається в Утробу.',
	Парируючий: 'Ігнорує одне влучання.',
	Герметичний: 'Ізолює від зовнішнього середовища.',
	Укріплений: 'Надає додатковий 1 пункт Броні.',
	Стрибковий: 'Дозволяє стрибати на відстань до 25 м.',
	Павучий: 'Павучі лапи дозволяють пересуватися стінами.',
	Нульграв: 'Дозволяє маневрувати у нульовій гравітації.',
	Антиграв: 'Дозволяє вільно левітувати над поверхнею.',
} as const;

export const WEAPON_FEATURES = {
	Легке: 'Потребує однієї кінцівки.\nДозволяє стріляти на дистанції Контакт.',
	Основне: 'Потребує двох кінцівок.',
	Важке: 'Потребує двох кінцівок.',
	Бронебійне: 'Ігнорує 50% кидка Броні.',
	Теплове: 'Ціль отримує 1 мітку Тепла.',
	Розумне: 'Оминає перешкоди й укриття.',
	Кластерне: 'Додає ще один кидок шкоди, якщо випало максимальне значення.',
	Далекобійне: 'Атакує захоплені цілі за межами дальньої дистанції.',
	Неорганічне: 'Шкода ×2 по неорганічним цілям.',
	Площовий: 'Вражає усі цілі в зоні попадання.',
} as const;

export const MAIN_EQUIPMENT_TYPES = {
	ARMOR: 'armor',
	WEAPONS: 'weapons',
	GEAR: 'gear',
} as const;

export const EQUIPMENT_TYPES = {
	BASELINE: 'baseline',
	...MAIN_EQUIPMENT_TYPES,
} as const;

export type MainEquipmentType = (typeof MAIN_EQUIPMENT_TYPES)[keyof typeof MAIN_EQUIPMENT_TYPES];
export type EquipmentType = (typeof EQUIPMENT_TYPES)[keyof typeof EQUIPMENT_TYPES];

export const EQUIPMENT_LABELS: Record<EquipmentType, string> = {
	baseline: 'Базове',
	armor: 'Обладунок',
	weapons: 'Зброя',
	gear: 'Спорядження',
};
