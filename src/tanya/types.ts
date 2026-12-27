export type Lang = 'id' | 'en';

export type ChunkKind =
  | 'profile'
  | 'about'
  | 'stat'
  | 'experience'
  | 'education'
  | 'skill'
  | 'project'
  | 'cert'
  | 'contact'
  | 'service'
  | 'repo';

export type ListGroup =
  | 'projects'
  | 'automation'
  | 'internships'
  | 'certs'
  | 'skills'
  | 'timesaved'
  | 'contact'
  | 'services'
  | 'repos';

export interface LocalizedText {
  id: string;
  en: string;
}

export interface KnowledgeChunk {
  id: string;
  kind: ChunkKind;
  href: string;
  sourceLabel: LocalizedText;
  title: LocalizedText;
  text: LocalizedText;
  lead: LocalizedText;
  keywords: string[];
  intents: string[];
  listGroup?: ListGroup;
}

export interface KnowledgeIndex {
  version: 1;
  generatedFrom: string;
  generatedAt: string;
  githubRepos?: string[];
  chunks: KnowledgeChunk[];
}

export interface SourceRef {
  href: string;
  label: string;
}

export interface RetrievedPassage {
  title: string;
  url: string;
  text: string;
}

export interface AnswerResult {
  declined: boolean;
  lang: Lang;
  text: string;
  sources: SourceRef[];
  passages: RetrievedPassage[];
  contact: {
    email: string;
    whatsapp: string;
    whatsappUrl: string;
    linkedinUrl: string;
    githubUrl: string;
  };
}
