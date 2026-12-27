# Privacy policy

Last updated: 1 November 2026

TempVault is a local-first desktop application. This program will not transfer any information to other networked systems unless specifically requested by the user or the person installing or operating it.

## Data stored locally

TempVault stores managed files, folder organization, and application settings in the configured vault directory. By default this is `D:\TempVault\storage`. A diagnostic startup log may be written to the Electron user-data directory when the application starts or encounters an error.

## Network access

TempVault has no telemetry, analytics, advertising, account system, automatic update service, or automatic cloud synchronization.

Local only is the default. TempVault contacts Ollama on 127.0.0.1 for status and questions. There is no automatic switch to Google.

Gemini sends the question, selected filenames, metadata and extracted text (up to 18,000 characters per file and about 60,000 total). Hybrid searches locally in selected files or, with no selection, across the vault. It sends the question, filenames and up to six matching excerpts of up to 1,250 characters each. Folder listings may include child names. Text may contain personal information. Each cloud question requires approval. TempVault uses the Google Gemini API directly, without uploading original binaries or sharing prior chat history.

The API key is encrypted with Electron safeStorage in the Windows user profile, outside vault settings. Remove it in Settings. Google billing and [data terms](https://ai.google.dev/gemini-api/terms) apply. Avoid sensitive content on unpaid plans.

Opening a user-selected external link delegates that link to the system browser. Opening or revealing a managed file delegates the action to Windows or the file's default application; those applications have their own privacy policies.

## Deletion and retention

Manual deletion and optional automatic deletion move files to the Windows Recycle Bin. Automatic deletion is disabled by default, applies only to unkept Temporary files after 14 days, and never includes files marked Kept.

## Contact

Privacy questions may be filed in the [TempVault issue tracker](https://github.com/acheeseburgercodes/tempvault-cb/issues). Do not include private files or sensitive personal information in a public issue.
