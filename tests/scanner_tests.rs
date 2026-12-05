use clustr::scanner::scan_directory;
use std::fs::{self, File};
use std::io::Write;
use tempfile::tempdir;

#[test]
fn test_scan_missing_directory() {
    let dir = tempdir().unwrap();
    let missing = dir.path().join("does_not_exist");
    assert!(scan_directory(&missing, false, &[]).is_err());
}

#[test]
fn test_scan_empty_directory() {
    let dir = tempdir().unwrap();
    let result = scan_directory(dir.path(), false, &[]).unwrap();
    assert_eq!(result.files.len(), 0);
    assert_eq!(result.total_size, 0);
}

#[test]
fn test_scan_recursive_and_hidden_skip() {
    let dir = tempdir().unwrap();
    let sub = dir.path().join("nested");
    fs::create_dir(&sub).unwrap();

    let mut f1 = File::create(dir.path().join("photo.jpg")).unwrap();
    f1.write_all(b"12345").unwrap();
    f1.flush().unwrap();
    drop(f1);

    let mut f2 = File::create(sub.join("notes.txt")).unwrap();
    f2.write_all(b"abcdef").unwrap();
    f2.flush().unwrap();
    drop(f2);

    File::create(dir.path().join(".hidden")).unwrap();

    let non_recursive = scan_directory(dir.path(), false, &[]).unwrap();
    assert_eq!(non_recursive.files.len(), 1);

    let recursive = scan_directory(dir.path(), true, &[]).unwrap();
    assert_eq!(recursive.files.len(), 2);
    assert_eq!(recursive.total_size, 11);
}
