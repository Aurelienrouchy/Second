import React from 'react';
import {QueryClient, QueryClientProvider, useQuery} from '@tanstack/react-query';
import {act, cleanup, renderHook, waitFor} from '@testing-library/react-native';

const mockAuth: {currentUser: {uid: string} | null} = {currentUser: null};
const mockRpc = jest.fn();
const mockGetUserById = jest.fn();
jest.mock('@/config/firebaseConfig', () => ({functions: {}, get auth() {return mockAuth;}}));
jest.mock('@/hooks/useAuth', () => ({useAuthenticatedUid: () => mockAuth.currentUser?.uid ?? null}));
jest.mock('@/services/userService', () => ({UserService: {getUserById: (...args: unknown[]) => mockGetUserById(...args)}}));
jest.mock('firebase/functions', () => ({httpsCallable: (_functions: unknown, name: string) => (input: unknown) => mockRpc(name, input)}));

import {useUserProfile} from '@/hooks/useUserProfile';
import {queryKeys} from '@/lib/queryKeys';
import {invalidateUserProfileQueries, publicUserProfileQueryOptions, type UserPublicProfile} from '@/services/publicUserProfileService';

const clients = new Set<QueryClient>();
function setup() {
  const client = new QueryClient({defaultOptions: {queries: {retry: false, gcTime: Infinity}}});
  clients.add(client);
  const wrapper = ({children}: {children: React.ReactNode}) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return {client, wrapper};
}
function publicReply(profileImage: string | null = 'https://example.test/public.jpg'): UserPublicProfile {
  return {
    profile: {id: 'other', displayName: 'Camille Roy', username: null, profileImage, bio: null, createdAt: '2020-01-01T00:00:00.000Z', rating: null, accountType: 'user', sellerLikesCount: 0},
    articles: [], reviews: [], stats: {articlesEnVente: 0, articlesVendus: 0, totalReviews: 0, averageRating: null, sellerLikesCount: 0}, isFollowing: false,
  };
}
afterEach(() => {cleanup(); for (const client of clients) client.clear(); clients.clear();});
beforeEach(() => {jest.clearAllMocks(); mockAuth.currentUser = null; mockRpc.mockResolvedValue({data: publicReply()});});

it('lit le document privé seulement pour son propre profil', async () => {
  mockAuth.currentUser = {uid: 'me'};
  mockGetUserById.mockResolvedValue({id: 'me', displayName: 'Moi', profileImage: 'https://example.test/private.jpg'});
  const {result} = renderHook(() => useUserProfile('me'), setup());
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(mockGetUserById).toHaveBeenCalledWith('me'); expect(mockRpc).not.toHaveBeenCalled();
  expect(result.current.data?.profileImage).toBe('https://example.test/private.jpg');
});

it.each([null, {uid: 'me'}])('partage le même profil public entre la liste de messages et la page pour un visiteur %j', async currentUser => {
  mockAuth.currentUser = currentUser;
  const {result} = renderHook(() => ({chat: useUserProfile('other'), page: useQuery(publicUserProfileQueryOptions('other'))}), setup());
  await waitFor(() => expect(result.current.chat.isSuccess && result.current.page.isSuccess).toBe(true));
  expect(mockRpc).toHaveBeenCalledTimes(1);
  expect(mockRpc).toHaveBeenCalledWith('getUserPublicProfile', {userId: 'other'});
  expect(mockGetUserById).not.toHaveBeenCalled();
  expect(result.current.chat.data?.profileImage).toBe(result.current.page.data?.profile.profileImage);
});

it('rafraîchit ensemble les deux vues après un changement de photo, sans attendre deux durées de cache', async () => {
  const options = setup();
  const {result} = renderHook(() => ({chat: useUserProfile('other'), page: useQuery(publicUserProfileQueryOptions('other'))}), options);
  await waitFor(() => expect(result.current.page.isSuccess).toBe(true));
  mockRpc.mockResolvedValue({data: publicReply('https://example.test/new-public.jpg')});
  await act(async () => {await invalidateUserProfileQueries(options.client, 'other');});
  await waitFor(() => expect(result.current.chat.data?.profileImage).toBe('https://example.test/new-public.jpg'));
  expect(result.current.page.data?.profile.profileImage).toBe('https://example.test/new-public.jpg');
  expect(mockRpc).toHaveBeenCalledTimes(2);
});

