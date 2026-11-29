import { useQuery } from '@tanstack/react-query';

import {auth} from '@/config/firebaseConfig';
import {useAuthenticatedUid} from '@/hooks/useAuth';
import {queryKeys} from '@/lib/queryKeys';
import {publicProfileToUser, publicUserProfileQueryOptions} from '@/services/publicUserProfileService';
import { UserService } from '@/services/userService';
import { User } from '@/types';

/**
 * Fetch a user's live profile (display name + avatar),
 * cached in React Query so a list of N chats only fires N requests
 * total — and a profile update flows to every place that reads the
 * same uid. Public identities share the full profile page's DTO cache;
 * owner-only documents are stored under a separate key.
 *
 * Why this exists: chat documents store a snapshot of the participant's
 * displayName/userImage at chat-creation time. If the user later sets
 * or changes their avatar, every existing chat still shows the old
 * (often empty) value. This hook reads the live user doc instead.
 *
 * SECURITY: Firestore rules only allow reading your own user doc.
 * When the requested uid is NOT the current user, we call the
 * getUserPublicProfile Cloud Function (Admin SDK) to avoid a
 * "Missing or insufficient permissions" error.
 */
export function useUserProfile(uid: string | null | undefined) {
  const currentUid = useAuthenticatedUid();
  const isOwnProfile = !!uid && uid === currentUid && uid === auth.currentUser?.uid;
  const owner = useQuery<User | null>({
    queryKey: queryKeys.users.profile(uid ?? ''),
    queryFn: () => UserService.getUserById(uid!),
    enabled: !!uid && isOwnProfile,
    staleTime: 10 * 60 * 1000,
  });
  const publicProfile = useQuery({
    ...publicUserProfileQueryOptions(uid ?? ''),
    select: publicProfileToUser,
    enabled: !!uid && !isOwnProfile,
  });
  return isOwnProfile ? owner : publicProfile;
}
