export function getTargetUserIdFromParams(
  params: Record<string, string>,
): string | undefined {
  return (
    params?.receiverId || params?.targetId || params?.userId || params?.userId
  );
}