it('masque immédiatement la photo publique retirée tout en conservant la photo privée du propriétaire', async () => {
  const options = setup();
  const privateUser = {id: 'other', displayName: 'Camille Roy', profileImage: 'https://example.test/private.jpg'};
  options.client.setQueryData(queryKeys.users.profile('other'), privateUser);
  const {result} = renderHook(() => ({chat: useUserProfile('other'), page: useQuery(publicUserProfileQueryOptions('other'))}), options);
  await waitFor(() => expect(result.current.page.isSuccess).toBe(true));
  let release!: (reply: {data: UserPublicProfile}) => void;
  mockRpc.mockImplementation(() => new Promise(resolve => {release = resolve;}));
  let refresh!: Promise<void>;
  act(() => {refresh = invalidateUserProfileQueries(options.client, 'other', true);});
  await waitFor(() => expect(result.current.chat.data?.profileImage).toBeNull());
  expect(result.current.page.data?.profile.profileImage).toBeNull();
  expect(options.client.getQueryData(queryKeys.users.profile('other'))).toEqual(privateUser);
  await act(async () => {release({data: publicReply(null)}); await refresh;});
  expect(result.current.page.data?.profile.profileImage).toBeNull();
});

it('ne transfère jamais le cache privé au profil public après un changement de compte', async () => {
  mockAuth.currentUser = {uid: 'other'};
  mockGetUserById.mockResolvedValue({id: 'other', displayName: 'Camille Roy', profileImage: 'https://example.test/private.jpg'});
  mockRpc.mockResolvedValue({data: publicReply(null)});
  const {result, rerender} = renderHook(() => useUserProfile('other'), setup());
  await waitFor(() => expect(result.current.data?.profileImage).toBe('https://example.test/private.jpg'));
  mockAuth.currentUser = {uid: 'me'}; rerender({});
  expect(result.current.data?.profileImage).not.toBe('https://example.test/private.jpg');
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(result.current.data?.profileImage).toBeNull();
  expect(mockGetUserById).toHaveBeenCalledTimes(1);
});

it('écarte une première réponse publique commencée avant le retrait de visibilité', async () => {
  let releaseOld!: (reply: {data: UserPublicProfile}) => void;
  let releaseCurrent!: (reply: {data: UserPublicProfile}) => void;
  mockRpc.mockImplementationOnce(() => new Promise(resolve => {releaseOld = resolve;}))
    .mockImplementationOnce(() => new Promise(resolve => {releaseCurrent = resolve;}));
  const options = setup();
  const {result} = renderHook(() => ({chat: useUserProfile('other'), page: useQuery(publicUserProfileQueryOptions('other'))}), options);
  await waitFor(() => expect(mockRpc).toHaveBeenCalledTimes(1));
  let refresh!: Promise<void>;
  act(() => {refresh = invalidateUserProfileQueries(options.client, 'other', true);});
  await waitFor(() => expect(mockRpc).toHaveBeenCalledTimes(2));
  await act(async () => {releaseOld({data: publicReply('https://example.test/withdrawn.jpg')});});
  expect(result.current.chat.data?.profileImage).not.toBe('https://example.test/withdrawn.jpg');
  expect(result.current.page.data?.profile.profileImage).not.toBe('https://example.test/withdrawn.jpg');
  await act(async () => {releaseCurrent({data: publicReply(null)}); await refresh;});
  await waitFor(() => expect(result.current.chat.isSuccess).toBe(true));
  expect(result.current.chat.data?.profileImage).toBeNull();
});

it('ne déclenche aucune lecture sans UID', async () => {
  const {result} = renderHook(() => useUserProfile(null), setup());
  expect(result.current.fetchStatus).toBe('idle'); expect(mockRpc).not.toHaveBeenCalled(); expect(mockGetUserById).not.toHaveBeenCalled();
});
