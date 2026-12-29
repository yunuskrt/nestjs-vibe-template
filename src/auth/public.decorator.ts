import { Reflector } from '@nestjs/core';

export const IsPublic = Reflector.createDecorator<boolean>();

// Opens a route, or a whole controller, to callers with no user
export const Public = () => IsPublic(true);
