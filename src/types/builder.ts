export const BUILDER_MODES = ['select', 'add-atom', 'bond'] as const

export type BuilderMode = (typeof BUILDER_MODES)[number]

export const EDITABLE_BOND_ORDERS = ['single', 'double', 'triple'] as const

export type EditableBondOrder = (typeof EDITABLE_BOND_ORDERS)[number]
