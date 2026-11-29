import {queryOptions, type QueryClient} from '@tanstack/react-query';

import {functions} from '@/config/firebaseConfig';
import {queryKeys} from '@/lib/queryKeys';
import {phase1HttpsCallable as httpsCallable} from '@/services/phase1Callable';
import type {User} from '@/types';
import {isPublicReviewVisible} from '@/utils/reviewVisibility';

export interface Review {
  id: string;
  reviewerId: string;
  reviewerName: string;
  reviewerImage?: string;
  note: number;
  text: string;
  transactionType: 'achat' | 'vente' | 'swap';
  articleTitle?: string;
  createdAt: string;
}

export interface UserPublicProfile {
  profile: {
    id: string;
    displayName: string;
    username: string | null;
    profileImage: string | null;
    bio: string | null;
    createdAt: string;
    rating: number | null;
    accountType: 'user' | 'shop';
    sellerLikesCount: number;
  };
  articles: Array<{
    id: string;
    title: string;
    price: number;
    images: Array<{ url: string; blurhash?: string }>;
    isSold: boolean;
    condition: string;
    brand?: string;
  }>;
  stats: {
    articlesEnVente: number;
    articlesVendus: number;
    totalReviews: number | null;
    averageRating: number | null;
    reviewStatsQualification?: 'native_visible_reviews' | 'unknown';
    sellerLikesCount: number;
  };
  reviews: Review[];
  isFollowing: boolean;
}

const getUserPublicProfileFn = httpsCallable<{userId: string}, UserPublicProfile>(functions, 'getUserPublicProfile');

/** Public DTO only: never merge private participant snapshots into this cache. */
export async function getUserPublicProfile(userId: string): Promise<UserPublicProfile> {
  const {data} = await getUserPublicProfileFn({userId});
  return {...data, reviews: data.reviews.filter(isPublicReviewVisible)};
}

export function publicUserProfileQueryOptions(userId: string) {
  return queryOptions({
    queryKey: queryKeys.users.publicProfile(userId),
    queryFn: () => getUserPublicProfile(userId),
    staleTime: 10 * 60 * 1000,
  });
}

export function publicProfileToUser(response: UserPublicProfile): User {
  const profile = response.profile;
  return {
    id: profile.id,
    displayName: profile.displayName,
    username: profile.username ?? undefined,
    profileImage: profile.profileImage,
    bio: profile.bio,
    createdAt: profile.createdAt ? new Date(profile.createdAt) : new Date(),
    rating: profile.rating,
    accountType: profile.accountType,
    sellerLikesCount: profile.sellerLikesCount,
  } as unknown as User;
}

/** Refresh public and owner views together after an owner changes their profile. */
export async function invalidateUserProfileQueries(client: QueryClient, userId: string, hidePublicPhoto = false): Promise<void> {
  if (hidePublicPhoto) {
    client.setQueryData<UserPublicProfile>(queryKeys.users.publicProfile(userId), current => current
      ? {...current, profile: {...current.profile, profileImage: null}}
      : current);
    // A request started before withdrawal must not restore the old public URI,
    // including a first request that has not populated its cache yet.
    await client.cancelQueries({queryKey: queryKeys.users.publicProfile(userId), exact: true}, {revert: false});
  }
  await Promise.all([
    client.invalidateQueries({queryKey: queryKeys.users.profile(userId), exact: true}),
    client.invalidateQueries({queryKey: queryKeys.users.publicProfile(userId), exact: true}),
  ]);
}
