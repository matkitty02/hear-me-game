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
  /** The photo is a street view image, not Matina's own. */
  streetView?: boolean;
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
  /** Player-facing, spoiler-free line about the scene shot here. */
  filmScene: string;
  /** Short map label for off-route filming places. */
  label?: string;
  storyConfidence: Confidence;
  fieldwork: Fieldwork;
  sceneNotes: Record<string, unknown> | null;
}

export interface Effects {
  yeoreum?: number;
  gaeul?: number;
  flags?: string[];
}

/** A line of dialogue or narration. `if` is a flag name, or "!flag" for "only if not set". */
export interface Line {
  speaker?: string | null;
  mode: Mode;
  text: string;
  if?: string;
  verify?: string;
}

export interface Option {
  text: string;
  if?: string;
  effects?: Effects;
  /** Replaces `effects` when the flag is set. */
  effectsIf?: { flag: string; effects: Effects };
  reply?: Line[];
  /** Short pop-up right after the choice. Without one: "<name> will remember that." */
  reaction?: string;
  journal?: string;
}

export interface Choice {
  choice: string;
  if?: string;
  options: Option[];
}

export type Beat = Line | Choice;

export interface Dialogue {
  location: string;
  status: string;
  beats: Beat[];
}

export interface EndingLine extends Line {
  place?: string | null;
  beat?: number;
}

export interface Ending {
  id: string;
  title: string;
  status: string;
  place: string;
  beats: EndingLine[];
}

export interface Endings {
  canon: Ending;
  lid: Ending;
  season: Ending;
  epilogue: { title: string; text: string[] };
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
  stills: { text: string; sources: LinkRef[] };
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
