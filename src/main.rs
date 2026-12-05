mod cli;
mod display;

use anyhow::Result;
use clap::Parser;
use cli::{Cli, Commands};
use clustr::{config, history, organizer, scanner, undo};

fn main() -> Result<()> {
    let cli = Cli::parse();
    display::print_banner();

    match cli.command {
        Commands::Scan { path, recursive } => {
            display::print_info(&format!(
                "Scanning {} (recursive: {})...",
                path.display(),
                recursive
            ));
            let result = scanner::scan_directory(&path, recursive, &[])?;
            display::print_scan_summary(&result);
        }
        Commands::Organize {
            path,
            dry_run,
            recursive,
        } => {
            if dry_run {
                display::print_warning("Dry-run mode enabled. No files will be moved.");
            }
            display::print_info(&format!(
                "Organizing {} (recursive: {})...",
                path.display(),
                recursive
            ));
            let result = organizer::organize_directory(
                &path,
                organizer::OrganizeOptions { dry_run, recursive },
            )?;
            display::print_organize_summary(&result, dry_run);
        }
        Commands::Undo => {
            display::print_info("Reversing the latest organization operation...");
            let summary = undo::undo_latest()?;
            display::print_info(&format!(
                "Restored {} files from operation {}.",
                summary.restored_count, summary.operation_id
            ));
        }
        Commands::History => {
            let store = history::load_history()?;
            display::print_history(&store);
        }
        Commands::Config => {
            let cfg = config::load_config();
            display::print_config(&cfg);
        }
    }

    Ok(())
}
