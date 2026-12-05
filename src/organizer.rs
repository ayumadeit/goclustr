use crate::categorizer::Category;
use crate::history::{append_operation, MoveRecord, OperationRecord};
use crate::scanner::scan_directory;
use anyhow::Result;
use chrono::Utc;
use indicatif::{ProgressBar, ProgressStyle};
use std::collections::HashSet;
use std::ffi::OsStr;
use std::fs;
use std::path::{Path, PathBuf};
use std::time::{Duration, Instant};

/// Options controlling directory organization.
#[derive(Debug, Clone, Copy)]
pub struct OrganizeOptions {
    pub dry_run: bool,
    pub recursive: bool,
}

/// Summary of an organization run (or dry-run).
#[derive(Debug)]
pub struct OrganizeResult {
    pub total_scanned: usize,
    pub organized_count: usize,
    pub skipped_count: usize,
    pub categories_created: usize,
    pub total_size: u64,
    pub duration: Duration,
    pub planned_moves: Vec<(PathBuf, PathBuf)>,
}

/// Generate a unique destination path inside `dest_dir` so existing files are never overwritten.
pub fn resolve_unique_destination(dest_dir: &Path, file_name: &OsStr) -> PathBuf {
    let candidate = dest_dir.join(file_name);
    if !candidate.exists() {
        return candidate;
    }

    let path = Path::new(file_name);
    let stem = path
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("file");
    let ext = path.extension().and_then(|e| e.to_str());

    let mut counter = 1usize;
    loop {
        let new_name = match ext {
            Some(e) => format!("{} ({}).{}", stem, counter, e),
            None => format!("{} ({})", stem, counter),
        };
        let next = dest_dir.join(new_name);
        if !next.exists() {
            return next;
        }
        counter += 1;
    }
}

/// Safely move a file from `src` to `dst`, falling back to copy+remove across filesystems.
pub fn safe_move(src: &Path, dst: &Path) -> Result<()> {
    if let Some(parent) = dst.parent() {
        fs::create_dir_all(parent)?;
    }

    match fs::rename(src, dst) {
        Ok(()) => Ok(()),
        Err(err) => {
            // Cross-filesystem move fallback: copy first, then remove original only if copy succeeds.
            // EXDEV is 18 on Linux/macOS and ERROR_NOT_SAME_DEVICE is 17 on Windows.
            if err.raw_os_error() == Some(17) || err.raw_os_error() == Some(18) {
                fs::copy(src, dst)?;
                fs::remove_file(src)?;
                Ok(())
            } else {
                Err(err.into())
            }
        }
    }
}

/// Organize files in `target_dir` into category folders.
pub fn organize_directory(target_dir: &Path, options: OrganizeOptions) -> Result<OrganizeResult> {
    let start = Instant::now();
    let ignore_dirs = Category::all_folder_names();
    let scan = scan_directory(target_dir, options.recursive, ignore_dirs)?;

    let mut organized_count = 0usize;
    let mut skipped_count = scan.skipped_count;
    let mut created_categories: HashSet<Category> = HashSet::new();
    let mut planned_moves: Vec<(PathBuf, PathBuf)> = Vec::new();
    let mut recorded_moves: Vec<MoveRecord> = Vec::new();

    let pb = if !options.dry_run && !scan.files.is_empty() {
        let bar = ProgressBar::new(scan.files.len() as u64);
        bar.set_style(
            ProgressStyle::with_template("  [{bar:30.cyan/blue}] {pos}/{len} {msg}")
                .unwrap_or_else(|_| ProgressStyle::default_bar())
                .progress_chars("█▓░"),
        );
        Some(bar)
    } else {
        None
    };

    for file in &scan.files {
        let dest_dir = target_dir.join(file.category.folder_name());

        // Never move a file into its own directory.
        if file.path.parent() == Some(dest_dir.as_path()) {
            skipped_count += 1;
            if let Some(bar) = &pb {
                bar.inc(1);
            }
            continue;
        }

        let Some(file_name) = file.path.file_name() else {
            skipped_count += 1;
            if let Some(bar) = &pb {
                bar.inc(1);
            }
            continue;
        };

        let dest_path = resolve_unique_destination(&dest_dir, file_name);

        if options.dry_run {
            planned_moves.push((file.path.clone(), dest_path));
            created_categories.insert(file.category);
            organized_count += 1;
            continue;
        }

        if !dest_dir.exists() {
            if fs::create_dir_all(&dest_dir).is_err() {
                skipped_count += 1;
                if let Some(bar) = &pb {
                    bar.inc(1);
                }
                continue;
            }
            created_categories.insert(file.category);
        }

        match safe_move(&file.path, &dest_path) {
            Ok(()) => {
                organized_count += 1;
                recorded_moves.push(MoveRecord {
                    original_path: file.path.clone(),
                    new_path: dest_path.clone(),
                    timestamp: Utc::now(),
                });
                planned_moves.push((file.path.clone(), dest_path));
            }
            Err(_) => {
                skipped_count += 1;
            }
        }

        if let Some(bar) = &pb {
            bar.inc(1);
        }
    }

    if let Some(bar) = pb {
        bar.finish_and_clear();
    }

    if !options.dry_run && !recorded_moves.is_empty() {
        let op = OperationRecord {
            id: format!("op-{}", Utc::now().format("%Y%m%d-%H%M%S")),
            timestamp: Utc::now(),
            target_dir: target_dir.to_path_buf(),
            moves: recorded_moves,
        };
        append_operation(op)?;
    }

    Ok(OrganizeResult {
        total_scanned: scan.files.len(),
        organized_count,
        skipped_count,
        categories_created: created_categories.len(),
        total_size: scan.total_size,
        duration: start.elapsed(),
        planned_moves,
    })
}
