use clustr::categorizer::{categorize_extension, categorize_path, Category};
use std::path::Path;

#[test]
fn test_known_extensions() {
    assert_eq!(categorize_extension(Some("jpg")), Category::Images);
    assert_eq!(categorize_extension(Some("PNG")), Category::Images);
    assert_eq!(categorize_extension(Some("mp4")), Category::Videos);
    assert_eq!(categorize_extension(Some("mp3")), Category::Audio);
    assert_eq!(categorize_extension(Some("pdf")), Category::Documents);
    assert_eq!(categorize_extension(Some("zip")), Category::Archives);
    assert_eq!(categorize_extension(Some("rs")), Category::Code);
}

#[test]
fn test_unknown_and_extensionless() {
    assert_eq!(categorize_extension(Some("xyz")), Category::Others);
    assert_eq!(categorize_extension(None), Category::Others);
    assert_eq!(categorize_path(Path::new("README")), Category::Others);
}
