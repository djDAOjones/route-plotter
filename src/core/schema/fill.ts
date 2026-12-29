// CORE-21: a saved value's absent fields, each given its declared default (the owner's card, 17 Dec 2026: "Yes, once
// Save exists (Recommended)", to "Once Save exists, later previews open older files and fill anything missing with its
// default"). The declaration's own defaults fill it (`defaultOf`, the one a new entity takes), never a second list of
// fields, so a field declared later is filled with no change here. Only a field that is not there at all is filled:
// a value that is there, however wrong, is kept as it is for the check to judge; an id or a reference, which has no
// default, is left missing for the check to refuse. Added features' settings are filled inside each id that is there;
// an absent key means nothing is added, so none is made (FEAT-08). Each own property is read by its descriptor, so no
// getter runs, and what it is given is never changed.
import { defaultOf, isList, isRecord } from './field';
import type { AddedField, Field, Fields, GroupField } from './field';

/** The data value of an own property, or nothing for a getter or an absent key. */
function dataOf(value: object, key: string): { readonly value: unknown } | null {
  const descriptor = Object.getOwnPropertyDescriptor(value, key);
  return descriptor !== undefined && 'value' in descriptor ? { value: descriptor.value } : null;
}

/**
 * A copy of `value`, a list a list, with the same prototype and own properties, made without running a getter. Each
 * property is copied open to change (a list's `length` aside), so a frozen value is filled like any other.
 */
function copyOf(value: object): object {
  const copy: object = Array.isArray(value) ? [] : {};
  const prototype: unknown = Object.getPrototypeOf(value);
  if (prototype === null || typeof prototype === 'object') Object.setPrototypeOf(copy, prototype);
  const descriptors: PropertyDescriptorMap = Object.getOwnPropertyDescriptors(value);
  for (const [key, descriptor] of Object.entries(descriptors)) {
    if (Array.isArray(value) && key === 'length') continue;
    descriptor.configurable = true;
    if ('value' in descriptor) descriptor.writable = true;
  }
  return Object.defineProperties(copy, descriptors);
}

function put(target: object, key: string, value: unknown): void {
  Object.defineProperty(target, key, { value, writable: true, enumerable: true, configurable: true });
}

/** Each declared feature that is there, its settings filled; one not declared is kept for the check to refuse. */
function fillAdded(field: AddedField, value: unknown): unknown {
  if (!isRecord(value)) return value;
  const copy = copyOf(value);
  for (const [id, declared] of Object.entries(field.of)) {
    const read = dataOf(value, id);
    if (read !== null) put(copy, id, fillFields(declared.of, read.value));
  }
  return copy;
}

function fillField(field: Field, value: unknown): unknown {
  if (field.kind === 'group') return fillFields(field.of, value);
  if (field.kind === 'added') return fillAdded(field, value);
  if (field.kind === 'optional') return value === null ? null : fillField(field.of, value);
  // A list longer than its declaration allows is left as it is, for the check to refuse by its count, before any of its
  // items is filled (Codex round 1: 1,000 empty routes grew from 3,012 to 698,246 bytes before the 32-route refusal).
  if (field.kind !== 'list' || !isList(value) || value.length > field.max) return value;
  const copy = copyOf(value);
  for (let i = 0; i < value.length; i += 1) {
    const read = dataOf(value, String(i));
    if (read !== null) put(copy, String(i), fillFields(field.of, read.value));
  }
  return copy;
}

function fillFields(fields: Fields, value: unknown): unknown {
  if (!isRecord(value)) return value;
  const copy = copyOf(value);
  for (const [name, field] of Object.entries(fields)) {
    if (Object.hasOwn(value, name)) {
      const read = dataOf(value, name);
      if (read !== null) put(copy, name, fillField(field, read.value));
    } else if (field.kind !== 'id' && field.kind !== 'reference' && field.kind !== 'added') {
      put(copy, name, defaultOf(field));
    }
  }
  return copy;
}

/**
 * `value` with every field its declaration holds and it lacks given its default, at every depth: in each group, and
 * in each item of each list. Anything that is not plain data is given back as it is, for the check to refuse.
 */
export function filled(declared: GroupField, value: unknown): unknown {
  return fillFields(declared.of, value);
}
