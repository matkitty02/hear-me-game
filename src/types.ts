export type Confidence = '2+' | '1' | '?' | 'seen';
export type StopType = 'delivery' | 'conversation' | 'passing' | 'map-only';
export type Sound = 'street' | 'quiet' | 'muffled' | 'silence';
export type Mode = 'spoken' | 'signed' | 'written' | 'narration' | 'silent';

export interface Character {
  id: string;
  name: string;
  nameKo: string;
  actor: string;
  role: string;
  description: string;
  confidence: Confidence;
  sprite?: string;
  art?: string;
  main: boolean;
}

export interface District {
  id: string;
  name: string;
  nameKo: string;
  note: string;
}

export interface Fieldwork {
  visited: string | null;
  photos: string[];
  changedSinceFilming: string;
  note: string;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  district: string;
  type: StopType;
  ride?: boolean;
  solo?: boolean;
  ending?: boolean;
  coords: [number, number] | null;
  filmOrder: string | null;
  sound: Sound;
  stillsShow: string;
  stillsConfidence: Confidence;
  storyLink: string;
  storyConfidence: Confidence;
  fieldwork: Fieldwork;
  sceneNotes: Record<string, unknown> | null;
}

export interface Beat {
  id: string;
  speaker: string | null;
  mode: Mode;
  text: string;
}

export interface Dialogue {
  location: string;
  status: string;
  beats: Beat[];
}

export interface Ending {
  id: string;
  title: string;
  status: string;
  summary?: string;
  todo?: string;
  beats: Beat[];
}

export interface Endings {
  canon: Ending;
  lid: Ending;
  season: Ending;
  epilogue: { title: string; status: string; text: string[] };
}

export interface LinkRef {
  label: string;
  url: string;
}

export interface Credits {
  film: { title: string; titleKo: string; year: number; director: string; cast: string[]; remakeOf: string };
  course: string;
  made: string[];
  map: string;
  locationSource: LinkRef[];
  storySources: LinkRef[];
  note: string;
}

export interface Content {
  characters: Character[];
  districts: District[];
  locations: Location[];
  dialogue: Record<string, Dialogue>;
  endings: Endings;
  credits: Credits;
  warnings: string[];
}
