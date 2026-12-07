import {isCaptureRef} from './comparison-record.js';

const UUID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const GROUP_FIELDS = ['label', 'notes', 'variants'];
const VARIANT_FIELDS = ['id', 'label', 'stateLabel', 'preparationNotes', 'required', 'reference'];

export const isGroupId = value => typeof value === 'string' && UUID.test(value);
const positiveInteger = value => Number.isSafeInteger(value) && value > 0;
export const isGroupRevision = positiveInteger;

function exact(value, keys) {
  return value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
}

function invalid(message = 'Dữ liệu bộ tham chiếu không hợp lệ.') {
  throw new Error(message);
}

function trimmed(value, max, min = 0) {
  if (typeof value !== 'string') invalid();
  const result = value.trim();
  if (result.length < min || result.length > max) invalid(`Ô nhập cần từ ${min} đến ${max} ký tự.`);
  return result;
}

function requireVariants(variants) {
  if (!Array.isArray(variants) || variants.length < 1 || variants.length > 30)
    invalid('Bộ tham chiếu cần từ 1 đến 30 mục đã gắn ảnh nguồn.');
}

function normalizeVariant(variant) {
  if ((variant.id !== null && !isGroupId(variant.id)) || typeof variant.required !== 'boolean' ||
      !isCaptureRef(variant.reference)) invalid();
  return {
    id: variant.id, label: trimmed(variant.label, 120, 1), stateLabel: trimmed(variant.stateLabel, 80, 1),
    preparationNotes: trimmed(variant.preparationNotes, 4000), required: variant.required,
    reference: variant.reference
  };
}

export function normalizeGroupDraft(input) {
  if (!exact(input, GROUP_FIELDS)) invalid();
  requireVariants(input.variants);
  return {
    label: trimmed(input.label, 120, 1), notes: trimmed(input.notes, 4000),
    variants: input.variants.map(variant => {
      if (!exact(variant, VARIANT_FIELDS)) invalid();
      return normalizeVariant(variant);
    })
  };
}

export function groupReferences(record) {
  if (!exact(record, ['schemaVersion', 'id', 'revision', 'createdAt', ...GROUP_FIELDS]) ||
      record.schemaVersion !== 1 || !isGroupId(record.id) || !isGroupRevision(record.revision) ||
      typeof record.createdAt !== 'string' || !Number.isFinite(Date.parse(record.createdAt)) ||
      new Date(record.createdAt).toISOString() !== record.createdAt ||
      trimmed(record.label, 120, 1) !== record.label || trimmed(record.notes, 4000) !== record.notes) invalid();
  requireVariants(record.variants);
  const ids = new Set();
  const slots = new Set();
  return record.variants.map(variant => {
    if (!exact(variant, [...VARIANT_FIELDS, 'viewport']) || !isGroupId(variant.id) || ids.has(variant.id) ||
        !exact(variant.viewport, ['width', 'height']) || !positiveInteger(variant.viewport.width) ||
        !positiveInteger(variant.viewport.height)) invalid();
    const clean = normalizeVariant(variant);
    if (clean.label !== variant.label || clean.stateLabel !== variant.stateLabel ||
        clean.preparationNotes !== variant.preparationNotes) invalid();
    const slot = JSON.stringify([variant.viewport.width, variant.viewport.height, variant.stateLabel]);
    if (slots.has(slot)) invalid('Bộ tham chiếu có hai mục cùng kích thước và trạng thái.');
    ids.add(variant.id);
    slots.add(slot);
    return clean.reference;
  });
}

export function groupComparisonVariant(group, {groupId, groupRevision, variantId, reference}) {
  if (!group || group.id !== groupId || group.revision !== groupRevision)
    invalid('Không tìm thấy phiên bản bộ tham chiếu của cặp ảnh.');
  groupReferences(group);
  const variant = group.variants.find(item => item.id === variantId);
  if (!variant || variant.reference.captureId !== reference.captureId ||
      variant.reference.contentHash !== reference.contentHash)
    invalid('Ảnh gốc không khớp mục trong phiên bản bộ tham chiếu.');
  return variant;
}
