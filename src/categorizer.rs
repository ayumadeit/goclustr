use std::fmt;
use std::path::Path;

/// Supported file categories for CLUSTR organization.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub enum Category {
    Images,
    Videos,
    Audio,
    Documents,
    Archives,
    Code,
    Others,
}

impl Category {
    /// Returns the destination folder name for this category.
    pub fn folder_name(&self) -> &'static str {
        match self {
            Category::Images => "Images",
            Category::Videos => "Videos",
            Category::Audio => "Audio",
            Category::Documents => "Documents",
            Category::Archives => "Archives",
            Category::Code => "Code",
            Category::Others => "Others",
        }
    }

    /// Returns all built-in category folder names.
    pub fn all_folder_names() -> &'static [&'static str] {
        &[
            "Images",
            "Videos",
            "Audio",
            "Documents",
            "Archives",
            "Code",
            "Others",
        ]
    }
}

impl fmt::Display for Category {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.folder_name())
    }
}

/// Categorize a file based on its extension (case-insensitive).
pub fn categorize_extension(ext: Option<&str>) -> Category {
    let Some(ext) = ext else {
        return Category::Others;
    };

    match ext.to_ascii_lowercase().as_str() {
        "jpg" | "jpeg" | "png" | "gif" | "svg" | "webp" | "bmp" => Category::Images,
        "mp4" | "mkv" | "mov" | "avi" | "webm" => Category::Videos,
        "mp3" | "wav" | "flac" | "aac" | "ogg" => Category::Audio,
        "pdf" | "doc" | "docx" | "txt" | "md" | "ppt" | "pptx" | "xls" | "xlsx" => {
            Category::Documents
        }
        "zip" | "rar" | "7z" | "tar" | "gz" => Category::Archives,
        "rs" | "py" | "js" | "ts" | "html" | "css" | "cpp" | "c" | "java" | "go" => Category::Code,
        _ => Category::Others,
    }
}

/// Categorize a file path by inspecting its extension.
pub fn categorize_path(path: &Path) -> Category {
    let ext = path.extension().and_then(|e| e.to_str());
    categorize_extension(ext)
}
