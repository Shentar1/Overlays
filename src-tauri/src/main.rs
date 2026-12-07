// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
#[cfg(target_os = "linux")]
fn main() {
    unsafe {
        std::env::set_var("GDK_BACKEND", "x11");
    }
    app_lib::run();
}
