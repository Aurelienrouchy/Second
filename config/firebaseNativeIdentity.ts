import firebaseProjects from './firebaseProjects.json';
import type { AppEnvironment } from './firebaseEnvironment';

interface FirebaseRuntimeIdentity {
  name: AppEnvironment;
  projectId: string;
  useEmulators: boolean;
  emulatorProjectId: string;
}

/** Verify the native package before reading or initializing any Firebase app.
 * Expo manifest extras can come from Metro/Updates, so they supplement the
 * immutable native application id and can never authorize another project. */
export function assertFirebaseNativeIdentity(options: {
  platform: string;
  applicationId: string | null;
  environment: FirebaseRuntimeIdentity;
  extra?: unknown;
}): void {
  const { platform, applicationId, environment, extra } = options;
  const cloudProject = firebaseProjects[environment.name].projectId;
  const expectedProject = environment.useEmulators ? 'demo-second' : cloudProject;
  const invalidConfiguration = () => new Error('La configuration de cette version de Seconde est incohérente.');

  if (environment.projectId !== expectedProject || environment.useEmulators &&
      (environment.name !== 'development' || environment.emulatorProjectId !== 'demo-second')) {
    throw invalidConfiguration();
  }

  if (platform !== 'web') {
    const nativeEnvironment: AppEnvironment | null = applicationId === 'com.seconde.app.dev'
      ? 'development' : applicationId === 'com.seconde.app' ? 'production' : null;
    // Expo Go/unknown packages are not supported against cloud projects. An
    // unidentified test host is safe only with the explicit demo transport.
    if (nativeEnvironment ? nativeEnvironment !== environment.name : !environment.useEmulators) {
      throw invalidConfiguration();
    }
  }

  if (extra == null) return;
  if (typeof extra !== 'object' || Array.isArray(extra)) throw invalidConfiguration();
  const metadata = extra as Record<string, unknown>;
  if ((metadata.appEnvironment !== undefined && metadata.appEnvironment !== environment.name) ||
      (metadata.firebaseProjectId !== undefined && metadata.firebaseProjectId !== cloudProject)) {
    throw invalidConfiguration();
  }
}
