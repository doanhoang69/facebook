import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { BlockService } from './block.service';
import { getTargetUserIdFromParams } from 'src/shared/utils/getTargetUserId.util';

@Injectable()
export class BlockGuard implements CanActivate {
  constructor(private readonly blockService: BlockService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const currentUserId = request.user?.sub;

    if (!currentUserId) {
      throw new ForbiddenException('User not authenticated');
    }

    const targetUserId = getTargetUserIdFromParams(request.params);

    if (!targetUserId) {
      return true;
    }

    const isBlocked = await this.blockService.isBlockedBetweenUsers(
      currentUserId,
      targetUserId,
    );

    if (isBlocked) {
      throw new ForbiddenException(
        'Action forbidden. One of the users has blocked the other.',
      );
    }

    return true;
  }
}
