import {
  CategoryName,
  CategorySummary,
  DashboardStats,
  OperationRecord,
  OrganizeOptions,
  OrganizeResult,
  ScanResult,
  ScannedFile,
} from '../types/clustr';
import { invokeTauri, isTauriAvailable } from './tauri';

const DEMO_FILES: ScannedFile[] = [
  { name: 'IMG_4872.jpg', path: 'C:\\Users\\Ayush\\Downloads\\IMG_4872.jpg', size: 3_565_158, extension: 'jpg', category: 'Images' },
  { name: 'banner-dark.png', path: 'C:\\Users\\Ayush\\Downloads\\banner-dark.png', size: 1_240_000, extension: 'png', category: 'Images' },
  { name: 'project-report.pdf', path: 'C:\\Users\\Ayush\\Downloads\\project-report.pdf', size: 1_258_291, extension: 'pdf', category: 'Documents' },
  { name: 'lecture_notes.docx', path: 'C:\\Users\\Ayush\\Downloads\\lecture_notes.docx', size: 462_848, extension: 'docx', category: 'Documents' },
  { name: 'demo.mov', path: 'C:\\Users\\Ayush\\Downloads\\demo.mov', size: 29_464_985, extension: 'mov', category: 'Videos' },
  { name: 'song.mp3', path: 'C:\\Users\\Ayush\\Downloads\\song.mp3', size: 8_178_892, extension: 'mp3', category: 'Audio' },
  { name: 'dataset.zip', path: 'C:\\Users\\Ayush\\Downloads\\dataset.zip', size: 67_318_579, extension: 'zip', category: 'Archives' },
  { name: 'main.rs', path: 'C:\\Users\\Ayush\\Downloads\\main.rs', size: 1_945, extension: 'rs', category: 'Code' },
  { name: 'script.py', path: 'C:\\Users\\Ayush\\Downloads\\script.py', size: 3_174, extension: 'py', category: 'Code' },
  { name: 'README', path: 'C:\\Users\\Ayush\\Downloads\\README', size: 920, extension: null, category: 'Others' },
];

const DEMO_HISTORY: OperationRecord[] = [
  {
    id: 'op-20261205-231400',
    operationName: 'Organize Downloads',
    directory: 'C:\\Users\\Ayush\\Downloads',
    timestamp: '2026-12-05T17:44:00Z',
    filesMoved: 128,
    totalSize: 1_524_713_472,
    status: 'Completed',
    undoAvailable: true,
  },
  {
    id: 'op-20261204-190210',
    operationName: 'Organize Desktop',
    directory: 'C:\\Users\\Ayush\\Desktop',
    timestamp: '2026-12-04T13:32:10Z',
    filesMoved: 42,
    totalSize: 318_400_000,
    status: 'Completed',
    undoAvailable: false,
  },
  {
    id: 'op-20261203-112005',
    operationName: 'Dry Run Preview',
    directory: 'D:\\Projects\\Assets',
    timestamp: '2026-12-03T05:50:05Z',
    filesMoved: 64,
    totalSize: 512_000_000,
    status: 'Dry Run',
    undoAvailable: false,
  },
];

function groupFilesByCategory(files: ScannedFile[]): CategorySummary[] {
  const order: CategoryName[] = [
    'Images',
    'Videos',
    'Audio',
    'Documents',
    'Archives',
    'Code',
    'Others',
  ];

  return order
    .map((category) => {
      const matched = files.filter((f) => f.category === category);
      return {
        category,
        fileCount: matched.length,
        totalSize: matched.reduce((acc, f) => acc + f.size, 0),
        files: matched,
      };
    })
    .filter((c) => c.fileCount > 0);
}

export async function scanDirectory(
  directory: string,
  recursive: boolean
): Promise<ScanResult> {
  if (isTauriAvailable()) {
    return invokeTauri<ScanResult>('scan_directory', { directory, recursive });
  }

  const categories = groupFilesByCategory(DEMO_FILES);
  const totalSize = DEMO_FILES.reduce((acc, f) => acc + f.size, 0);

  return {
    directory,
    totalFiles: DEMO_FILES.length,
    skippedCount: 1,
    totalSize,
    durationMs: 142,
    categories,
    isDemo: true,
  };
}

export async function previewOrganization(
  options: OrganizeOptions
): Promise<OrganizeResult> {
  if (isTauriAvailable()) {
    return invokeTauri<OrganizeResult>('preview_organization', { options });
  }

  return {
    operationId: 'preview-demo',
    directory: options.directory,
    dryRun: true,
    filesOrganized: DEMO_FILES.length,
    foldersCreated: 7,
    skippedCount: 1,
    totalSize: DEMO_FILES.reduce((acc, f) => acc + f.size, 0),
    durationMs: 95,
    undoAvailable: false,
    plannedMoves: DEMO_FILES.map((f) => ({
      source: f.path,
      destination: `${options.directory}\\${f.category}\\${f.name}`,
      category: f.category,
      size: f.size,
    })),
    isDemo: true,
  };
}

export async function organizeFiles(
  options: OrganizeOptions
): Promise<OrganizeResult> {
  if (isTauriAvailable()) {
    return invokeTauri<OrganizeResult>('organize_files', { options });
  }

  return {
    operationId: `op-demo-${Date.now()}`,
    directory: options.directory,
    dryRun: options.dryRun,
    filesOrganized: DEMO_FILES.length,
    foldersCreated: 7,
    skippedCount: 1,
    totalSize: DEMO_FILES.reduce((acc, f) => acc + f.size, 0),
    durationMs: 840,
    undoAvailable: !options.dryRun,
    plannedMoves: DEMO_FILES.map((f) => ({
      source: f.path,
      destination: `${options.directory}\\${f.category}\\${f.name}`,
      category: f.category,
      size: f.size,
    })),
    isDemo: true,
  };
}

export async function undoOperation(operationId: string): Promise<{ restoredCount: number }> {
  if (isTauriAvailable()) {
    return invokeTauri<{ restoredCount: number }>('undo_operation', { operationId });
  }
  return { restoredCount: DEMO_FILES.length };
}

export async function getHistory(): Promise<OperationRecord[]> {
  if (isTauriAvailable()) {
    return invokeTauri<OperationRecord[]>('get_history');
  }
  return DEMO_HISTORY;
}

export async function getStatistics(): Promise<DashboardStats> {
  if (isTauriAvailable()) {
    return invokeTauri<DashboardStats>('get_statistics');
  }

  return {
    totalFilesScanned: 1_248,
    filesOrganized: 1_196,
    categoriesCreated: 7,
    storageProcessedBytes: 4_820_000_000,
    categoryDistribution: [
      { category: 'Images', count: 420, sizeBytes: 1_120_000_000 },
      { category: 'Videos', count: 84, sizeBytes: 2_140_000_000 },
      { category: 'Audio', count: 96, sizeBytes: 380_000_000 },
      { category: 'Documents', count: 312, sizeBytes: 490_000_000 },
      { category: 'Archives', count: 68, sizeBytes: 510_000_000 },
      { category: 'Code', count: 154, sizeBytes: 95_000_000 },
      { category: 'Others', count: 62, sizeBytes: 85_000_000 },
    ],
    isDemo: true,
  };
}

export async function getCategoryFiles(category: CategoryName): Promise<ScannedFile[]> {
  if (isTauriAvailable()) {
    return invokeTauri<ScannedFile[]>('get_category_files', { category });
  }
  return DEMO_FILES.filter((f) => f.category === category);
}
