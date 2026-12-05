use clap::{Parser, Subcommand};
use std::path::PathBuf;

/// CLUSTR — Your files. In their place.
#[derive(Parser, Debug)]
#[command(
    name = "clustr",
    version,
    about = "CLUSTR — Your files. In their place.",
    long_about = "A lightweight, fast, intelligent file organization CLI written in Rust.\nAutomatically scans, categorizes, and organizes messy directories safely."
)]
pub struct Cli {
    #[command(subcommand)]
    pub command: Commands,
}

#[derive(Subcommand, Debug)]
pub enum Commands {
    /// Scan a directory and display file statistics without modifying anything
    Scan {
        /// Target directory to scan
        #[arg(value_name = "DIR")]
        path: PathBuf,

        /// Scan subdirectories recursively
        #[arg(short, long)]
        recursive: bool,
    },

    /// Organize files in a directory into categorized folders
    Organize {
        /// Target directory to organize
        #[arg(value_name = "DIR")]
        path: PathBuf,

        /// Preview changes without moving any files
        #[arg(short, long)]
        dry_run: bool,

        /// Scan and organize subdirectories recursively
        #[arg(short, long)]
        recursive: bool,
    },

    /// Reverse the latest organization operation
    Undo,

    /// Show organization transaction history
    History,

    /// View or manage CLUSTR configuration
    Config,
}
