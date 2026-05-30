import { BookOpen, BriefcaseBusiness, Code2, Disc3, Palette } from 'lucide-react';
import type { Category } from './types';

export const categories: Record<Category, {
  label: string;
  shortLabel: string;
  mark: string;
  Icon: typeof BookOpen;
  allowedDomains: string[];
  dimensions: string[];
}> = {
  manuscript: {
    label: 'Manuscript',
    shortLabel: 'Writing',
    mark: 'M',
    Icon: BookOpen,
    allowedDomains: ['docs.google.com', 'substack.com', 'notion.site', 'medium.com'],
    dimensions: ['prose_quality', 'voice_originality', 'narrative_propulsion', 'character_depth', 'market_fit'],
  },
  pitch_deck: {
    label: 'Pitch Deck',
    shortLabel: 'Venture',
    mark: 'P',
    Icon: BriefcaseBusiness,
    allowedDomains: ['pitch.com', 'notion.site', 'docs.google.com', 'dropbox.com'],
    dimensions: ['problem_clarity', 'market_size', 'solution_originality', 'team_credibility', 'traction_evidence', 'narrative_strength'],
  },
  music_demo: {
    label: 'Music Demo',
    shortLabel: 'Music',
    mark: 'A',
    Icon: Disc3,
    allowedDomains: ['soundcloud.com', 'bandcamp.com', 'youtube.com', 'youtu.be'],
    dimensions: ['production_quality', 'songwriting', 'artistic_identity', 'genre_fluency', 'commercial_viability'],
  },
  code_repo: {
    label: 'Code Repository',
    shortLabel: 'Code',
    mark: 'C',
    Icon: Code2,
    allowedDomains: ['github.com', 'gitlab.com', 'bitbucket.org'],
    dimensions: ['code_quality', 'originality', 'documentation', 'completeness', 'engineering_taste'],
  },
  design_portfolio: {
    label: 'Design Portfolio',
    shortLabel: 'Design',
    mark: 'D',
    Icon: Palette,
    allowedDomains: ['behance.net', 'dribbble.com', 'figma.com', 'readymag.com'],
    dimensions: ['visual_craft', 'concept_strength', 'range', 'consistency', 'commercial_applicability'],
  },
};

export const categoryOptions = Object.entries(categories).map(([value, meta]) => ({
  value: value as Category,
  ...meta,
}));

export function formatDimensionName(name: string): string {
  return name.replace(/_/g, ' ');
}
