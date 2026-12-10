export type Nilable<T> = T | undefined | null;

export type PartialWithRequiredFields<
  T extends object,
  K extends keyof T,
> = Partial<Omit<T, K>> & Required<Pick<T, K>>;
