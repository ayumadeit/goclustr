export type NavPage = 'overview' | 'organizer' | 'categories' | 'history' | 'settings';

export type CategoryName =
  | 'Images'
  | 'Videos'
  | 'Audio'
  | 'Documents'
  | 'Archives'
  | 'Code'
  | 'Others';

export interface ScannedFile {
  name: string;
  path: string;
  size: number;
  extension: string | null;
  category: CategoryName;
}

export interface CategorySummary {
  category: CategoryName;
  fileCount: number;
  totalSize: number;
  files: ScannedFile[];
}

export interface ScanResult {
  directory: string;
  totalFiles: number;
  skippedCount: number;
  totalSize: number;
  durationMs: number;
  categories: CategorySummary[];
  isDemo?: boolean;
}

export interface OrganizeOptions {
  directory: string;
  dryRun: boolean;
  recursive: boolean;
}

export interface PlannedMove {
  source: string;
  destination: string;
  category: CategoryName;
  size: number;
}

export interface OrganizeResult {
  operationId: string;
  directory: string;
  dryRun: boolean;
  filesOrganized: number;
  foldersCreated: number;
  skippedCount: number;
  totalSize: number;
  durationMs: number;
  undoAvailable: boolean;
  plannedMoves: PlannedMove[];
  isDemo?: boolean;
}

export interface OperationRecord {
  id: string;
  operationName: string;
  directory: string;
  timestamp: string;
  filesMoved: number;
  totalSize: number;
  status: 'Completed' | 'Undone' | 'Dry Run';
  undoAvailable: boolean;
  moves?: PlannedMove[];
}

export interface DashboardStats {
  totalFilesScanned: number;
  filesOrganized: number;
  categoriesCreated: number;
  storageProcessedBytes: number;
  categoryDistribution: {
    category: CategoryName;
    count: number;
    sizeBytes: number;
  }[];
  isDemo?: boolean;
}

export interface ClustrSettings {
  defaultDirectory: string;
  recursiveByDefault: boolean;
  skipHiddenFiles: boolean;
  duplicateHandling: 'rename' | 'skip';
  theme: 'dark' | 'system';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning';
}
