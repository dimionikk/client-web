export const DEVICE_TYPES = ['phone', 'laptop', 'headphones', 'tablet'] as const;

export type DeviceType = (typeof DEVICE_TYPES)[number];

export interface Variant {
  name: string;
  keySpec: string;
  price: number;
}

export interface Gadget {
  readonly id: string;
  title: string;
  model: string;
  category: DeviceType;
  price: number;
  releaseYear: number;
  addedAt: string;
  image: string | null;
  imageAlt: string | null;
  specs: string;
  description: string | null;
  manufacturerUrl: string | null;
  inStock: boolean;
  variants: readonly Variant[];
}

export type NewGadget = Omit<Gadget, 'id'>;

export type GadgetSuggestion = Pick<Gadget, 'id' | 'title' | 'price'>;
