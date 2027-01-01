import { Injectable } from '@nestjs/common';

import { JwtGuard } from './jwt.guard';

@Injectable()
export class AuthGuard extends JwtGuard {}