<p align="center">
  <img src="assets/logo.png" alt="CLUSTR Logo" width="280" />
</p>

# CLUSTR

**Your files. In their place.**

CLUSTR is a lightweight, fast, intelligent file organization tool written in Rust. It works as **both a fast CLI and a modern Desktop App** (React + TypeScript + Tauri v2-ready), helping you clean up messy directories by automatically scanning, categorizing, and organizing files into structured folders—safely and reversibly.

## Features

- **Intelligent File Scanning**: Scans directories, detects file types, calculates total file count and size, and reports extensionless or unknown files.
- **Automatic Categorization**: Organizes files into `Images`, `Videos`, `Audio`, `Documents`, `Archives`, `Code`, and `Others`.
- **Safe File Organization**: Never overwrites existing files, generates unique filenames for duplicates, skips hidden files and symlinks by default, and never deletes original files.
- **Dry-Run Mode**: Preview every planned move before touching disk.
- **Recursive Mode**: Organize nested directories while avoiding re-scanning CLUSTR-created category folders.
- **Undo & History**: Tracks every move in `~/.clustr/history.json` and safely reverses the latest operation.

## Prerequisites

- [Rust](https://www.rust-lang.org/tools/install) (stable toolchain, 1.75+ recommended)

## Installation

```bash
git clone https://github.com/ayumadeit/CLUSTR.git
cd CLUSTR
cargo install --path .
```

## Usage Examples

```bash
# Scan a directory without modifying anything
clustr scan ~/Downloads

# Preview organization changes
clustr organize ~/Downloads --dry-run

# Organize a directory
clustr organize ~/Downloads

# Organize recursively
clustr organize ~/Downloads --recursive

# Undo the latest organization
clustr undo

# View transaction history
clustr history

# View configuration
clustr config
```

## Command Reference

| Command | Description |
| --- | --- |
| `clustr --help` | Show CLI help |
| `clustr --version` | Show CLUSTR version |
| `clustr scan <DIR> [-r/--recursive]` | Scan directory and print statistics |
| `clustr organize <DIR> [--dry-run] [-r/--recursive]` | Organize files into category folders |
| `clustr undo` | Reverse the latest organization operation |
| `clustr history` | List recorded organization operations |
| `clustr config` | Display current CLUSTR configuration |

## Screenshots

### Desktop App UI

![CLUSTR Desktop Overview](assets/screenshots/desktop-overview.png)

![CLUSTR Desktop Organizer](assets/screenshots/desktop-organizer.png)

![CLUSTR Desktop Categories](assets/screenshots/desktop-categories.png)

![CLUSTR Desktop Activity History](assets/screenshots/desktop-history.png)

![CLUSTR Desktop Settings](assets/screenshots/desktop-settings.png)

### CLI

![CLUSTR Organize](assets/screenshots/ss-organize.jpg)

![CLUSTR Dry Run](assets/screenshots/ss-dry-run.jpg)

![CLUSTR Complete](assets/screenshots/ss-complete.jpg)

## Architecture Overview

```text
src/
  main.rs         # CLI entrypoint and command dispatch
  lib.rs          # Library exports for integration tests
  cli.rs          # Clap argument & subcommand definitions
  categorizer.rs  # Extension-to-category mapping
  scanner.rs      # Directory traversal & metadata collection
  organizer.rs    # Safe file movement, duplicate handling, dry-run
  history.rs      # Transaction history persistence (~/.clustr/history.json)
  undo.rs         # Safe rollback of the latest operation
  config.rs       # User configuration (~/.clustr/config.json)
  display.rs      # Branding, progress bars, and formatted summaries
  error.rs        # Domain-specific error types
```

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Run `cargo test` to verify all unit and integration tests pass.
4. Open a pull request.

## Support & Author

If you find **CLUSTR** useful, please consider starring the repository on GitHub:
[Star ayumadeit/CLUSTR on GitHub](https://github.com/ayumadeit/CLUSTR)

**Creator**: Ayush Anand — [Connect on LinkedIn](https://www.linkedin.com/in/ayush-linked/)

## License

MIT
