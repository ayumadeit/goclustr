use clustr::organizer::{organize_directory, resolve_unique_destination, OrganizeOptions};
use std::fs::{self, File};
use tempfile::tempdir;

#[test]
fn test_dry_run_does_not_move_files() {
    let dir = tempdir().unwrap();
    let file_path = dir.path().join("report.pdf");
    File::create(&file_path).unwrap();

    let result = organize_directory(
        dir.path(),
        OrganizeOptions {
            dry_run: true,
            recursive: false,
        },
    )
    .unwrap();

    assert_eq!(result.organized_count, 1);
    assert!(file_path.exists());
    assert!(!dir.path().join("Documents").exists());
}

#[test]
fn test_organize_moves_files_and_handles_duplicates() {
    let dir = tempdir().unwrap();
    let docs = dir.path().join("Documents");
    fs::create_dir(&docs).unwrap();
    File::create(docs.join("notes.txt")).unwrap();

    let incoming = dir.path().join("notes.txt");
    File::create(&incoming).unwrap();

    let result = organize_directory(
        dir.path(),
        OrganizeOptions {
            dry_run: false,
            recursive: false,
        },
    )
    .unwrap();

    assert_eq!(result.organized_count, 1);
    assert!(!incoming.exists());
    assert!(docs.join("notes.txt").exists());
    assert!(docs.join("notes (1).txt").exists());
}

#[test]
fn test_resolve_unique_destination_extensionless() {
    let dir = tempdir().unwrap();
    File::create(dir.path().join("Makefile")).unwrap();
    let unique = resolve_unique_destination(dir.path(), std::ffi::OsStr::new("Makefile"));
    assert_eq!(unique.file_name().unwrap(), "Makefile (1)");
}
