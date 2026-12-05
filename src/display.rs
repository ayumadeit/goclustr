use colored::Colorize;

const LOGO: &str = r#"
   ____ _     _   _ ____ _____ ____
  / ___| |   | | | / ___|_   _|  _ \
 | |   | |   | | | \___ \ | | | |_) |
 | |___| |___| |_| |___) || | |  _ <
  \____|_____|\___/|____/ |_| |_| \_\
"#;

/// Print the CLUSTR ASCII logo and tagline.
pub fn print_banner() {
    println!("{}", LOGO.cyan().bold());
    println!(
        "       {}",
        "YOUR FILES. IN THEIR PLACE.".truecolor(100, 149, 237).bold()
    );
    println!();
}

/// Print an informational status message in muted blue.
pub fn print_info(msg: &str) {
    println!("{} {}", "●".cyan(), msg.truecolor(100, 149, 237));
}

/// Print a warning message.
pub fn print_warning(msg: &str) {
    println!("{} {}", "▲".yellow(), msg.yellow());
}

/// Format a byte count into a human-readable string.
pub fn format_bytes(bytes: u64) -> String {
    const UNITS: [&str; 5] = ["B", "KB", "MB", "GB", "TB"];
    let mut size = bytes as f64;
    let mut unit_idx = 0;

    while size >= 1024.0 && unit_idx < UNITS.len() - 1 {
        size /= 1024.0;
        unit_idx += 1;
    }

    if unit_idx == 0 {
        format!("{} {}", bytes, UNITS[0])
    } else {
        format!("{:.2} {}", size, UNITS[unit_idx])
    }
}

/// Print a summary of scan results.
pub fn print_scan_summary(result: &clustr::scanner::ScanResult) {
    println!();
    println!("{}", "Scan Summary".cyan().bold());
    println!("{}", "─".repeat(36).truecolor(100, 149, 237));
    println!(
        "  {:<18} {}",
        "Files scanned:",
        result.files.len().to_string().cyan().bold()
    );
    println!(
        "  {:<18} {}",
        "Files skipped:",
        result.skipped_count.to_string().truecolor(100, 149, 237)
    );
    println!(
        "  {:<18} {}",
        "Total size:",
        format_bytes(result.total_size).cyan()
    );
    println!("  {:<18} {:.2?}", "Time taken:", result.duration);

    if !result.category_counts.is_empty() {
        println!();
        println!("{}", "By Category".cyan().bold());
        println!("{}", "─".repeat(36).truecolor(100, 149, 237));
        for (category, count) in &result.category_counts {
            println!(
                "  {:<18} {}",
                format!("{}:", category),
                count.to_string().truecolor(100, 149, 237)
            );
        }
    }
    println!();
}

/// Print a summary of organization results (or dry-run preview).
pub fn print_organize_summary(result: &clustr::organizer::OrganizeResult, dry_run: bool) {
    if dry_run && !result.planned_moves.is_empty() {
        println!();
        println!("{}", "Dry-Run Preview".cyan().bold());
        println!("{}", "─".repeat(36).truecolor(100, 149, 237));
        for (src, dst) in &result.planned_moves {
            println!(
                "  {} {} {}",
                src.display().to_string().truecolor(100, 149, 237),
                "->".cyan(),
                dst.display().to_string().cyan()
            );
        }
    }

    println!();
    let title = if dry_run {
        "Dry-Run Summary"
    } else {
        "Organization Summary"
    };
    println!("{}", title.cyan().bold());
    println!("{}", "─".repeat(36).truecolor(100, 149, 237));
    println!(
        "  {:<22} {}",
        "Files scanned:",
        result.total_scanned.to_string().cyan().bold()
    );
    println!(
        "  {:<22} {}",
        if dry_run {
            "Files to organize:"
        } else {
            "Files organized:"
        },
        result.organized_count.to_string().cyan().bold()
    );
    println!(
        "  {:<22} {}",
        "Files skipped:",
        result.skipped_count.to_string().truecolor(100, 149, 237)
    );
    println!(
        "  {:<22} {}",
        "Categories created:",
        result.categories_created.to_string().truecolor(100, 149, 237)
    );
    println!(
        "  {:<22} {}",
        "Total size:",
        format_bytes(result.total_size).cyan()
    );
    println!("  {:<22} {:.2?}", "Time taken:", result.duration);
    println!();
}

/// Print transaction history.
pub fn print_history(store: &clustr::history::HistoryStore) {
    println!();
    println!("{}", "Organization History".cyan().bold());
    println!("{}", "─".repeat(36).truecolor(100, 149, 237));
    if store.operations.is_empty() {
        println!("  No operations recorded yet.");
        println!();
        return;
    }

    for op in store.operations.iter().rev() {
        println!(
            "  {}  {}  ({} files)  {}",
            op.id.cyan().bold(),
            op.timestamp
                .format("%Y-%m-%d %H:%M:%S UTC")
                .to_string()
                .truecolor(100, 149, 237),
            op.moves.len(),
            op.target_dir.display()
        );
    }
    println!();
}

/// Print current configuration.
pub fn print_config(cfg: &clustr::config::Config) {
    println!();
    println!("{}", "CLUSTR Configuration".cyan().bold());
    println!("{}", "─".repeat(36).truecolor(100, 149, 237));
    println!("  {:<20} {}", "Skip hidden:", cfg.skip_hidden);
    println!("  {:<20} {}", "Follow symlinks:", cfg.follow_symlinks);
    println!(
        "  {:<20} {}",
        "Custom categories:",
        cfg.custom_categories.len()
    );
    println!();
}
