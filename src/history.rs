use crate::config::clustr_data_dir;
use anyhow::Result;
use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};

/// A single file move recorded for undo support.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MoveRecord {
    pub original_path: PathBuf,
    pub new_path: PathBuf,
    pub timestamp: DateTime<Utc>,
}

/// A complete organization operation containing all its file moves.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OperationRecord {
    pub id: String,
    pub timestamp: DateTime<Utc>,
    pub target_dir: PathBuf,
    pub moves: Vec<MoveRecord>,
}

/// Persistent store of organization operations.
#[derive(Debug, Default, Serialize, Deserialize)]
pub struct HistoryStore {
    pub operations: Vec<OperationRecord>,
}

/// Returns the path to `~/.clustr/history.json`.
pub fn history_path() -> Result<PathBuf> {
    Ok(clustr_data_dir()?.join("history.json"))
}

/// Load history from a specific file path.
pub fn load_history_from(path: &Path) -> Result<HistoryStore> {
    if !path.exists() {
        return Ok(HistoryStore::default());
    }
    let contents = fs::read_to_string(path)?;
    let store = serde_json::from_str(&contents).unwrap_or_default();
    Ok(store)
}

/// Save history to a specific file path.
pub fn save_history_to(path: &Path, store: &HistoryStore) -> Result<()> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    let json = serde_json::to_string_pretty(store)?;
    fs::write(path, json)?;
    Ok(())
}

/// Load the default user history store.
pub fn load_history() -> Result<HistoryStore> {
    let path = history_path()?;
    load_history_from(&path)
}

/// Append an operation to the default user history store.
pub fn append_operation(op: OperationRecord) -> Result<()> {
    let path = history_path()?;
    let mut store = load_history_from(&path)?;
    store.operations.push(op);
    save_history_to(&path, &store)
}
