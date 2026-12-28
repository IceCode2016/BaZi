import type { TFunction } from 'i18next';
import { ApiError } from './api';

/** A message for the person, in their language. */
export const errorText = (t: TFunction, e: unknown): string => t(`error.${e instanceof ApiError ? e.code : 'server'}`);
