use chrono::Utc;
use clustr::history::{save_history_to, HistoryStore, MoveRecord, OperationRecord};
use clustr::undo::undo_latest_from;
use std::fs::{self, File};
use tempfile::tempdir;

#[test]
fn test_undo_restores_moved_files() {
    let dir = tempdir().unwrap();
    let docs = dir.path().join("Documents");
    fs::create_dir(&docs).unwrap();

    let original = dir.path().join("resume.pdf");
    let moved = docs.join("resume.pdf");
    File::create(&moved).unwrap();

    let history_file = dir.path().join("history.json");
    let store = HistoryStore {
        operations: vec![OperationRecord {
            id: "op-test".to_string(),
            timestamp: Utc::now(),
            target_dir: dir.path().to_path_buf(),
            moves: vec![MoveRecord {
                original_path: original.clone(),
                new_path: moved.clone(),
                timestamp: Utc::now(),
            }],
        }],
    };
    save_history_to(&history_file, &store).unwrap();

    let summary = undo_latest_from(&history_file).unwrap();
    assert_eq!(summary.restored_count, 1);
    assert!(original.exists());
    assert!(!moved.exists());
}

#[test]
fn test_undo_aborts_on_conflict() {
    let dir = tempdir().unwrap();
    let docs = dir.path().join("Documents");
    fs::create_dir(&docs).unwrap();

    let original = dir.path().join("resume.pdf");
    let moved = docs.join("resume.pdf");
    File::create(&original).unwrap();
    File::create(&moved).unwrap();

    let history_file = dir.path().join("history.json");
    let store = HistoryStore {
        operations: vec![OperationRecord {
            id: "op-conflict".to_string(),
            timestamp: Utc::now(),
            target_dir: dir.path().to_path_buf(),
            moves: vec![MoveRecord {
                original_path: original.clone(),
                new_path: moved.clone(),
                timestamp: Utc::now(),
            }],
        }],
    };
    save_history_to(&history_file, &store).unwrap();

    assert!(undo_latest_from(&history_file).is_err());
    assert!(original.exists());
    assert!(moved.exists());
}
