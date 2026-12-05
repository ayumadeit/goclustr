use crate::categorizer::{categorize_path, Category};
use crate::error::ClustrError;
use anyhow::Result;
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use std::time::{Duration, Instant};
use walkdir::{DirEntry, WalkDir};

/// Metadata for a single scanned file.
#[derive(Debug, Clone)]
pub struct ScannedFile {
    pub path: PathBuf,
    pub size: u64,
    pub category: Category,
    pub extension: Option<String>,
}

/// Aggregated results from scanning a directory.
#[derive(Debug)]
pub struct ScanResult {
    pub files: Vec<ScannedFile>,
    pub total_size: u64,
    pub skipped_count: usize,
    pub category_counts: BTreeMap<Category, usize>,
    pub duration: Duration,
}

fn is_hidden(entry: &DirEntry) -> bool {
    entry
        .file_name()
        .to_str()
        .map(|s| s.starts_with('.'))
        .unwrap_or(false)
}

fn is_ignored_dir(entry: &DirEntry, ignore_dirs: &[&str]) -> bool {
    if !entry.file_type().is_dir() {
        return false;
    }
    entry
        .file_name()
        .to_str()
        .map(|name| ignore_dirs.contains(&name))
        .unwrap_or(false)
}

/// Scan `root` for files, optionally recursing into subdirectories.
///
/// Hidden files/directories and symlinks are skipped by default.
/// Directories whose names appear in `ignore_dirs` are also skipped.
pub fn scan_directory(
    root: &Path,
    recursive: bool,
    ignore_dirs: &[&str],
) -> Result<ScanResult> {
    if !root.exists() {
        return Err(ClustrError::DirectoryNotFound(root.to_path_buf()).into());
    }
    if !root.is_dir() {
        return Err(ClustrError::NotADirectory(root.to_path_buf()).into());
    }

    let start = Instant::now();
    let mut files = Vec::new();
    let mut total_size: u64 = 0;
    let mut skipped_count: usize = 0;
    let mut category_counts: BTreeMap<Category, usize> = BTreeMap::new();

    let mut walker = WalkDir::new(root).follow_links(false);
    if !recursive {
        walker = walker.max_depth(1);
    }

    let iter = walker.into_iter().filter_entry(|entry| {
        if entry.depth() == 0 {
            return true;
        }
        if is_hidden(entry) {
            return false;
        }
        if is_ignored_dir(entry, ignore_dirs) {
            return false;
        }
        true
    });

    for entry_result in iter {
        let entry = match entry_result {
            Ok(e) => e,
            Err(_) => {
                skipped_count += 1;
                continue;
            }
        };

        if entry.depth() == 0 || !entry.file_type().is_file() {
            continue;
        }

        let size = match entry.metadata() {
            Ok(meta) => meta.len(),
            Err(_) => {
                skipped_count += 1;
                continue;
            }
        };

        let path = entry.path().to_path_buf();
        let category = categorize_path(&path);
        let extension = path
            .extension()
            .and_then(|e| e.to_str())
            .map(|s| s.to_ascii_lowercase());

        total_size += size;
        *category_counts.entry(category).or_insert(0) += 1;

        files.push(ScannedFile {
            path,
            size,
            category,
            extension,
        });
    }

    Ok(ScanResult {
        files,
        total_size,
        skipped_count,
        category_counts,
        duration: start.elapsed(),
    })
}
