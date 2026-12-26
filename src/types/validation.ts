import type { Gadget } from './gadget.js';

export interface ValidationContext {
  items: readonly Gadget[];
  currentId: string | null;
  today: string;
  image: string;
  currentImage: string | null;
}

export type Validator = (value: string, context: ValidationContext) => string;

export type RuleMap = ReadonlyMap<string, readonly Validator[]>;

export type DependentMap = ReadonlyMap<string, readonly string[]>;
