type RuntimeEnvironment = typeof import('@/config/firebaseEnvironment')['runtimeEnvironment'];
const mockApps: { name: string; options: Record<string, string> }[] = [];
const mockGetApps = jest.fn(() => mockApps);
const mockInitializeApp = jest.fn((options: Record<string, string>, name: string) => ({ options, name }));
const mockInitializeAuth = jest.fn(() => ({ kind: 'auth' }));
const mockInitializeFirestore = jest.fn(() => ({ kind: 'firestore' }));
const mockGetStorage = jest.fn(() => ({ kind: 'storage' }));
const mockGetFunctions = jest.fn(() => ({ kind: 'functions' }));
const mockAuthEmulator = jest.fn();
const mockFirestoreEmulator = jest.fn();
const mockStorageEmulator = jest.fn();
const mockFunctionsEmulator = jest.fn();
let mockPlatform = 'ios';
let mockApplicationId: string | null = 'com.seconde.app.dev';
let mockExtra: unknown = { appEnvironment: 'development', firebaseProjectId: 'seconde-dev' };
let mockEnvironment: RuntimeEnvironment;

jest.unmock('@/config/firebaseConfig');
jest.mock('react-native', () => ({ Platform: { get OS() { return mockPlatform; } }, AppState: {} }));
jest.mock('expo-application', () => ({ get applicationId() { return mockApplicationId; } }));
jest.mock('expo-constants', () => ({ __esModule: true, default: { get expoConfig() { return { extra: mockExtra }; } } }));
jest.mock('@/config/firebaseEnvironment', () => ({ get runtimeEnvironment() { return mockEnvironment; } }));
jest.mock('firebase/app', () => ({
  getApps: () => mockGetApps(), initializeApp: (options: Record<string, string>, name: string) => mockInitializeApp(options, name),
}));
jest.mock('@firebase/auth', () => ({ getReactNativePersistence: jest.fn() }));
jest.mock('firebase/auth', () => ({
  initializeAuth: () => mockInitializeAuth(), getAuth: jest.fn(),
  connectAuthEmulator: (...args: unknown[]) => mockAuthEmulator(...args),
}));
jest.mock('firebase/firestore', () => ({
  initializeFirestore: () => mockInitializeFirestore(), memoryLocalCache: jest.fn(),
  connectFirestoreEmulator: (...args: unknown[]) => mockFirestoreEmulator(...args),
}));
jest.mock('firebase/storage', () => ({
  getStorage: () => mockGetStorage(), connectStorageEmulator: (...args: unknown[]) => mockStorageEmulator(...args),
}));
jest.mock('firebase/functions', () => ({
  getFunctions: () => mockGetFunctions(), connectFunctionsEmulator: (...args: unknown[]) => mockFunctionsEmulator(...args),
}));

function runtime(name: 'development' | 'production', useEmulators = false): RuntimeEnvironment {
  const projectId = useEmulators ? 'demo-second' : name === 'development' ? 'seconde-dev' : 'seconde-b47a6';
  return { name, projectId, useEmulators, emulatorProjectId: 'demo-second', emulatorHost: '127.0.0.1',
    storageNamespace: `${name}:${projectId}`, appScheme: name === 'development' ? 'seconde-dev' : 'seconde' };
}
function load() { jest.isolateModules(() => require('@/config/firebaseConfig')); }
function expectBlocked() {
  expect(load).toThrow();
  // Checking existing apps is also forbidden: an old initialized SDK session
  // must not be adopted before the native identity has been verified.
  for (const initialize of [mockGetApps, mockInitializeApp, mockInitializeAuth, mockInitializeFirestore, mockGetStorage, mockGetFunctions]) {
    expect(initialize).not.toHaveBeenCalled();
  }
}
beforeEach(() => {
  jest.clearAllMocks(); mockApps.length = 0;
  delete (globalThis as typeof globalThis & { __SECONDE_FIREBASE_RUNTIME__?: string }).__SECONDE_FIREBASE_RUNTIME__;
  mockPlatform = 'ios'; mockApplicationId = 'com.seconde.app.dev';
  mockExtra = { appEnvironment: 'development', firebaseProjectId: 'seconde-dev' };
  mockEnvironment = runtime('development');
});
afterEach(() => {
  delete (globalThis as typeof globalThis & { __SECONDE_FIREBASE_RUNTIME__?: string }).__SECONDE_FIREBASE_RUNTIME__;
});

