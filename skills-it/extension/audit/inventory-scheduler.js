import './inventory-core.js';

export const {createInventoryScheduler, observePageInventory} = globalThis[Symbol.for('rebuild-lens.inventory-core.v1')];
