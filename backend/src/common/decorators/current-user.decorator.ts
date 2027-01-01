import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

import type { AuthUser } from '../interfaces/auth-user.interface';

type RequestWithUser = {
  user?: AuthUser;
};

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => {
    const request = context
      .switchToHttp()
      .getRequest<RequestWithUser>();

    if (!request.user) {
      throw new UnauthorizedException(
        'User not authenticated',
      );
    }

    return request.user;
  },
);

export const OptionalCurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => {
    const request = context
      .switchToHttp()
      .getRequest<RequestWithUser>();

    return request.user ?? null;
  },
);