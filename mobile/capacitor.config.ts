import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.projectpulse',
  appName: 'ProjectPulse',
  webDir: 'dist',
  server: {
    cleartext: true
  }
};

export default config;
