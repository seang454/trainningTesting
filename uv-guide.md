# `uv` & `uvx` Complete Guide

**`uv`** is an extremely fast **Python** package and project manager written in Rust by Astral. It replaces `pip`, `venv`, `pyenv`, `pipx`, `pip-tools`, and `poetry` in a single tool.

> **Note — Python only:** `uv` and `uvx` are strictly for **Python** projects and Python tools. They cannot be used to create or install JavaScript/TypeScript frameworks such as **React, Next.js, Express, or NestJS**—for those, use Node.js tools like **`npm`/`npx`**, **`pnpm`**, or **`bun`** instead.

---

## 1. Project & Dependency Management

Create **Python** projects, manage dependencies (including dev/optional groups), and keep environments reproducible via `pyproject.toml` and `uv.lock`.

```powershell
uv init my-app                  # Create a new Python project (--app, --lib, or --package)
cd my-app
uv add requests                 # Add a runtime dependency
uv add --dev pytest             # Add a dev-only dependency
uv remove requests              # Remove a dependency
uv sync                         # Sync .venv to match uv.lock exactly
uv lock                         # Generate or update uv.lock without installing
uv lock --upgrade               # Upgrade locked dependency versions
uv tree                         # View the full dependency tree
uv version --bump minor         # Read or bump the project's version
uv export -o requirements.txt   # Export uv.lock to requirements.txt / other formats
```

### Understanding `uv init` Project Types (Python Only)

`uv init` only creates **Python** projects. The flags control which template `uv` generates:

- **`--app` (default):** A standard Python application you run directly (e.g., FastAPI/Flask/Django backends, automation scripts, bots, data/ML projects). Creates a flat layout with `main.py` and `pyproject.toml`.
- **`--lib`:** A reusable Python library meant to be imported by other projects or published to PyPI. Creates a `src/<name>/` layout with `py.typed` and a `[build-system]` in `pyproject.toml`.
- **`--package`:** A packaged Python application / CLI tool (e.g., terminal commands or MCP servers) with a `src/<name>/` layout, `[build-system]`, and `[project.scripts]` entry point.
- **`--script`:** Creates a single standalone Python script file (`uv init --script hello.py`) instead of a full project folder.

> **Using JavaScript/TypeScript instead?** Use these equivalents for JS/TS frameworks:
> - **React (Vite):** `npm create vite@latest my-react-app`
> - **Next.js:** `npx create-next-app@latest my-next-app`
> - **NestJS:** `npx @nestjs/cli new my-nest-app`
> - **Express:** `npm init -y` then `npm install express`
> - *(For a fast `uv`-like experience in JS/TS, use **`pnpm`** or **`bun`**.)*

---

## 2. Running Code & Standalone Scripts

Run commands inside the project environment, or run standalone scripts with inline dependencies (PEP 723).

```powershell
uv run main.py                        # Run a script in the project's .venv
uv run pytest                         # Run an installed project tool
uv run --with requests script.py      # Run a standalone script with temporary packages
uv add --script script.py requests    # Embed dependency metadata directly inside script.py
```

---

## 3. Python Version Management

Download, install, pin, and switch Python interpreters—no manual installers needed.

```powershell
uv python install 3.12          # Install a specific Python version (or PyPy)
uv python list                  # List installed and available Python versions
uv python pin 3.12              # Create a .python-version file for the project
uv python find                  # Show which Python executable uv will use
uv python uninstall 3.12        # Remove a uv-managed Python version
```

---

## 4. CLI Tools & MCP Servers (`uvx` / `uv tool`)

`uvx` is a shortcut for `uv tool run`. It runs Python CLI apps and local Python MCP servers in isolated environments without polluting your project or global Python.

```powershell
uvx ruff check .                      # Run a tool once without installing it
uvx --from httpie http example.com    # Run a command when package & CLI names differ
uv tool install ruff                  # Install a CLI tool globally (isolated)
uv tool list                          # List globally installed tools
uv tool upgrade --all                 # Upgrade all installed tools
uv tool uninstall ruff                # Uninstall a tool
```

---

## 5. Code Quality & Security (`format`, `check`, `audit`)

Built-in commands in `uv` to format code, run project checks, and scan dependencies for known vulnerabilities.

```powershell
uv format                       # Format Python code in the project
uv check                        # Run checks on the project
uv audit                        # Audit dependencies for security vulnerabilities
```

---

## 6. Building & Publishing Packages

Package your Python library into wheels/sdists and publish to PyPI or private registries.

```powershell
uv build                        # Build source distributions (.tar.gz) and wheels (.whl)
uv publish                      # Upload built packages to PyPI or a custom index
uv auth login                   # Manage credentials for private registries
```

---

## 7. Workspaces (Monorepos)

Manage multiple related Python packages in a single repository with one shared `uv.lock`.

```powershell
uv workspace list               # Inspect workspace members
uv workspace metadata           # View workspace configuration details
```

---

## 8. Drop-in `pip` & `venv` Replacement

Fast drop-in commands for legacy workflows (`pip`, `pip-tools`, `virtualenv`).

```powershell
uv venv                                           # Create a virtual environment
uv pip install -r requirements.txt                # Install packages (10–100x faster than pip)
uv pip compile requirements.in -o requirements.txt # Lock dependencies
uv pip sync requirements.txt                      # Sync environment to a requirements file
uv pip list                                       # List installed packages
```

---

## 9. Cache & Self-Management

```powershell
uv cache dir                    # Show where uv stores cached wheels/packages
uv cache prune                  # Remove unused cache entries
uv cache clean                  # Clear the entire cache
uv self update                  # Update uv itself to the latest version
```

---

## Bonus: What is `uvw.exe`?

On Windows, `uvw.exe` is installed alongside `uv.exe` and `uvx.exe`. It is a windowless version of `uv` (similar to `pythonw.exe` for `python.exe`), used when launching GUI apps or background tools so an extra console window doesn't pop up.
