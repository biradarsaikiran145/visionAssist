
export enum AppMode {
  HOME = 'HOME',
  OBJECT_DETECTION = 'OBJECT_DETECTION',
  READ_TEXT = 'READ_TEXT',
  NAVIGATION = 'NAVIGATION',
  VOICE_ASSISTANT = 'VOICE_ASSISTANT',
  SETTINGS = 'SETTINGS'
}

export interface DetectionResult {
  text: string;
  type: 'object' | 'text' | 'scene' | 'navigation';
  timestamp: number;
}

export interface VoiceConfig {
  voiceName: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
  speed: number;
}
