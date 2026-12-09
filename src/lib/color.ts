const PALETTE = [
	'#2563eb',
	'#d97706',
	'#059669',
	'#dc2626',
	'#7c3aed',
	'#0891b2',
	'#db2777',
	'#65a30d'
];

let colorIndex = 0;

export function nextColor(): string {
	return PALETTE[colorIndex++ % PALETTE.length];
}
