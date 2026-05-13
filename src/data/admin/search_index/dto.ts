export class SearchIndexDto {
  type?: 'claim' | 'user' | 'mod' | 'lost_report' | 'lost_finder';
  refId?: string;
  title?: string;
  subtitle?: string;
  keywords?: string[];
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}
