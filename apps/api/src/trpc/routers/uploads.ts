import { z } from 'zod';
import { router, userProcedure } from '../trpc';
import { createSignedUploadUrl } from '@/services/r2';
import { generateId } from '@2960/shared';

export const uploadsRouter = router({
  createUploadUrl: userProcedure
    .input(
      z.object({
        fileName: z.string(),
        contentType: z.string(),
        fileSize: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Validate file size
      const isImage = input.contentType.startsWith('image/');
      const isVideo = input.contentType.startsWith('video/');
      const maxSize = isImage ? 25 * 1024 * 1024 : isVideo ? 500 * 1024 * 1024 : 0;

      if (input.fileSize > maxSize) {
        throw new Error('File size exceeds maximum');
      }

      const key = `${ctx.user.id}/${generateId()}/${input.fileName}`;

      const { uploadUrl, publicUrl } = await createSignedUploadUrl({
        key,
        contentType: input.contentType,
      });

      return { uploadUrl, publicUrl };
    }),
});
