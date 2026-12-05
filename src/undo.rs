use crate::error::ClustrError;
use crate::history::{history_path, load_history_from, save_history_to};
use crate::organizer::safe_move;
use anyhow::Result;
use std::path::Path;

/// Summary of an undo operation.
#[derive(Debug)]
pub struct UndoSummary {
    pub operation_id: String,
    pub restored_count: usize,
}

/// Reverse the latest organization operation using the default history store.
pub fn undo_latest() -> Result<UndoSummary> {
    let path = history_path()?;
    undo_latest_from(&path)
}

/// Reverse the latest organization operation from a specific history file.
pub fn undo_latest_from(history_file: &Path) -> Result<UndoSummary> {
    let mut store = load_history_from(history_file)?;
    let Some(op) = store.operations.pop() else {
        return Err(ClustrError::NoHistoryFound.into());
    };

    // Verify all destinations are free before moving anything back.
    for record in &op.moves {
        if record.original_path.exists() {
            return Err(ClustrError::UndoConflict {
                destination: record.original_path.clone(),
            }
            .into());
        }
    }

    let mut restored_count = 0usize;
    for record in op.moves.iter().rev() {
        if record.new_path.exists() {
            safe_move(&record.new_path, &record.original_path)?;
            restored_count += 1;
        }
    }

    save_history_to(history_file, &store)?;

    Ok(UndoSummary {
        operation_id: op.id,
        restored_count,
    })
}
