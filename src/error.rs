use std::fmt;
use std::path::PathBuf;

/// Domain-specific errors for CLUSTR operations.
#[derive(Debug)]
pub enum ClustrError {
    DirectoryNotFound(PathBuf),
    NotADirectory(PathBuf),
    UndoConflict { destination: PathBuf },
    NoHistoryFound,
}

impl fmt::Display for ClustrError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ClustrError::DirectoryNotFound(path) => {
                write!(f, "Directory does not exist: {}", path.display())
            }
            ClustrError::NotADirectory(path) => {
                write!(f, "Path is not a directory: {}", path.display())
            }
            ClustrError::UndoConflict { destination } => {
                write!(
                    f,
                    "Cannot restore file because destination already exists: {}",
                    destination.display()
                )
            }
            ClustrError::NoHistoryFound => {
                write!(f, "No previous organization operations found to undo.")
            }
        }
    }
}

impl std::error::Error for ClustrError {}
