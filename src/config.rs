use anyhow::{Context, Result};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;

/// User-customizable configuration for CLUSTR.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Config {
    pub skip_hidden: bool,
    pub follow_symlinks: bool,
    pub custom_categories: HashMap<String, Vec<String>>,
}

impl Default for Config {
    fn default() -> Self {
        Self {
            skip_hidden: true,
            follow_symlinks: false,
            custom_categories: HashMap::new(),
        }
    }
}

/// Returns the base directory for CLUSTR metadata (`~/.clustr`).
pub fn clustr_data_dir() -> Result<PathBuf> {
    let home = std::env::var_os("HOME")
        .or_else(|| std::env::var_os("USERPROFILE"))
        .map(PathBuf::from)
        .context("Could not determine home directory")?;
    Ok(home.join(".clustr"))
}

/// Returns the path to `~/.clustr/config.json`.
pub fn config_path() -> Result<PathBuf> {
    Ok(clustr_data_dir()?.join("config.json"))
}

/// Load configuration from disk, or return defaults if it does not exist.
pub fn load_config() -> Config {
    let Ok(path) = config_path() else {
        return Config::default();
    };
    let Ok(contents) = fs::read_to_string(path) else {
        return Config::default();
    };
    serde_json::from_str(&contents).unwrap_or_default()
}

/// Save configuration to disk, creating `~/.clustr` if necessary.
pub fn save_config(config: &Config) -> Result<()> {
    let path = config_path()?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    let json = serde_json::to_string_pretty(config)?;
    fs::write(path, json)?;
    Ok(())
}
