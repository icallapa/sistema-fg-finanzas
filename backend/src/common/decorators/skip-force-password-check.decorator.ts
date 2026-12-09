import { SetMetadata } from '@nestjs/common';

export const SKIP_FORCE_PASSWORD_CHECK_KEY = 'skipForcePasswordCheck';
export const SkipForcePasswordCheck = () =>
  SetMetadata(SKIP_FORCE_PASSWORD_CHECK_KEY, true);