it('blocks production JS and matching Metro extras inside the native development app before reading any Firebase app', () => {
  mockEnvironment = runtime('production');
  mockExtra = { appEnvironment: 'production', firebaseProjectId: 'seconde-b47a6' };
  expectBlocked();
});
it('blocks development JS inside the native production app', () => {
  mockApplicationId = 'com.seconde.app';
  expectBlocked();
});
it.each([null, '', 'host.exp.exponent'])('blocks unknown native cloud identities, including Expo Go (%s)', applicationId => {
  mockApplicationId = applicationId;
  expectBlocked();
});
it.each(['ios', 'android'])('initializes only the canonical development project in the matching %s app', platform => {
  mockPlatform = platform; load();
  expect(mockGetApps).toHaveBeenCalledTimes(1);
  expect(mockInitializeApp.mock.calls[0]?.[0].projectId).toBe('seconde-dev');
  expect(mockInitializeApp.mock.calls[0]?.[1]).toBe('seconde-development');
  expect(mockInitializeAuth).toHaveBeenCalledTimes(1);
});
it('initializes only the canonical production project in the matching native app', () => {
  mockApplicationId = 'com.seconde.app'; mockEnvironment = runtime('production');
  mockExtra = { appEnvironment: 'production', firebaseProjectId: 'seconde-b47a6' };
  load();
  expect(mockInitializeApp.mock.calls[0]?.[0].projectId).toBe('seconde-b47a6');
  expect(mockInitializeApp.mock.calls[0]?.[1]).toBe('[DEFAULT]');
});
it.each([
  { appEnvironment: 'production', firebaseProjectId: 'seconde-dev' },
  { appEnvironment: 'development', firebaseProjectId: 'seconde-b47a6' },
])('rejects contradictory complementary extras before SDK initialization (%j)', extra => {
  mockExtra = extra; expectBlocked();
});
it('does not require optional manifest extras when the native identity is authoritative', () => {
  mockExtra = undefined; load();
  expect(mockInitializeApp.mock.calls[0]?.[0].projectId).toBe('seconde-dev');
});
it('rejects a noncanonical runtime tuple before SDK initialization', () => {
  mockEnvironment = { ...runtime('development'), projectId: 'seconde-b47a6' };
  expectBlocked();
});
it.each(['com.seconde.app.dev', null])('allows the explicit demo-second transport without cloud identity (%s)', applicationId => {
  mockApplicationId = applicationId; mockEnvironment = runtime('development', true);
  mockExtra = undefined; load();
  expect(mockInitializeApp.mock.calls[0]?.[0].projectId).toBe('demo-second');
  expect(mockInitializeApp.mock.calls[0]?.[1]).toBe('seconde-emulator');
  expect(mockAuthEmulator).toHaveBeenCalledWith({ kind: 'auth' }, 'http://127.0.0.1:9099', { disableWarnings: true });
  expect(mockFirestoreEmulator).toHaveBeenCalledWith({ kind: 'firestore' }, '127.0.0.1', 8080);
  expect(mockStorageEmulator).toHaveBeenCalledWith({ kind: 'storage' }, '127.0.0.1', 9199);
  expect(mockFunctionsEmulator).toHaveBeenCalledWith({ kind: 'functions' }, '127.0.0.1', 5001);
});
it('accepts development cloud metadata while using demo-second on the native development app', () => {
  mockEnvironment = runtime('development', true); load();
  expect(mockInitializeApp.mock.calls[0]?.[0].projectId).toBe('demo-second');
});
it('does not allow the production native app to run development emulators', () => {
  mockApplicationId = 'com.seconde.app'; mockEnvironment = runtime('development', true);
  expectBlocked();
});
it('does not allow a malformed production/emulator tuple, even with an unknown native identity', () => {
  mockApplicationId = null; mockEnvironment = runtime('production', true);
  mockExtra = undefined; expectBlocked();
});
it('does not allow an unknown test host to initialize a non-demo emulator project', () => {
  mockApplicationId = null; mockEnvironment = { ...runtime('development', true), emulatorProjectId: 'seconde-b47a6' };
  mockExtra = undefined; expectBlocked();
});
it('skips native identity on web, where no native binary exists', () => {
  mockPlatform = 'web'; mockApplicationId = null; mockEnvironment = runtime('production');
  mockExtra = undefined; load();
  expect(mockInitializeApp.mock.calls[0]?.[0].projectId).toBe('seconde-b47a6');
});
