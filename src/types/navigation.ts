export type SectionId = 'home' | 'about' | 'services' | 'why' | 'contact';

export interface NavItem {
  id: SectionId;
  label: string;
  index: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', index: '01' },
  { id: 'about', label: 'About YOIEL', index: '02' },
  { id: 'services', label: 'Services', index: '03' },
  { id: 'why', label: 'Why YOIEL', index: '04' },
  { id: 'contact', label: 'Contact', index: '05' },
];

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  detailHeadline: string;
  detailDescription: string;
  deliverables: string[];
  outcome: string;
}
