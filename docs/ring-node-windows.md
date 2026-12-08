# Install an Orca ring node on Windows

```powershell
irm https://raw.githubusercontent.com/YAdlerHub/orca/main/scripts/install-ring-node.ps1 | iex
```

It downloads the Windows setup executable from the latest YAdlerHub/orca release (the asset whose name ends in Setup.exe, or `orca-windows-setup.exe` from v0.1.0-ring when that release has none) and starts it. After install, record this computer with `orca ring nodes add --label "This computer" --kind local`.
